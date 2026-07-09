<script setup lang="ts">
import { useEcharts } from '@/hooks/common/echarts';

defineOptions({
  name: 'FinanceReport'
});

const stats = [
  { label: '总充值(元)', value: '¥126,800', color: 'text-primary' },
  { label: '总消费(智币)', value: '1,268,000', color: 'text-success' },
  { label: '净收入(元)', value: '¥98,540', color: 'text-info' },
  { label: '充值转化率', value: '86.5%', color: 'text-warning' }
];

const { domRef: lineRef, updateOptions: updateLine } = useEcharts(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['充值金额', '消费智币'], top: '0' },
  grid: { left: '3%', right: '4%', bottom: '3%', top: '15%' },
  xAxis: { type: 'category', boundaryGap: false, data: [] as string[] },
  yAxis: [{ type: 'value', name: '金额(元)' }],
  series: [
    {
      color: '#5da8ff',
      name: '充值金额',
      type: 'line',
      smooth: true,
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#5da8ff' }, { offset: 1, color: '#fff' }] } },
      data: [] as number[]
    },
    {
      color: '#26deca',
      name: '消费智币',
      type: 'line',
      smooth: true,
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#26deca' }, { offset: 1, color: '#fff' }] } },
      data: [] as number[]
    }
  ]
}));

const { domRef: pieRef } = useEcharts(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: '1%', left: 'center' },
  series: [
    {
      color: ['#09bb07', '#1677ff'],
      name: '充值方式占比',
      type: 'pie',
      radius: ['45%', '75%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 1 },
      label: { show: false, position: 'center' },
      emphasis: { label: { show: true, fontSize: '14' } },
      labelLine: { show: false },
      data: [
        { name: '微信', value: 76080 },
        { name: '支付宝', value: 50720 }
      ]
    }
  ]
}));

const { domRef: barRef } = useEcharts(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['收入(元)', '支出(智币)'], top: '0' },
  grid: { left: '3%', right: '4%', bottom: '3%', top: '15%' },
  xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
  yAxis: [{ type: 'value', name: '金额' }],
  series: [
    {
      color: '#5da8ff',
      name: '收入(元)',
      type: 'bar',
      barWidth: '30%',
      data: [18500, 21000, 19800, 23500, 26800, 12680]
    },
    {
      color: '#fedc69',
      name: '支出(智币)',
      type: 'bar',
      barWidth: '30%',
      data: [185000, 210000, 198000, 235000, 268000, 126800]
    }
  ]
}));

async function initLineData() {
  await new Promise(resolve => {
    setTimeout(resolve, 300);
  });
  const days: string[] = [];
  const rechargeData: number[] = [];
  const consumeData: number[] = [];
  for (let i = 29; i >= 0; i -= 1) {
    const day = 16 - i;
    days.push(`${day}日`);
    rechargeData.push(Math.floor(2000 + Math.random() * 4000));
    consumeData.push(Math.floor(20000 + Math.random() * 40000));
  }
  updateLine(opts => {
    opts.xAxis.data = days;
    opts.series[0].data = rechargeData;
    opts.series[1].data = consumeData;
    return opts;
  });
}

initLineData();
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NGrid :cols="4" :x-gap="16" :y-gap="16" responsive="screen">
        <NGridItem v-for="item in stats" :key="item.label">
          <NCard :bordered="false" size="small">
            <div class="flex flex-col gap-8px">
              <span class="text-14px op-60">{{ item.label }}</span>
              <span class="text-24px font-bold" :class="item.color">{{ item.value }}</span>
            </div>
          </NCard>
        </NGridItem>
      </NGrid>

      <NCard title="近30天收入趋势" :bordered="false" size="small">
        <div ref="lineRef" class="h-320px"></div>
      </NCard>

      <NGrid :cols="2" :x-gap="16" :y-gap="16" responsive="screen">
        <NGridItem>
          <NCard title="充值方式占比" :bordered="false" size="small">
            <div ref="pieRef" class="h-320px"></div>
          </NCard>
        </NGridItem>
        <NGridItem>
          <NCard title="各月收支对比" :bordered="false" size="small">
            <div ref="barRef" class="h-320px"></div>
          </NCard>
        </NGridItem>
      </NGrid>
    </NSpace>
  </div>
</template>

<style scoped></style>
