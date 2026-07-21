<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchSchemeSearch } from '@/service/api/business';
import type { SchemeDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import SchemeDetailDrawer from './modules/scheme-detail-drawer.vue';
import SchemeSearch from './modules/scheme-search.vue';

defineOptions({
  name: 'SchemeList'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type SchemeSearchParams = {
  page: number;
  pageSize: number;
  lotteryTypeId?: number | null;
  schemeStatus?: number | null;
  winStatus?: number | null;
  userId?: number | null;
  keyword?: string;
  startDate?: string;
  endDate?: string;
  dateRange: [number, number] | null;
};

const searchParams = ref<SchemeSearchParams>({
  page: 1,
  pageSize: 10,
  lotteryTypeId: null,
  schemeStatus: null,
  winStatus: null,
  userId: null,
  keyword: undefined,
  startDate: undefined,
  endDate: undefined,
  dateRange: null
});

// ===================== 常量映射 =====================

// 方案状态颜色
const schemeStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '待支付', type: 'warning' },
  2: { label: '待开奖', type: 'info' },
  3: { label: '已中奖', type: 'success' },
  4: { label: '未中奖', type: 'default' },
  5: { label: '已撤单', type: 'error' }
};

// 中奖状态颜色
const winStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '未开奖', type: 'default' },
  1: { label: '未中奖', type: 'default' },
  2: { label: '已中奖', type: 'success' }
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

/** 根据搜索条件构造方案搜索参数 */
function buildSearchParams() {
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    lotteryTypeId: searchParams.value.lotteryTypeId ?? undefined,
    schemeStatus: searchParams.value.schemeStatus ?? undefined,
    winStatus: searchParams.value.winStatus ?? undefined,
    userId: searchParams.value.userId ?? undefined,
    keyword: searchParams.value.keyword || undefined,
    startDate: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[0]) : undefined,
    endDate: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[1]) : undefined
  };
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchSchemeSearch(buildSearchParams()),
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
      key: 'schemeCode',
      title: '方案编号',
      align: 'center',
      width: 120,
      ellipsis: { tooltip: true }
    },
    {
      key: 'userName',
      title: '用户',
      align: 'center',
      width: 100
    },
    {
      key: 'lotteryTypeName',
      title: '彩种',
      align: 'center',
      width: 90
    },
    {
      key: 'playMethodName',
      title: '玩法',
      align: 'center',
      width: 100,
      render: (row: SchemeDTO) => row.playMethodName || '-'
    },
    {
      key: 'schemeStatus',
      title: '方案状态',
      align: 'center',
      width: 90,
      render: (row: SchemeDTO) => {
        const s = schemeStatusMap[row.schemeStatus] || { label: row.schemeStatusName, type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={s.type} size="small" bordered={false}>
            {s.label}
          </NTag>
        );
      }
    },
    {
      key: 'winStatus',
      title: '中奖状态',
      align: 'center',
      width: 90,
      render: (row: SchemeDTO) => {
        const s = winStatusMap[row.winStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={s.type} size="small" bordered={false}>
            {s.label}
          </NTag>
        );
      }
    },
    {
      key: 'totalAmount',
      title: '方案金额',
      align: 'right',
      width: 110,
      render: (row: SchemeDTO) => `${formatMoney(row.totalAmount)} 币`
    },
    {
      key: 'betCount',
      title: '注数',
      align: 'center',
      width: 70
    },
    {
      key: 'totalFollowers',
      title: '跟单数',
      align: 'center',
      width: 70
    },
    {
      key: 'createTime',
      title: '创建时间',
      align: 'center',
      width: 170,
      render: (row: SchemeDTO) => formatTime(row.createTime)
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 80,
      fixed: 'right',
      render: (row: SchemeDTO) => (
        <NButton size="small" type="primary" ghost onClick={() => handleEdit(row.schemeId)}>
          详情
        </NButton>
      )
    }
  ]
});

// ===================== 操作（详情） =====================

// useTableOperate 默认提供 add/edit 抽屉可见状态，这里复用其 handleEdit 打开详情抽屉
const { drawerVisible, operateType, editingData, handleEdit } = useTableOperate<SchemeDTO>(data, 'schemeId', getData);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <SchemeSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="方案列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
        :scroll-x="1200"
        :loading="loading"
        remote
        :row-key="row => row.schemeId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <SchemeDetailDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
