<script setup lang="tsx">
import { NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({ name: 'MatchOdds' });

interface OddsRecord {
  id: string;
  match: string;
  league: string;
  initialWin: number;
  initialDraw: number;
  initialLose: number;
  currentWin: number;
  currentDraw: number;
  currentLose: number;
  changePercent: number;
  updateTime: string;
}

const leagueTagType: Record<string, NaiveUI.ThemeColor> = {
  英超: 'primary',
  西甲: 'warning',
  德甲: 'success',
  意甲: 'info',
  法甲: 'default',
  欧冠: 'error',
  NBA: 'primary',
  CBA: 'warning'
};

const mockData: OddsRecord[] = [
  { id: 'OD001', match: '曼城 vs 利物浦', league: '英超', initialWin: 1.8, initialDraw: 3.6, initialLose: 4.2, currentWin: 1.65, currentDraw: 3.8, currentLose: 4.8, changePercent: 8.33, updateTime: '2024-01-15 22:35:12' },
  { id: 'OD002', match: '皇家马德里 vs 巴塞罗那', league: '西甲', initialWin: 2.1, initialDraw: 3.4, initialLose: 3.2, currentWin: 2.25, currentDraw: 3.2, currentLose: 3.1, changePercent: -7.14, updateTime: '2024-01-15 22:40:05' },
  { id: 'OD003', match: '拜仁慕尼黑 vs 多特蒙德', league: '德甲', initialWin: 1.55, initialDraw: 4.0, initialLose: 5.5, currentWin: 1.5, currentDraw: 4.2, currentLose: 6.0, changePercent: 3.23, updateTime: '2024-01-15 22:28:33' },
  { id: 'OD004', match: '巴黎圣日耳曼 vs 马赛', league: '法甲', initialWin: 1.45, initialDraw: 4.2, initialLose: 6.5, currentWin: 1.4, currentDraw: 4.5, currentLose: 7.0, changePercent: 3.45, updateTime: '2024-01-15 22:15:48' },
  { id: 'OD005', match: '尤文图斯 vs 国际米兰', league: '意甲', initialWin: 2.5, initialDraw: 3.1, initialLose: 2.8, currentWin: 2.7, currentDraw: 3.0, currentLose: 2.6, changePercent: -8.0, updateTime: '2024-01-15 22:50:21' },
  { id: 'OD006', match: '曼城 vs 皇家马德里', league: '欧冠', initialWin: 2.0, initialDraw: 3.5, initialLose: 3.5, currentWin: 1.9, currentDraw: 3.6, currentLose: 3.8, changePercent: 5.0, updateTime: '2024-01-15 23:05:10' },
  { id: 'OD007', match: '阿森纳 vs 切尔西', league: '英超', initialWin: 2.05, initialDraw: 3.3, initialLose: 3.6, currentWin: 2.05, currentDraw: 3.3, currentLose: 3.6, changePercent: 0, updateTime: '2024-01-15 21:55:30' },
  { id: 'OD008', match: 'AC米兰 vs 那不勒斯', league: '意甲', initialWin: 2.3, initialDraw: 3.3, initialLose: 3.0, currentWin: 2.15, currentDraw: 3.4, currentLose: 3.3, changePercent: 6.52, updateTime: '2024-01-15 22:10:15' },
  { id: 'OD009', match: '洛杉矶湖人 vs 波士顿凯尔特人', league: 'NBA', initialWin: 1.75, initialDraw: 0, initialLose: 2.05, currentWin: 1.7, currentDraw: 0, currentLose: 2.15, changePercent: 2.86, updateTime: '2024-01-15 11:25:42' },
  { id: 'OD010', match: '广东宏远 vs 辽宁本钢', league: 'CBA', initialWin: 1.9, initialDraw: 0, initialLose: 1.9, currentWin: 1.8, currentDraw: 0, currentLose: 2.0, changePercent: 5.26, updateTime: '2024-01-15 19:50:18' }
];

const columns: DataTableColumns<OddsRecord> = [
  { key: 'match', title: '赛事', align: 'center', minWidth: 200 },
  {
    key: 'league',
    title: '联赛',
    align: 'center',
    width: 90,
    render: row => <NTag type={leagueTagType[row.league] ?? 'default'} size="small">{row.league}</NTag>
  },
  {
    key: 'initial',
    title: '初始赔率',
    align: 'center',
    width: 160,
    render: row => (
      <span>
        {row.initialWin} / {row.initialDraw || '-'} / {row.initialLose}
      </span>
    )
  },
  {
    key: 'current',
    title: '当前赔率',
    align: 'center',
    width: 160,
    render: row => (
      <span>
        {row.currentWin} / {row.currentDraw || '-'} / {row.currentLose}
      </span>
    )
  },
  {
    key: 'changePercent',
    title: '变化幅度',
    align: 'center',
    width: 120,
    render: row => {
      const change = row.changePercent;
      if (change === 0) {
        return <span style={{ color: '#909399' }}>0.00%</span>;
      }
      const color = change > 0 ? '#e23636' : '#18a058';
      const arrow = change > 0 ? '↑' : '↓';
      return <span style={{ color, fontWeight: 600 }}>{arrow} {Math.abs(change).toFixed(2)}%</span>;
    }
  },
  { key: 'updateTime', title: '最后更新时间', align: 'center', width: 180 }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="赔率监控" :bordered="false" size="small">
        <template #header-extra>
          <NTag type="info" :bordered="false" size="small">实时更新</NTag>
        </template>
        <NDataTable :columns="columns" :data="mockData" size="small" :scroll-x="950" />
      </NCard>
    </NSpace>
  </div>
</template>
