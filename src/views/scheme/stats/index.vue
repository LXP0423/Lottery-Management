<script setup lang="ts">
import { NCard, NGrid, NGridItem, NSpace, NStatistic } from 'naive-ui';
import { useEcharts } from '@/hooks/common/echarts';

defineOptions({
  name: 'scheme_stats'
});

const lotteryTypes = ['双色球', '大乐透', '福彩3D', '排列3', '排列5', '七星彩', '七乐彩', '快乐8', '竞彩足球', '竞彩篮球'];
const schemeCounts = [1280, 1050, 680, 520, 430, 380, 290, 750, 920, 610];

const { domRef: barRef } = useEcharts(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'shadow' }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: lotteryTypes,
    axisLabel: { rotate: 30 }
  },
  yAxis: {
    type: 'value',
    name: '方案数'
  },
  series: [
    {
      name: '方案数量',
      type: 'bar',
      data: schemeCounts,
      itemStyle: {
        color: '#E23636',
        borderRadius: 4
      }
    }
  ]
}));

const days = [
  '05-16', '05-17', '05-18', '05-19', '05-20', '05-21', '05-22',
  '05-23', '05-24', '05-25', '05-26', '05-27', '05-28', '05-29', '05-30',
  '05-31', '06-01', '06-02', '06-03', '06-04', '06-05', '06-06', '06-07',
  '06-08', '06-09', '06-10', '06-11', '06-12', '06-13', '06-14'
];
const trendScheme = [
  185, 210, 195, 230, 250, 180, 165, 220, 240, 260,
  225, 190, 205, 245, 270, 215, 200, 235, 255, 280,
  265, 220, 195, 240, 260, 290, 275, 230, 250, 268
];
const trendFollow = [
  320, 380, 350, 420, 450, 310, 280, 390, 430, 470,
  410, 340, 365, 440, 490, 390, 360, 425, 465, 510,
  480, 400, 355, 435, 475, 525, 500, 420, 455, 485
];

const { domRef: lineRef } = useEcharts(() => ({
  tooltip: {
    trigger: 'axis'
  },
  legend: {
    data: ['方案数', '跟单数']
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: days
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      name: '方案数',
      type: 'line',
      smooth: true,
      data: trendScheme,
      itemStyle: { color: '#E23636' }
    },
    {
      name: '跟单数',
      type: 'line',
      smooth: true,
      data: trendFollow,
      itemStyle: { color: '#1890ff' }
    }
  ]
}));
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard :bordered="false" size="small">
        <NGrid :cols="4" :x-gap="16" :y-gap="16" responsive="screen">
          <NGridItem>
            <NCard size="small">
              <NStatistic label="总方案数" :value="6910" />
            </NCard>
          </NGridItem>
          <NGridItem>
            <NCard size="small">
              <NStatistic label="总跟单数" :value="15420" />
            </NCard>
          </NGridItem>
          <NGridItem>
            <NCard size="small">
              <NStatistic label="平均缩水率" value="74.6%" />
            </NCard>
          </NGridItem>
          <NGridItem>
            <NCard size="small">
              <NStatistic label="整体命中率" value="32.8%" />
            </NCard>
          </NGridItem>
        </NGrid>
      </NCard>
      <NCard title="各彩种方案数量分布" :bordered="false" size="small">
        <div ref="barRef" class="h-360px"></div>
      </NCard>
      <NCard title="近30天方案趋势" :bordered="false" size="small">
        <div ref="lineRef" class="h-360px"></div>
      </NCard>
    </NSpace>
  </div>
</template>
