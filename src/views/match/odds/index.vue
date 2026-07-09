<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchFootballMatches, fetchBasketballMatches, type MatchItem } from '@/service/api/business';

defineOptions({
  name: 'MatchOdds'
});

// 加载状态
const loading = ref(false);
const matchList = ref<MatchItem[]>([]);
const matchCount = ref(0);

// 当前选中的标签（足球/篮球）
const activeTab = ref<'football' | 'basketball'>('football');

// 默认今天
const currentDate = ref<number>(Date.now());

// 时间戳转 yyyy-MM-dd
function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 销售状态映射（1=在售）
const sellStatusMap: Record<string, { label: string; type: NaiveUI.ThemeColor }> = {
  '1': { label: '在售', type: 'success' },
  '0': { label: '停售', type: 'default' }
};

// 加载数据（根据标签调用不同接口）
async function loadData() {
  loading.value = true;
  try {
    const dateStr = formatDate(currentDate.value);
    const fetcher = activeTab.value === 'football' ? fetchFootballMatches : fetchBasketballMatches;
    const { data, error } = await fetcher(dateStr);
    if (!error && data) {
      matchList.value = data.matches || [];
      matchCount.value = data.matchCount || 0;
    } else {
      matchList.value = [];
      matchCount.value = 0;
    }
  } finally {
    loading.value = false;
  }
}

// 标签切换
function handleTabChange(value: 'football' | 'basketball') {
  activeTab.value = value;
  loadData();
}

// 日期变更
function handleDateChange(value: number | null) {
  if (value !== null) {
    currentDate.value = value;
    loadData();
  }
}

// 列定义（含 HAD、HHAD 赔率）
const columns: DataTableColumns<MatchItem> = [
  { key: 'matchNum', title: '赛事编号', align: 'center', width: 110 },
  { key: 'leagueName', title: '联赛', align: 'center', width: 100 },
  {
    key: 'homeTeam',
    title: '主队 vs 客队',
    align: 'center',
    minWidth: 200,
    render: row => `${row.homeTeam} vs ${row.awayTeam}`
  },
  {
    key: 'matchTime',
    title: '比赛时间',
    align: 'center',
    width: 170,
    render: row => (row.matchTime ? new Date(row.matchTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'sellStatus',
    title: '销售状态',
    align: 'center',
    width: 100,
    render: row => {
      if (!row.sellStatus) return '-';
      const item = sellStatusMap[row.sellStatus] || { label: row.sellStatus, type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: item.type, size: 'small', bordered: false }, { default: () => item.label });
    }
  },
  {
    key: 'had.h',
    title: 'HAD 胜',
    align: 'center',
    width: 90,
    render: row => row.odds?.HAD?.h ?? '-'
  },
  {
    key: 'had.d',
    title: 'HAD 平',
    align: 'center',
    width: 90,
    render: row => row.odds?.HAD?.d ?? '-'
  },
  {
    key: 'had.a',
    title: 'HAD 负',
    align: 'center',
    width: 90,
    render: row => row.odds?.HAD?.a ?? '-'
  },
  {
    key: 'hhad.h',
    title: 'HHAD 胜',
    align: 'center',
    width: 100,
    render: row => row.odds?.HHAD?.h ?? '-'
  },
  {
    key: 'hhad.d',
    title: 'HHAD 平',
    align: 'center',
    width: 100,
    render: row => row.odds?.HHAD?.d ?? '-'
  },
  {
    key: 'hhad.a',
    title: 'HHAD 负',
    align: 'center',
    width: 100,
    render: row => row.odds?.HHAD?.a ?? '-'
  }
];

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 日期选择 + 查询 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <NSpace align="center">
          <span>选择日期：</span>
          <NDatePicker
            v-model:value="currentDate"
            type="date"
            :update-value-on-close="true"
            @update:value="handleDateChange"
          />
          <NButton type="primary" @click="loadData">
            <template #icon><SvgIcon icon="mdi:magnify" /></template>
            查询
          </NButton>
        </NSpace>
      </NCard>

      <!-- 赛事赔率 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <template #header>
          <span>赔率监控</span>
        </template>
        <template #header-extra>
          <NTag type="primary" size="small" :bordered="false">共 {{ matchCount }} 场赛事</NTag>
        </template>

        <NTabs v-model:value="activeTab" type="line" @update:value="handleTabChange">
          <NTabPane name="football" tab="足球">
            <NDataTable
              :columns="columns"
              :data="matchList"
              :loading="loading"
              size="small"
              :row-key="row => row.matchId"
              :scroll-x="1400"
            />
          </NTabPane>
          <NTabPane name="basketball" tab="篮球">
            <NDataTable
              :columns="columns"
              :data="matchList"
              :loading="loading"
              size="small"
              :row-key="row => row.matchId"
              :scroll-x="1400"
            />
          </NTabPane>
        </NTabs>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
