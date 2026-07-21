<script setup lang="tsx">
import { ref } from 'vue';
import { NTag } from 'naive-ui';
import { fetchAdminAccountRecords } from '@/service/api/business';
import type { AdminAccountRecordDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import RechargeSearch from './modules/recharge-search.vue';

defineOptions({
  name: 'FinanceRecharge'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type RechargeSearchParams = {
  page: number;
  pageSize: number;
  userName?: string;
  payMethod?: number | null;
  tradeStatus?: number | null;
  dateRange: [number, number] | null;
};

const searchParams = ref<RechargeSearchParams>({
  page: 1,
  pageSize: 10,
  userName: undefined,
  payMethod: null,
  tradeStatus: null,
  dateRange: null
});

// ===================== 常量映射 =====================

// 充值方式（按业务类型映射：1=充值, 3=退款, 5=佣金，此处展示充值来源）
const payMethodMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '在线充值', type: 'success' },
  3: { label: '后台补单', type: 'info' },
  5: { label: '佣金转入', type: 'primary' }
};

// 支付状态映射（1=成功, 2=失败）
const tradeStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '成功', type: 'success' },
  2: { label: '失败', type: 'error' }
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
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** 格式化时间 */
function formatTime(time: string | null | undefined) {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

/** 根据搜索条件构造账户记录搜索参数（固定筛选充值类型 tradeType=1） */
function buildSearchParams() {
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    tradeType: 1,
    userName: searchParams.value.userName || undefined,
    businessType: searchParams.value.payMethod ?? undefined,
    tradeStatus: searchParams.value.tradeStatus ?? undefined,
    startTime: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[0]) : undefined,
    endTime: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[1]) : undefined
  };
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchAdminAccountRecords(buildSearchParams()),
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
      key: 'businessNo',
      title: '订单号',
      align: 'center',
      minWidth: 180,
      ellipsis: { tooltip: true },
      render: (row: AdminAccountRecordDTO) => row.businessNo || '-'
    },
    {
      key: 'userName',
      title: '用户名',
      align: 'center',
      minWidth: 120,
      render: (row: AdminAccountRecordDTO) => row.userName || '-'
    },
    {
      key: 'tradeAmount',
      title: '充值金额',
      align: 'right',
      width: 130,
      render: (row: AdminAccountRecordDTO) => `¥${formatMoney(row.tradeAmount)}`
    },
    {
      key: 'businessType',
      title: '充值方式',
      align: 'center',
      width: 110,
      render: (row: AdminAccountRecordDTO) => {
        const t = payMethodMap[row.businessType] || { label: '其他', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'tradeStatus',
      title: '支付状态',
      align: 'center',
      width: 100,
      render: (row: AdminAccountRecordDTO) => {
        const t = tradeStatusMap[row.tradeStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'createTime',
      title: '充值时间',
      align: 'center',
      width: 170,
      render: (row: AdminAccountRecordDTO) => formatTime(row.createTime)
    }
  ]
});

// ===================== 操作（仅刷新） =====================

// 只读表格，复用 useTableOperate 的 checkedRowKeys（不使用新增/编辑）
const { checkedRowKeys } = useTableOperate<AdminAccountRecordDTO>(data, 'detailId', getData);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <RechargeSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="充值记录" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
        :scroll-x="900"
        :loading="loading"
        remote
        :row-key="row => row.detailId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
