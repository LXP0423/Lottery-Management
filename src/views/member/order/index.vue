<script setup lang="tsx">
import { ref } from 'vue';
import { NTag } from 'naive-ui';
import { fetchAdminMemberOrders } from '@/service/api/business';
import type { MemberOrderDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import OrderSearch from './modules/order-search.vue';

defineOptions({
  name: 'MemberOrder'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type OrderSearchParams = {
  page: number;
  pageSize: number;
  userId?: number | null;
  userName?: string;
  payStatus?: number | null;
  startDate?: string;
  endDate?: string;
  dateRange: [number, number] | null;
};

const searchParams = ref<OrderSearchParams>({
  page: 1,
  pageSize: 10,
  userId: null,
  userName: undefined,
  payStatus: null,
  startDate: undefined,
  endDate: undefined,
  dateRange: null
});

// ===================== 常量映射 =====================

// 支付方式映射（1=微信, 2=支付宝）
const payTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '微信', type: 'success' },
  2: { label: '支付宝', type: 'info' }
};

// 支付状态映射（0=待支付, 1=已支付, 2=已取消）
const payStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '待支付', type: 'warning' },
  1: { label: '已支付', type: 'success' },
  2: { label: '已取消', type: 'default' }
};

// 会员类型映射（1=数字彩, 2=竞彩）
const memberTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '数字彩', type: 'info' },
  2: { label: '竞彩', type: 'warning' }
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

/** 根据搜索条件构造订单搜索参数 */
function buildSearchParams() {
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    userId: searchParams.value.userId ?? undefined,
    userName: searchParams.value.userName || undefined,
    payStatus: searchParams.value.payStatus ?? undefined,
    startDate: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[0]) : undefined,
    endDate: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[1]) : undefined
  };
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchAdminMemberOrders(buildSearchParams()),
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
      key: 'orderGuid',
      title: '订单号',
      align: 'center',
      minWidth: 180,
      ellipsis: { tooltip: true },
      render: (row: MemberOrderDTO) => row.orderGuid || '-'
    },
    {
      key: 'userName',
      title: '用户名',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'memberType',
      title: '会员类型',
      align: 'center',
      width: 100,
      render: (row: MemberOrderDTO) => {
        const t = memberTypeMap[row.memberType] || { label: row.memberTypeName || '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'planName',
      title: '套餐名称',
      align: 'center',
      minWidth: 120,
      ellipsis: { tooltip: true }
    },
    {
      key: 'orderAmount',
      title: '金额',
      align: 'right',
      width: 110,
      render: (row: MemberOrderDTO) => `${formatMoney(row.orderAmount)} 币`
    },
    {
      key: 'payType',
      title: '支付方式',
      align: 'center',
      width: 100,
      render: (row: MemberOrderDTO) => {
        const t = payTypeMap[row.payType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'payStatus',
      title: '支付状态',
      align: 'center',
      width: 100,
      render: (row: MemberOrderDTO) => {
        const t = payStatusMap[row.payStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'createTime',
      title: '创建时间',
      align: 'center',
      width: 170,
      render: (row: MemberOrderDTO) => formatTime(row.createTime)
    }
  ]
});

// ===================== 操作（仅刷新） =====================

// 复用 useTableOperate 的逻辑（只读表格，不使用新增/编辑）
const { checkedRowKeys } = useTableOperate<MemberOrderDTO>(data, 'orderId', getData);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <OrderSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="会员订单" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData">
          <template #default />
        </TableHeaderOperation>
      </template>
      <NDataTable
        v-model:checked-row-keys="checkedRowKeys"
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1100"
        :loading="loading"
        remote
        :row-key="row => row.orderId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
