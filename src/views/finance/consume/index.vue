<script setup lang="tsx">
import { ref } from 'vue';
import { NTag } from 'naive-ui';
import { fetchAdminAccountRecords } from '@/service/api/business';
import type { AdminAccountRecordDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import ConsumeSearch from './modules/consume-search.vue';

defineOptions({
  name: 'FinanceConsume'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type ConsumeSearchParams = {
  page: number;
  pageSize: number;
  userName?: string;
  consumeType?: number | null;
  dateRange: [number, number] | null;
};

const searchParams = ref<ConsumeSearchParams>({
  page: 1,
  pageSize: 10,
  userName: undefined,
  consumeType: null,
  dateRange: null
});

// ===================== 常量映射 =====================

// 消费类型（按业务类型映射：2=缩水, 3=会员, 4=跟单, 5=提现, 6=佣金）
const consumeTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  2: { label: '缩水', type: 'info' },
  3: { label: '会员', type: 'warning' },
  4: { label: '跟单', type: 'primary' },
  5: { label: '提现', type: 'error' },
  6: { label: '佣金', type: 'default' }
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

/** 根据搜索条件构造账户记录搜索参数（固定筛选消费类型 tradeType=2） */
function buildSearchParams() {
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    tradeType: 2,
    userName: searchParams.value.userName || undefined,
    businessType: searchParams.value.consumeType ?? undefined,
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
      key: 'userName',
      title: '用户名',
      align: 'center',
      minWidth: 120,
      render: (row: AdminAccountRecordDTO) => row.userName || '-'
    },
    {
      key: 'businessType',
      title: '交易类型',
      align: 'center',
      width: 110,
      render: (row: AdminAccountRecordDTO) => {
        const t = consumeTypeMap[row.businessType] || { label: '其他', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'tradeAmount',
      title: '金额',
      align: 'right',
      width: 130,
      render: (row: AdminAccountRecordDTO) => {
        const isNegative = row.tradeAmount < 0;
        const text = formatMoney(row.tradeAmount);
        return <span class={isNegative ? 'text-error font-bold' : ''}>{text}</span>;
      }
    },
    {
      key: 'afterBalance',
      title: '交易后余额',
      align: 'right',
      width: 130,
      render: (row: AdminAccountRecordDTO) => formatMoney(row.afterBalance)
    },
    {
      key: 'remark',
      title: '描述',
      align: 'center',
      minWidth: 160,
      ellipsis: { tooltip: true },
      render: (row: AdminAccountRecordDTO) => row.remark || '-'
    },
    {
      key: 'createTime',
      title: '交易时间',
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
    <ConsumeSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="消费流水" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
        :scroll-x="820"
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
