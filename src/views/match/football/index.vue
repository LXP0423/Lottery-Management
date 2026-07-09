<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchFootballMatches, type MatchItem } from '@/service/api/business';

defineOptions({
  name: 'MatchFootball'
});

// 加载状态
const loading = ref(false);
const matchList = ref<MatchItem[]>([]);
const matchCount = ref(0);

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

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchFootballMatches(formatDate(currentDate.value));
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

// 日期变更
function handleDateChange(value: number | null) {
  if (value !== null) {
    currentDate.value = value;
    loadData();
  }
}

// 列定义
const columns: DataTableColumns<MatchItem> = [
  { key: 'matchNum', title: '赛事编号', align: 'center', width: 110 },
  { key: 'leagueName', title: '联赛', align: 'center', width: 100 },
  { key: 'homeTeam', title: '主队', align: 'center', minWidth: 110 },
  { key: 'awayTeam', title: '客队', align: 'center', minWidth: 110 },
  {
    key: 'fullScore',
    title: '比分',
    align: 'center',
    width: 90,
    render: row => (row.fullScore ? row.fullScore : '-')
  },
  {
    key: 'matchStatus',
    title: '赛事状态',
    align: 'center',
    width: 100,
    render: row => {
      if (!row.matchStatus) return '-';
      return h(NTag, { size: 'small', bordered: false, type: 'default' }, { default: () => row.matchStatus });
    }
  },
  {
    key: 'had',
    title: '赔率(胜平负)',
    align: 'center',
    width: 160,
    render: row => {
      const had = row.odds?.HAD;
      if (!had) return '-';
      return h('span', null, `胜${had.h} / 平${had.d} / 负${had.a}`);
    }
  },
  {
    key: 'hhad',
    title: '赔率(让球胜平负)',
    align: 'center',
    width: 180,
    render: row => {
      const hhad = row.odds?.HHAD;
      if (!hhad) return '-';
      return h('div', null, [
        h('span', null, `胜${hhad.h} / 平${hhad.d} / 负${hhad.a}`),
        h('div', { style: 'color: #999; font-size: 12px;' }, `让球: ${hhad.goalLine}`)
      ]);
    }
  },
  {
    key: 'matchTime',
    title: '比赛时间',
    align: 'center',
    width: 170,
    render: row => (row.matchTime ? new Date(row.matchTime).toLocaleString('zh-CN') : '-')
  }
];

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 日期选择 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <NSpace align="center">
          <span>选择日期：</span>
          <NDatePicker v-model:value="currentDate" type="date" :update-value-on-close="true" @update:value="handleDateChange" />
          <NButton type="primary" @click="loadData">
            <template #icon><SvgIcon icon="mdi:magnify" /></template>
            查询
          </NButton>
        </NSpace>
      </NCard>

      <!-- 赛事列表 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <template #header>
          <span>足球赛事</span>
        </template>
        <template #header-extra>
          <NTag type="primary" size="small" :bordered="false">共 {{ matchCount }} 场赛事</NTag>
        </template>
        <NDataTable
          :columns="columns"
          :data="matchList"
          :loading="loading"
          size="small"
          :row-key="row => row.matchId"
          :scroll-x="1200"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
