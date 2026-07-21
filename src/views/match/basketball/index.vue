<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchAdminBasketballSearch } from '@/service/api/business';
import type { AdminMatchSearchParams, AdminMatchDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import BasketballOperateDrawer from './modules/basketball-operate-drawer.vue';
import BasketballSearch from './modules/basketball-search.vue';

defineOptions({
  name: 'MatchBasketball'
});

const appStore = useAppStore();

// ===================== 状态映射 =====================

const sellStatusMap: Record<string, { label: string; type: NaiveUI.ThemeColor }> = {
  '1': { label: '在售', type: 'success' },
  '0': { label: '停售', type: 'default' }
};

const matchStatusMap: Record<string, { label: string; type: NaiveUI.ThemeColor }> = {
  '0': { label: '未开赛', type: 'default' },
  '1': { label: '销售中', type: 'success' },
  '2': { label: '已开赛', type: 'warning' },
  '3': { label: '已结束', type: 'info' }
};

// ===================== 搜索参数 =====================

/** 允许 null 的搜索参数（表单字段为空时使用 null） */
type BasketballSearchParams = {
  page: number;
  pageSize: number;
  leagueName: string | null;
  teamName: string | null;
  sellStatus: string | null;
  matchStatus: string | null;
  startDate: string | null;
  endDate: string | null;
  defaultSelling: boolean | null;
};

const searchParams = ref<BasketballSearchParams>({
  page: 1,
  pageSize: 10,
  leagueName: null,
  teamName: null,
  sellStatus: null,
  matchStatus: null,
  startDate: null,
  endDate: null,
  defaultSelling: true
});

/** 将 null 字段转为 undefined，适配后端 AdminMatchSearchParams */
function buildSearchParams(params: BasketballSearchParams): AdminMatchSearchParams {
  return {
    page: params.page,
    pageSize: params.pageSize,
    leagueName: params.leagueName || undefined,
    teamName: params.teamName || undefined,
    sellStatus: params.sellStatus ?? undefined,
    matchStatus: params.matchStatus ?? undefined,
    startDate: params.startDate || undefined,
    endDate: params.endDate || undefined,
    defaultSelling: params.defaultSelling ?? undefined
  };
}

// ===================== 表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchAdminBasketballSearch(buildSearchParams(searchParams.value)),
  transform: response => {
    const { data: respData, error } = response;
    if (!error && respData) {
      return { data: respData.items || [], pageNum: respData.page, pageSize: respData.pageSize, total: respData.totalCount };
    }
    return { data: [], pageNum: 1, pageSize: 10, total: 0 };
  },
  onPaginationParamsChange: params => {
    searchParams.value.page = params.page ?? 1;
    searchParams.value.pageSize = params.pageSize ?? 10;
  },
  columns: () => [
    {
      key: 'matchNum',
      title: '赛事编号',
      align: 'center',
      width: 120,
      fixed: 'left'
    },
    {
      key: 'leagueShortName',
      title: '联赛',
      align: 'center',
      width: 100,
      render: (row: AdminMatchDTO) => row.leagueShortName || row.leagueName || '-'
    },
    {
      key: 'homeTeamShort',
      title: '主队',
      align: 'center',
      minWidth: 110,
      render: (row: AdminMatchDTO) => row.homeTeamShort || row.homeTeam || '-'
    },
    {
      key: 'awayTeamShort',
      title: '客队',
      align: 'center',
      minWidth: 110,
      render: (row: AdminMatchDTO) => row.awayTeamShort || row.awayTeam || '-'
    },
    {
      key: 'fullScore',
      title: '比分',
      align: 'center',
      width: 90,
      render: (row: AdminMatchDTO) => (row.fullScore ? row.fullScore : '-')
    },
    {
      key: 'sellStatus',
      title: '销售状态',
      align: 'center',
      width: 100,
      render: (row: AdminMatchDTO) => {
        const status = row.sellStatus ?? '';
        const item = sellStatusMap[status] || { label: row.sellStatus || '-', type: 'default' as NaiveUI.ThemeColor };
        return <NTag type={item.type} size="small" bordered={false}>{item.label}</NTag>;
      }
    },
    {
      key: 'matchStatus',
      title: '赛事状态',
      align: 'center',
      width: 100,
      render: (row: AdminMatchDTO) => {
        const status = row.matchStatus ?? '';
        const item = matchStatusMap[status] || { label: row.matchStatus || '-', type: 'default' as NaiveUI.ThemeColor };
        return <NTag type={item.type} size="small" bordered={false}>{item.label}</NTag>;
      }
    },
    {
      key: 'matchTime',
      title: '比赛时间',
      align: 'center',
      width: 170,
      render: (row: AdminMatchDTO) => (row.matchDate ? `${row.matchDate} ${row.matchTime || ''}`.trim() : '-')
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 100,
      fixed: 'right',
      render: (row: AdminMatchDTO) => (
        <div class="flex-center gap-8px">
          <NButton type="primary" ghost size="small" onClick={() => edit(row.matchId)}>
            编辑
          </NButton>
        </div>
      )
    }
  ]
});

const { drawerVisible, operateType, editingData, handleAdd, handleEdit } = useTableOperate(data, 'matchId', getData);

function edit(id: number) {
  handleEdit(id);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <BasketballSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="篮球赛事" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :loading="loading"
          @refresh="getData"
        >
          <NButton size="small" ghost type="primary" @click="handleAdd">
            <template #icon>
              <icon-ic-round-plus class="text-icon" />
            </template>
            新增
          </NButton>
        </TableHeaderOperation>
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="962"
        :loading="loading"
        remote
        :row-key="row => row.matchId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <BasketballOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
