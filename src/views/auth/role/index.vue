<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'auth_role'
});

interface RoleRecord {
  id: number;
  name: string;
  code: string;
  description: string;
  userCount: number;
  createTime: string;
}

const tableData = ref<RoleRecord[]>([
  { id: 1, name: '超级管理员', code: 'R_SUPER', description: '拥有系统全部权限', userCount: 1, createTime: '2026-01-01 00:00:00' },
  { id: 2, name: '管理员', code: 'R_ADMIN', description: '拥有大部分管理权限，不可管理系统设置', userCount: 2, createTime: '2026-01-01 00:00:00' },
  { id: 3, name: '运营', code: 'R_OPERATOR', description: '可管理内容、消息、活动等运营相关', userCount: 3, createTime: '2026-01-01 00:00:00' }
]);

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<RoleRecord> = [
  { key: 'id', title: '角色ID', align: 'center', width: 80 },
  { key: 'name', title: '角色名称', align: 'center', minWidth: 120 },
  {
    key: 'code',
    title: '角色标识',
    align: 'center',
    minWidth: 120,
    render: row => <NTag size="small">{row.code}</NTag>
  },
  { key: 'description', title: '描述', align: 'center', minWidth: 240, ellipsis: { tooltip: true } },
  {
    key: 'userCount',
    title: '用户数',
    align: 'center',
    width: 90,
    render: row => `${row.userCount} 人`
  },
  { key: 'createTime', title: '创建时间', align: 'center', minWidth: 160 },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 140,
    render: row => (
      <div class="flex-center gap-8px">
        <NButton type="primary" text size="small">编辑权限</NButton>
        {row.code !== 'R_SUPER' ? (
          <NPopconfirm>
            {{
              default: () => '确认删除该角色？',
              trigger: () => <NButton type="error" text size="small">删除</NButton>
            }}
          </NPopconfirm>
        ) : null}
      </div>
    )
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="角色管理" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary">
            <template #icon>
              <icon-ic-round-plus />
            </template>
            新增角色
          </NButton>
        </template>
      </NCard>

      <NCard :bordered="false" size="small">
        <NDataTable
          :columns="columns"
          :data="tableData"
          :pagination="pagination"
          :bordered="false"
          size="small"
          :scroll-x="1000"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
