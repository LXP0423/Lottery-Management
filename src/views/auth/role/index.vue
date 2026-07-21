<script setup lang="tsx">
import { computed, reactive, ref, watch } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { useAppStore } from '@/store/modules/app';
import { useTableOperate } from '@/hooks/common/table';
import { roleList } from './modules/shared';
import type { RoleRecord } from './modules/shared';
import RolePermissionDrawer from './modules/role-permission-drawer.vue';
import RoleSearch from './modules/role-search.vue';

defineOptions({
  name: 'AuthRole'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type RoleSearchParams = {
  roleName?: string;
  roleCode?: string;
  permissionLevel?: number | null;
};

const searchParams = ref<RoleSearchParams>({
  roleName: undefined,
  roleCode: undefined,
  permissionLevel: null
});

// ===================== 工具函数 =====================

/** 根据搜索条件过滤角色列表（前端过滤，静态数据） */
function filterRoles(list: RoleRecord[]): RoleRecord[] {
  const { roleName, roleCode, permissionLevel } = searchParams.value;
  return list.filter(item => {
    if (roleName && !item.roleName.includes(roleName)) return false;
    if (roleCode && !item.roleCode.toLowerCase().includes(roleCode.toLowerCase())) return false;
    if (permissionLevel !== null && item.permissionLevel !== permissionLevel) return false;
    return true;
  });
}

// 过滤后的角色列表
const filteredList = computed(() => filterRoles(roleList));

// 前端分页（静态数据）
const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  itemCount: filteredList.value.length,
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount ?? 0} 条`,
  onUpdatePage: (p: number) => {
    pagination.page = p;
  },
  onUpdatePageSize: (ps: number) => {
    pagination.pageSize = ps;
    pagination.page = 1;
  }
});

// 过滤结果变化时同步总数并回到首页
watch(filteredList, val => {
  pagination.itemCount = val.length;
  pagination.page = 1;
});

// ===================== 列定义 =====================

const columns = computed<NaiveUI.TableColumn<RoleRecord>[]>(() => [
  {
    key: 'roleName',
    title: '角色名称',
    align: 'center',
    minWidth: 120,
    render: (row: RoleRecord) => (
      <NTag type={row.tagType} size="small" bordered={false}>
        {row.roleName}
      </NTag>
    )
  },
  {
    key: 'roleCode',
    title: '角色代码',
    align: 'center',
    width: 160,
    render: (row: RoleRecord) => row.roleCode
  },
  {
    key: 'permissionLevel',
    title: '权限级别',
    align: 'center',
    width: 110,
    render: (row: RoleRecord) => `Lv.${row.permissionLevel}`
  },
  {
    key: 'description',
    title: '描述',
    align: 'left',
    minWidth: 240,
    ellipsis: { tooltip: true },
    render: (row: RoleRecord) => row.description
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 110,
    fixed: 'right',
    render: (row: RoleRecord) => (
      <NButton size="small" type="primary" ghost onClick={() => handleView(row.id)}>
        查看权限
      </NButton>
    )
  }
]);

// ===================== 操作（查看权限） =====================

// 静态数据使用 ref 包裹，复用 useTableOperate 的 handleEdit 打开权限详情抽屉
const tableData = ref<RoleRecord[]>([...roleList]);
const { drawerVisible, editingData, handleEdit: handleView } = useTableOperate<RoleRecord>(
  tableData,
  'id',
  async () => {}
);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <RoleSearch v-model:model="searchParams" @search="pagination.page = 1" />
    <NCard title="角色权限" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation :loading="false" @refresh="() => (pagination.page = 1)">
          <template #default />
        </TableHeaderOperation>
      </template>
      <NDataTable
        :columns="columns"
        :data="filteredList"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="800"
        :row-key="(row: RoleRecord) => row.id"
        :pagination="pagination"
        class="sm:h-full"
      />
      <RolePermissionDrawer v-model:visible="drawerVisible" :row-data="editingData" />
    </NCard>
  </div>
</template>

<style scoped></style>
