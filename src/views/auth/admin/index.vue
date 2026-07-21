<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchUserSearch } from '@/service/api/business';
import type { UserDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import AdminDetailDrawer from './modules/admin-detail-drawer.vue';
import AdminSearch from './modules/admin-search.vue';

defineOptions({
  name: 'AuthAdmin'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type AdminSearchParams = {
  page: number;
  pageSize: number;
  userName?: string;
  status?: number | null;
};

const searchParams = ref<AdminSearchParams>({
  page: 1,
  pageSize: 10,
  userName: undefined,
  status: null
});

// ===================== 常量映射 =====================

// 权限级别映射：5=管理员, 6=超级管理员
const permissionLevelMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  5: { label: '管理员', type: 'error' },
  6: { label: '超级管理员', type: 'error' }
};

// 用户状态颜色：1=正常, 2=冻结, 3=禁用
const statusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '正常', type: 'success' },
  2: { label: '冻结', type: 'warning' },
  3: { label: '禁用', type: 'error' }
};

// ===================== 工具函数 =====================

/** 格式化时间 */
function formatTime(time: string | null) {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

/** 根据搜索条件构造用户搜索参数 */
function buildSearchParams() {
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    userName: searchParams.value.userName || undefined,
    status: searchParams.value.status ?? undefined
  };
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchUserSearch(buildSearchParams()),
  transform: response => {
    const { data: respData, error } = response;
    if (!error && respData) {
      // 客户端过滤，仅保留管理员（permissionLevel >= 5）
      const filtered = (respData.items || []).filter(item => item.permissionLevel >= 5);
      return {
        data: filtered,
        pageNum: respData.page,
        pageSize: respData.pageSize,
        total: filtered.length
      };
    }
    return { data: [], pageNum: 1, pageSize: 10, total: 0 };
  },
  onPaginationParamsChange: params => {
    searchParams.value.page = params.page ?? 1;
    searchParams.value.pageSize = params.pageSize ?? 10;
  },
  columns: () => [
    {
      key: 'userName',
      title: '用户名',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'nickName',
      title: '昵称',
      align: 'center',
      minWidth: 100
    },
    {
      key: 'rolesName',
      title: '角色',
      align: 'center',
      minWidth: 100,
      render: (row: UserDTO) => row.rolesName || '-'
    },
    {
      key: 'permissionLevel',
      title: '权限级别',
      align: 'center',
      width: 110,
      render: (row: UserDTO) => {
        const item = permissionLevelMap[row.permissionLevel];
        return (
          <NTag type={item?.type || 'default'} size="small" bordered={false}>
            {item?.label || `等级${row.permissionLevel}`}
          </NTag>
        );
      }
    },
    {
      key: 'status',
      title: '状态',
      align: 'center',
      width: 90,
      render: (row: UserDTO) => {
        const item = statusMap[row.status];
        return (
          <NTag type={item?.type || 'default'} size="small" bordered={false}>
            {item?.label || '未知'}
          </NTag>
        );
      }
    },
    {
      key: 'createdTime',
      title: '创建时间',
      align: 'center',
      width: 170,
      render: (row: UserDTO) => formatTime(row.createdTime)
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 100,
      fixed: 'right',
      render: (row: UserDTO) => (
        <NButton size="small" type="primary" ghost onClick={() => handleEdit(row.userId)}>
          详情
        </NButton>
      )
    }
  ]
});

// ===================== 操作（详情） =====================

// useTableOperate 默认提供 add/edit 抽屉可见状态，这里复用其 handleEdit 打开详情抽屉
const { drawerVisible, editingData, handleEdit } = useTableOperate<UserDTO>(data, 'userId', getData);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <AdminSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="管理员列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData">
          <template #default />
        </TableHeaderOperation>
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1000"
        :loading="loading"
        remote
        :row-key="row => row.userId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <AdminDetailDrawer v-model:visible="drawerVisible" :row-data="editingData" />
    </NCard>
  </div>
</template>

<style scoped></style>
