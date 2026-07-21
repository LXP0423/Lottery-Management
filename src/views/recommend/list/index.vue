<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NTag, NSpace, useMessage } from 'naive-ui';
import { fetchRecommendSchemesAdmin, fetchRegenerateRecommendSchemes } from '@/service/api/business';
import type { RecommendSchemeDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import RecommendSchemeDetailDrawer from './modules/recommend-detail-drawer.vue';
import RecommendSchemeSearch from './modules/recommend-search.vue';
import type { RecommendSearchParams } from './modules/recommend-search.vue';

defineOptions({
  name: 'RecommendSchemeList'
});

const appStore = useAppStore();
const message = useMessage();

// ===================== 搜索条件 =====================

const searchParams = ref<RecommendSearchParams>({
  page: 1,
  pageSize: 10,
  lotteryTypeId: null,
  issueNo: '',
  tier: null,
  status: null
});

// ===================== 常量映射 =====================

const lotteryNameMap: Record<number, string> = {
  1: '双色球',
  2: '福彩3D',
  3: '七乐彩',
  4: '快乐8',
  5: '大乐透',
  6: '排列3',
  7: '排列5',
  8: '七星彩'
};

const tierColorMap: Record<number, NaiveUI.ThemeColor> = {
  1: 'info',
  2: 'success',
  3: 'warning',
  4: 'error'
};

const statusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '已过期', type: 'default' },
  1: { label: '可用', type: 'success' },
  255: { label: '已删除', type: 'error' }
};

// ===================== 工具函数 =====================

function formatTime(time: string | null | undefined) {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

function buildSearchParams() {
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    lotteryTypeId: searchParams.value.lotteryTypeId ?? undefined,
    issueNo: searchParams.value.issueNo || undefined,
    tier: searchParams.value.tier ?? undefined,
    status: searchParams.value.status ?? undefined,
    generationType: searchParams.value.generationType ?? undefined
  };
}

// ===================== 重新生成 =====================

const regenerating = ref(false);

async function handleRegenerate() {
   
  if (!window.confirm('将手动触发五层流水线重新生成双色球智选方案, 约需 1-2 分钟, 确认?')) return;

  regenerating.value = true;
  try {
    const { data, error } = await fetchRegenerateRecommendSchemes();
    if (!error && data) {
      message.success(`已入队流水线, JobId=${data.jobId}, 请稍后刷新查看`);
    } else {
      message.error('触发失败');
    }
  } catch {
    message.error('操作失败');
  } finally {
    regenerating.value = false;
  }
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchRecommendSchemesAdmin(buildSearchParams()),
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
      key: 'recommendId',
      title: 'ID',
      align: 'center',
      width: 80
    },
    {
      key: 'algorithmName',
      title: '算法',
      align: 'center',
      width: 100,
      render: (row: RecommendSchemeDTO) => (
        <NTag
          size="small"
          bordered={false}
          type={row.generationType === 1 ? 'warning' : (row.generationType === 2 ? 'success' : 'default')}
        >
          {row.algorithmName || (row.generationType === 1 ? '星辰智算' : '全量精选')}
        </NTag>
      )
    },
    {
      key: 'lotteryTypeId',
      title: '彩种',
      align: 'center',
      width: 90,
      render: (row: RecommendSchemeDTO) => lotteryNameMap[row.lotteryTypeId ?? 0] || `#${row.lotteryTypeId}`
    },
    {
      key: 'issueNo',
      title: '期号',
      align: 'center',
      width: 110
    },
    {
      key: 'tierName',
      title: '档位',
      align: 'center',
      width: 90,
      render: (row: RecommendSchemeDTO) => (
        <NTag type={tierColorMap[row.tier] || 'default'} size="small" bordered={false}>
          {row.tierName}
        </NTag>
      )
    },
    {
      key: 'betCount',
      title: '注数',
      align: 'right',
      width: 90
    },
    {
      key: 'price',
      title: '价格(智币)',
      align: 'right',
      width: 100,
      render: (row: RecommendSchemeDTO) => `${row.price} 币`
    },
    {
      key: 'qualityScore',
      title: '质量评分',
      align: 'center',
      width: 100,
      render: (row: RecommendSchemeDTO) =>
        row.qualityScore !== null && row.qualityScore !== undefined ? row.qualityScore.toFixed(1) : '-'
    },
    {
      key: 'purchaseCount',
      title: '购买次数',
      align: 'center',
      width: 90
    },
    {
      key: 'status',
      title: '状态',
      align: 'center',
      width: 90,
      render: (row: RecommendSchemeDTO) => {
        const s = statusMap[row.status ?? 0] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={s.type} size="small" bordered={false}>
            {s.label}
          </NTag>
        );
      }
    },
    {
      key: 'generateTime',
      title: '生成时间',
      align: 'center',
      width: 170,
      render: (row: RecommendSchemeDTO) => formatTime(row.generateTime)
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 80,
      fixed: 'right',
      render: (row: RecommendSchemeDTO) => (
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        <NButton size="small" type="primary" ghost onClick={() => handleEdit(row.recommendId)}>
          详情
        </NButton>
      )
    }
  ]
});

// ===================== 详情抽屉 =====================

 
const { drawerVisible, operateType, editingData, handleEdit } = useTableOperate<RecommendSchemeDTO>(data, 'recommendId', getData);</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <RecommendSchemeSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="智选方案列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <NSpace>
          <NButton type="primary" :loading="regenerating" @click="handleRegenerate">
            <template #icon>
              <SvgIcon icon="mdi:refresh" />
            </template>
            重新生成
          </NButton>
          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData">
            <template #default />
          </TableHeaderOperation>
        </NSpace>
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1200"
        :loading="loading"
        remote
        :row-key="row => row.recommendId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <RecommendSchemeDetailDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
