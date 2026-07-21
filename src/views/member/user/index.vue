<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchUserSearch } from '@/service/api/business';
import type { UserDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import MemberUserSearch from './modules/member-user-search.vue';
import MemberUserDetailDrawer from './modules/member-user-detail-drawer.vue';

defineOptions({
  name: 'MemberUser'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type MemberUserSearchParams = {
  page: number;
  pageSize: number;
  userName?: string;
  memberType?: number | null;
  memberStatus?: number | null;
};

const searchParams = ref<MemberUserSearchParams>({
  page: 1,
  pageSize: 10,
  userName: undefined,
  memberType: null,
  memberStatus: null
});

// ===================== 常量映射 =====================

// 权限等级（数字越大等级越高）：映射为会员状态
const permissionLevelMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '普通用户', type: 'default' },
  1: { label: '普通会员', type: 'info' },
  2: { label: '高级会员', type: 'primary' },
  3: { label: 'VIP会员', type: 'warning' },
  9: { label: '管理员', type: 'error' }
};

// 会员类型映射（1=数字彩, 2=竞彩）- 基于 permissionLevel 派生
const memberTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '数字彩', type: 'info' },
  2: { label: '竞彩', type: 'warning' }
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
    permissionLevel: searchParams.value.memberStatus ?? undefined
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
      minWidth: 120
    },
    {
      key: 'nickName',
      title: '昵称',
      align: 'center',
      minWidth: 110
    },
    {
      key: 'mobile',
      title: '手机号',
      align: 'center',
      width: 130,
      render: (row: UserDTO) => row.mobile || '-'
    },
    {
      key: 'memberType',
      title: '会员类型',
      align: 'center',
      width: 100,
      render: (row: UserDTO) => {
        const memberType = row.permissionLevel > 0 ? (row.permissionLevel % 2 === 0 ? 2 : 1) : null;
        if (memberType === null) {
          return <span class="text-gray-400">非会员</span>;
        }
        const t = memberTypeMap[memberType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'permissionLevel',
      title: '会员状态',
      align: 'center',
      width: 120,
      render: (row: UserDTO) => {
        const item =
          permissionLevelMap[row.permissionLevel] || { label: `等级${row.permissionLevel}`, type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={item.type} size="small" bordered={false}>
            {item.label}
          </NTag>
        );
      }
    },
    {
      key: 'lastLoginTime',
      title: '会员到期时间',
      align: 'center',
      width: 170,
      render: (row: UserDTO) => formatTime(row.lastLoginTime)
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

// 复用 useTableOperate 的 handleEdit 打开详情抽屉
const { drawerVisible, operateType, editingData, handleEdit } = useTableOperate<UserDTO>(data, 'userId', getData);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <MemberUserSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="会员用户" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
        :scroll-x="880"
        :loading="loading"
        remote
        :row-key="row => row.userId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <MemberUserDetailDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
