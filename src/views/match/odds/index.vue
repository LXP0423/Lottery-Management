<script setup lang="tsx">
import { computed, ref, watch } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchAdminBasketballSearch, fetchAdminFootballSearch, fetchOddsHistory } from '@/service/api/business';
import type { AdminMatchDTO, AdminMatchSearchParams, MatchOddsValue, OddsHistoryItem } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable } from '@/hooks/common/table';
import OddsSearch from './modules/odds-search.vue';

defineOptions({
  name: 'MatchOdds'
});

const appStore = useAppStore();

// ===================== Tab 切换 =====================

const activeTab = ref<'football' | 'basketball'>('football');

// sportType: 足球=1, 篮球=2
const currentSportType = computed(() => (activeTab.value === 'football' ? 1 : 2));

// ===================== 搜索条件 =====================

type OddsSearchParams = {
  page: number;
  pageSize: number;
  leagueName?: string;
  teamName?: string;
  sellStatus?: string;
  startDate?: string;
  endDate?: string;
  dateRange: [number, number] | null;
};

const searchParams = ref<OddsSearchParams>({
  page: 1,
  pageSize: 10,
  leagueName: undefined,
  teamName: undefined,
  sellStatus: '1',
  startDate: undefined,
  endDate: undefined,
  dateRange: null
});

// ===================== 常量映射 =====================

// 销售状态映射
const sellStatusMap: Record<string, { label: string; type: NaiveUI.ThemeColor }> = {
  '1': { label: '在售', type: 'success' },
  '0': { label: '停售', type: 'default' }
};

// 玩法映射（赔率历史弹窗用）
const poolCodeMap: Record<string, string> = {
  HAD: '胜平负',
  HHAD: '让球胜平负',
  CRS: '比分',
  TTG: '总进球',
  HAFU: '半全场',
  MNL: '胜负',
  HDC: '让分胜负',
  HILO: '大小分',
  WNM: '胜负差'
};

// 字段映射（赔率历史弹窗用）
const fieldNameMap: Record<string, string> = {
  h: '主胜',
  d: '平',
  a: '客胜',
  goalLine: '让球/让分'
};

function poolCodeLabel(code: string) {
  return poolCodeMap[code] || code;
}

function fieldLabel(name: string) {
  return fieldNameMap[name] || name;
}

// ===================== 涨跌趋势渲染 =====================

/** trend 值：0=不变(灰色-)、1=上升(红色↑)、2=下降(绿色↓) */
function renderTrend(trend: number | undefined | null) {
  if (trend === 1) {
    return <span style={{ color: '#d03050', fontWeight: 600 }}>↑</span>;
  }
  if (trend === 2) {
    return <span style={{ color: '#18a058', fontWeight: 600 }}>↓</span>;
  }
  return <span style={{ color: '#c0c4cc' }}>-</span>;
}

/** 渲染赔率值（null 显示 "-"） */
function renderOddsValue(value: string | null | undefined) {
  return value ?? '-';
}

/** 渲染让球/让分数 */
function renderGoalLine(value: string | null | undefined) {
  if (value === null || value === undefined || value === '') return '-';
  return value;
}

/** 拼接比赛时间 matchDate + matchTime */
function renderMatchTime(row: AdminMatchDTO) {
  const date = row.matchDate || '';
  const time = row.matchTime || '';
  const result = `${date} ${time}`.trim();
  return result || '-';
}

/** 时间戳转 yyyy-MM-dd */
function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** 根据搜索条件构造赛事搜索参数 */
function buildSearchParams(): AdminMatchSearchParams {
  const params: AdminMatchSearchParams = {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    leagueName: searchParams.value.leagueName || undefined,
    teamName: searchParams.value.teamName || undefined,
    startDate: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[0]) : undefined,
    endDate: searchParams.value.dateRange ? formatDate(searchParams.value.dateRange[1]) : undefined,
    sellStatus: searchParams.value.sellStatus || undefined,
    defaultSelling: false
  };
  return params;
}

// ===================== 赔率历史弹窗 =====================

const historyModalVisible = ref(false);
const historyLoading = ref(false);
const historyList = ref<OddsHistoryItem[]>([]);
const historyPage = ref(1);
const historyPageSize = ref(20);
const historyTotalCount = ref(0);
const currentMatchId = ref<number | null>(null);
const currentMatchLabel = ref('');

async function loadHistory() {
  if (currentMatchId.value === null) return;
  historyLoading.value = true;
  try {
    const { data, error } = await fetchOddsHistory({
      matchId: currentMatchId.value,
      sportType: currentSportType.value,
      page: historyPage.value,
      pageSize: historyPageSize.value
    });
    if (!error && data) {
      historyList.value = data.items || [];
      historyTotalCount.value = data.totalCount || 0;
    } else {
      historyList.value = [];
      historyTotalCount.value = 0;
    }
  } finally {
    historyLoading.value = false;
  }
}

function openHistoryModal(row: AdminMatchDTO) {
  currentMatchId.value = row.matchId;
  currentMatchLabel.value = `${row.matchNum || ''} ${row.homeTeam || ''} vs ${row.awayTeam || ''}`.trim();
  historyPage.value = 1;
  historyList.value = [];
  historyTotalCount.value = 0;
  historyModalVisible.value = true;
  loadHistory();
}

function handleHistoryPageChange(p: number) {
  historyPage.value = p;
  loadHistory();
}

function handleHistoryPageSizeChange(ps: number) {
  historyPageSize.value = ps;
  historyPage.value = 1;
  loadHistory();
}

// ===================== 赔率历史弹窗表格列 =====================

const historyColumns = [
  {
    key: 'poolCode',
    title: '玩法',
    align: 'center' as const,
    width: 120,
    render: (row: OddsHistoryItem) => poolCodeLabel(row.poolCode)
  },
  {
    key: 'fieldName',
    title: '字段',
    align: 'center' as const,
    width: 100,
    render: (row: OddsHistoryItem) => fieldLabel(row.fieldName)
  },
  {
    key: 'oldValue',
    title: '旧值',
    align: 'center' as const,
    width: 100,
    render: (row: OddsHistoryItem) => renderOddsValue(row.oldValue)
  },
  {
    key: 'newValue',
    title: '新值',
    align: 'center' as const,
    width: 100,
    render: (row: OddsHistoryItem) => renderOddsValue(row.newValue)
  },
  {
    key: 'trend',
    title: '变化方向',
    align: 'center' as const,
    width: 100,
    render: (row: OddsHistoryItem) => renderTrend(row.trend)
  },
  {
    key: 'changeTime',
    title: '变化时间',
    align: 'center' as const,
    minWidth: 170,
    render: (row: OddsHistoryItem) => row.changeTime || '-'
  }
];

// ===================== 足球表格列 =====================

const footballColumns = () => [
  {
    key: 'matchNum',
    title: '赛事编号',
    align: 'center' as const,
    width: 120,
    fixed: 'left' as const
  },
  {
    key: 'leagueName',
    title: '联赛',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => row.leagueShortName || row.leagueName || '-'
  },
  {
    key: 'matchTeams',
    title: '主队 vs 客队',
    align: 'center' as const,
    minWidth: 200,
    render: (row: AdminMatchDTO) => `${row.homeTeam || '-'} vs ${row.awayTeam || '-'}`
  },
  {
    key: 'matchTime',
    title: '比赛时间',
    align: 'center' as const,
    width: 160,
    render: (row: AdminMatchDTO) => renderMatchTime(row)
  },
  {
    key: 'sellStatus',
    title: '销售状态',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => {
      const item = sellStatusMap[row.sellStatus ?? ''] || { label: row.sellStatus || '-', type: 'default' as NaiveUI.ThemeColor };
      return (
        <NTag type={item.type} size="small" bordered={false}>
          {item.label}
        </NTag>
      );
    }
  },
  // HAD 胜平负
  {
    key: 'had.h',
    title: 'HAD 胜',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => {
      const had = row.odds?.had as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(had?.h ?? null)}</span>
          {renderTrend(had?.hTrend ?? null)}
        </span>
      );
    }
  },
  {
    key: 'had.d',
    title: 'HAD 平',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => {
      const had = row.odds?.had as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(had?.d ?? null)}</span>
          {renderTrend(had?.dTrend ?? null)}
        </span>
      );
    }
  },
  {
    key: 'had.a',
    title: 'HAD 负',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => {
      const had = row.odds?.had as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(had?.a ?? null)}</span>
          {renderTrend(had?.aTrend ?? null)}
        </span>
      );
    }
  },
  // HHAD 让球胜平负
  {
    key: 'hhad.h',
    title: 'HHAD 胜',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => {
      const hhad = row.odds?.hhad as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(hhad?.h ?? null)}</span>
          {renderTrend(hhad?.hTrend ?? null)}
        </span>
      );
    }
  },
  {
    key: 'hhad.d',
    title: 'HHAD 平',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => {
      const hhad = row.odds?.hhad as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(hhad?.d ?? null)}</span>
          {renderTrend(hhad?.dTrend ?? null)}
        </span>
      );
    }
  },
  {
    key: 'hhad.a',
    title: 'HHAD 负',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => {
      const hhad = row.odds?.hhad as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(hhad?.a ?? null)}</span>
          {renderTrend(hhad?.aTrend ?? null)}
        </span>
      );
    }
  },
  {
    key: 'hhad.goalLine',
    title: '让球数',
    align: 'center' as const,
    width: 90,
    render: (row: AdminMatchDTO) => renderGoalLine(row.odds?.hhad?.goalLine ?? null)
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center' as const,
    width: 110,
    fixed: 'right' as const,
    render: (row: AdminMatchDTO) => (
      <NButton size="small" type="primary" ghost onClick={() => openHistoryModal(row)}>
        查看历史
      </NButton>
    )
  }
];

// ===================== 篮球表格列 =====================

const basketballColumns = () => [
  {
    key: 'matchNum',
    title: '赛事编号',
    align: 'center' as const,
    width: 120,
    fixed: 'left' as const
  },
  {
    key: 'leagueName',
    title: '联赛',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => row.leagueShortName || row.leagueName || '-'
  },
  {
    key: 'matchTeams',
    title: '主队 vs 客队',
    align: 'center' as const,
    minWidth: 200,
    render: (row: AdminMatchDTO) => `${row.homeTeam || '-'} vs ${row.awayTeam || '-'}`
  },
  {
    key: 'matchTime',
    title: '比赛时间',
    align: 'center' as const,
    width: 160,
    render: (row: AdminMatchDTO) => renderMatchTime(row)
  },
  {
    key: 'sellStatus',
    title: '销售状态',
    align: 'center' as const,
    width: 100,
    render: (row: AdminMatchDTO) => {
      const item = sellStatusMap[row.sellStatus ?? ''] || { label: row.sellStatus || '-', type: 'default' as NaiveUI.ThemeColor };
      return (
        <NTag type={item.type} size="small" bordered={false}>
          {item.label}
        </NTag>
      );
    }
  },
  // MNL 胜负
  {
    key: 'mnl.h',
    title: 'MNL 主胜',
    align: 'center' as const,
    width: 110,
    render: (row: AdminMatchDTO) => {
      const mnl = row.odds?.mnl as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(mnl?.h ?? null)}</span>
          {renderTrend(mnl?.hTrend ?? null)}
        </span>
      );
    }
  },
  {
    key: 'mnl.a',
    title: 'MNL 客胜',
    align: 'center' as const,
    width: 110,
    render: (row: AdminMatchDTO) => {
      const mnl = row.odds?.mnl as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(mnl?.a ?? null)}</span>
          {renderTrend(mnl?.aTrend ?? null)}
        </span>
      );
    }
  },
  // HDC 让分胜负
  {
    key: 'hdc.h',
    title: 'HDC 主胜',
    align: 'center' as const,
    width: 110,
    render: (row: AdminMatchDTO) => {
      const hdc = row.odds?.hdc as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(hdc?.h ?? null)}</span>
          {renderTrend(hdc?.hTrend ?? null)}
        </span>
      );
    }
  },
  {
    key: 'hdc.a',
    title: 'HDC 客胜',
    align: 'center' as const,
    width: 110,
    render: (row: AdminMatchDTO) => {
      const hdc = row.odds?.hdc as MatchOddsValue | undefined;
      return (
        <span>
          <span style={{ marginRight: '4px' }}>{renderOddsValue(hdc?.a ?? null)}</span>
          {renderTrend(hdc?.aTrend ?? null)}
        </span>
      );
    }
  },
  {
    key: 'hdc.goalLine',
    title: '让分数',
    align: 'center' as const,
    width: 90,
    render: (row: AdminMatchDTO) => renderGoalLine(row.odds?.hdc?.goalLine ?? null)
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center' as const,
    width: 110,
    fixed: 'right' as const,
    render: (row: AdminMatchDTO) => (
      <NButton size="small" type="primary" ghost onClick={() => openHistoryModal(row)}>
        查看历史
      </NButton>
    )
  }
];

// ===================== 分页表格（按 Tab 切换 API + 列） =====================

// currentApi: 足球调 fetchAdminFootballSearch，篮球调 fetchAdminBasketballSearch
const currentApi = computed(() => (activeTab.value === 'football' ? fetchAdminFootballSearch : fetchAdminBasketballSearch));

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => currentApi.value(buildSearchParams()),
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
  columns: () => (activeTab.value === 'football' ? footballColumns() : basketballColumns())
});

// 切换 Tab 时重新加载第一页数据
watch(activeTab, () => {
  getDataByPage();
});
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <OddsSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header>
        <NTabs v-model:value="activeTab" type="line" animated>
          <NTabPane name="football" tab="足球" />
          <NTabPane name="basketball" tab="篮球" />
        </NTabs>
      </template>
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
        :scroll-x="1500"
        :loading="loading"
        remote
        :row-key="row => row.matchId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
    </NCard>

    <!-- 赔率变化历史弹窗 -->
    <NModal
      v-model:show="historyModalVisible"
      preset="card"
      :title="`赔率变化历史${currentMatchLabel ? ' - ' + currentMatchLabel : ''}`"
      class="w-860px"
      :bordered="false"
    >
      <NDataTable
        :columns="historyColumns"
        :data="historyList"
        :loading="historyLoading"
        size="small"
        :row-key="row => row.id"
        remote
        :pagination="{
          page: historyPage,
          pageSize: historyPageSize,
          itemCount: historyTotalCount,
          showSizePicker: true,
          pageSizes: [20, 50, 100],
          onChange: handleHistoryPageChange,
          onUpdatePageSize: handleHistoryPageSizeChange
        }"
      />
      <template #footer>
        <NSpace justify="end">
          <NButton @click="historyModalVisible = false">关闭</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
