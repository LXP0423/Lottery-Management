<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'auth_admin'
});

interface AdminRecord {
  id: number;
  userName: string;
  nickName: string;
  role: 'super' | 'admin' | 'operator';
  phone: string;
  email: string;
  lastLogin: string;
  status: 'enabled' | 'disabled';
}

const roleTagMap: Record<string, NaiveUI.ThemeColor> = {
  super: 'error',
  admin: 'primary',
  operator: 'info'
};

const roleLabel: Record<string, string> = {
  super: '超级管理员',
  admin: '管理员',
  operator: '运营'
};

const tableData = ref<AdminRecord[]>([
  { id: 1, userName: 'admin', nickName: '超级管理员', role: 'super', phone: '13800138000', email: 'admin@zxzs.com', lastLogin: '2026-06-15 09:30:00', status: 'enabled' },
  { id: 2, userName: 'manager01', nickName: '张经理', role: 'admin', phone: '13800138001', email: 'manager01@zxzs.com', lastLogin: '2026-06-15 08:15:00', status: 'enabled' },
  { id: 3, userName: 'manager02', nickName: '李经理', role: 'admin', phone: '13800138002', email: 'manager02@zxzs.com', lastLogin: '2026-06-14 17:45:00', status: 'enabled' },
  { id: 4, userName: 'operator01', nickName: '王运营', role: 'operator', phone: '13800138003', email: 'operator01@zxzs.com', lastLogin: '2026-06-15 10:00:00', status: 'enabled' },
  { id: 5, userName: 'operator02', nickName: '赵运营', role: 'operator', phone: '13800138004', email: 'operator02@zxzs.com', lastLogin: '2026-06-13 14:20:00', status: 'disabled' },
  { id: 6, userName: 'operator03', nickName: '钱运营', role: 'operator', phone: '13800138005', email: 'operator03@zxzs.com', lastLogin: '2026-06-12 11:30:00', status: 'enabled' }
]);

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<AdminRecord> = [
  { key: 'id', title: 'ID', align: 'center', width: 60 },
  { key: 'userName', title: '用户名', align: 'center', minWidth: 120 },
  { key: 'nickName', title: '昵称', align: 'center', minWidth: 100 },
  {
    key: 'role',
    title: '角色',
    align: 'center',
    width: 110,
    render: row => <NTag type={roleTagMap[row.role]} size="small">{roleLabel[row.role]}</NTag>
  },
  { key: 'phone', title: '手机号', align: 'center', minWidth: 120 },
  { key: 'email', title: '邮箱', align: 'center', minWidth: 180 },
  { key: 'lastLogin', title: '最后登录', align: 'center', minWidth: 160 },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 80,
    render: row => (
      <NTag type={row.status === 'enabled' ? 'success' : 'error'} size="small">
        {row.status === 'enabled' ? '正常' : '禁用'}
      </NTag>
    )
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 200,
    render: row => (
      <div class="flex-center gap-8px">
        <NButton type="primary" text size="small">编辑</NButton>
        <NButton type="warning" text size="small">重置密码</NButton>
        <NButton type={row.status === 'enabled' ? 'error' : 'success'} text size="small">
          {row.status === 'enabled' ? '禁用' : '启用'}
        </NButton>
      </div>
    )
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="管理员列表" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary">
            <template #icon>
              <icon-ic-round-plus />
            </template>
            新增管理员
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
          :scroll-x="1300"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
