<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchUserSearch } from '@/service/api/business';
import type { UserDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import UserDetailDrawer from './modules/user-detail-drawer.vue';
import UserEditDrawer from './modules/user-edit-drawer.vue';
import UserSearch from './modules/user-search.vue';

defineOptions({
  name: 'UserList'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type UserSearchParams = {
  page: number;
  pageSize: number;
  userName?: string;
  mobile?: string;
  email?: string;
  status?: number | null;
  gender?: number | null;
  permissionLevel?: number | null;
  dateRange: [number, number] | null;
};

const searchParams = ref<UserSearchParams>({
  page: 1,
  pageSize: 10,
  userName: undefined,
  mobile: undefined,
  email: undefined,
  status: null,
  gender: null,
  permissionLevel: null,
  dateRange: null
});

// ===================== 常量映射 =====================

// 性别颜色
const genderMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '男', type: 'primary' },
  2: { label: '女', type: 'error' }
};

// 用户状态颜色
const statusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '正常', type: 'success' },
  2: { label: '冻结', type: 'warning' },
  3: { label: '禁用', type: 'error' }
};

// ===================== 工具函数 =====================

/** 时间戳转 yyyy-MM-dd */
function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** 格式化金额 */
function formatMoney(amount: number) {
  return amount.toLocaleString();
}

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
    mobile: searchParams.value.mobile || undefined,
    email: searchParams.value.email || undefined,
    status: searchParams.value.status ?? undefined,
    gender: searchParams.value.gender ?? undefined,
    permissionLevel: searchParams.value.permissionLevel ?? undefined,
    startDate: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[0]) : undefined,
    endDate: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[1]) : undefined
  };
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchUserSearch(buildSearchParams()),
  transform: response => {
    const { data: respData, error } = response;
    if (!error && respData) {
      return {
        data: respData.items || [],
        pageNum: respData.page,
        pageSize: respData.pageSize,
        total: respData.totalCount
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
      minWidth: 100
    },
    {
      key: 'nickName',
      title: '昵称',
      align: 'center',
      minWidth: 90
    },
    {
      key: 'mobile',
      title: '手机号',
      align: 'center',
      width: 130
    },
    {
      key: 'genderName',
      title: '性别',
      align: 'center',
      width: 80,
      render: (row: UserDTO) => {
        if (row.gender === null || row.gender === undefined) {
          return row.genderName || '-';
        }
        const g = genderMap[row.gender] || { label: row.genderName, type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={g.type} size="small" bordered={false}>
            {g.label}
          </NTag>
        );
      }
    },
    {
      key: 'statusName',
      title: '状态',
      align: 'center',
      width: 80,
      render: (row: UserDTO) => {
        const s = statusMap[row.status] || { label: row.statusName, type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={s.type} size="small" bordered={false}>
            {s.label}
          </NTag>
        );
      }
    },
    {
      key: 'permissionLevel',
      title: '权限级别',
      align: 'center',
      width: 100,
      render: (row: UserDTO) => row.permissionLevel
    },
    {
      key: 'rolesName',
      title: '角色',
      align: 'center',
      minWidth: 100,
      render: (row: UserDTO) => row.rolesName || '-'
    },
    {
      key: 'serviceBalance',
      title: '智币余额',
      align: 'right',
      width: 110,
      render: (row: UserDTO) => `${formatMoney(row.serviceBalance)} 币`
    },
    {
      key: 'createdTime',
      title: '注册时间',
      align: 'center',
      width: 170,
      render: (row: UserDTO) => formatTime(row.createdTime)
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 130,
      fixed: 'right',
      render: (row: UserDTO) => (
        <div class="flex-center gap-8px">
          <NButton size="small" onClick={() => handleDetail(row.userId)}>详情</NButton>
          <NButton size="small" type="primary" ghost onClick={() => handleEdit(row.userId)}>编辑</NButton>
        </div>
      )
    }
  ]
});

// ===================== 操作 =====================

// 详情抽屉（只读）
const detailVisible = ref(false);
const detailData = ref<UserDTO | null>(null);

function handleDetail(userId: number) {
  const row = data.value.find(item => item.userId === userId);
  if (row) {
    detailData.value = row;
    detailVisible.value = true;
  }
}

// 编辑抽屉（可编辑）
const { drawerVisible, operateType, editingData, handleEdit } = useTableOperate<UserDTO>(data, 'userId', getData);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <UserSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="用户列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
        :scroll-x="1100"
        :loading="loading"
        remote
        :row-key="row => row.userId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <UserDetailDrawer v-model:visible="detailVisible" :row-data="detailData" />
      <UserEditDrawer v-model:visible="drawerVisible" :operate-type="operateType" :row-data="editingData" @submitted="getDataByPage" />
    </NCard>
  </div>
</template>

<style scoped></style>
