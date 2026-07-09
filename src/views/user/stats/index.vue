<script setup lang="ts">
import { useEcharts } from '@/hooks/common/echarts';

defineOptions({
  name: 'UserStats'
});

interface StatItem {
  title: string;
  value: number;
  icon: string;
  color: string;
}

const statItems: StatItem[] = [
  { title: '总用户', value: 12856, icon: 'mdi:account-group', color: '#2080f0' },
  { title: '日活', value: 3421, icon: 'mdi:account-check', color: '#18a058' },
  { title: '周活', value: 6890, icon: 'mdi:account-multiple', color: '#f0a020' },
  { title: '月活', value: 9532, icon: 'mdi:account-star', color: '#d03050' }
];

const { domRef: barDomRef } = useEcharts(() => {
  const days: string[] = [];
  const values: number[] = [];
  for (let i = 29; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push(`${date.getMonth() + 1}-${date.getDate()}`);
    values.push(Math.floor(Math.random() * 60) + 15);
  }
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: days,
      axisLabel: {
        interval: 2
      }
    },
    yAxis: {
      type: 'value',
      name: '新增人数'
    },
    series: [
      {
        data: values,
        type: 'bar',
        barMaxWidth: 24,
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#2080f0' },
              { offset: 1, color: '#36d1dc' }
            ]
          }
        }
      }
    ]
  };
});

const { domRef: pieDomRef } = useEcharts(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} ({d}%)'
  },
  legend: {
    bottom: '1%',
    left: 'center',
    itemStyle: {
      borderWidth: 0
    }
  },
  series: [
    {
      color: ['#2080f0', '#18a058', '#f0a020', '#d03050', '#8a2be2', '#ff69b4'],
      name: '用户等级分布',
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 8,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: false,
        position: 'center'
      },
      emphasis: {
        label: {
          show: true,
          fontSize: '14',
          fontWeight: 'bold'
        }
      },
      labelLine: {
        show: false
      },
      data: [
        { name: '普通用户', value: 8650 },
        { name: 'VIP用户', value: 2890 },
        { name: '店长', value: 856 },
        { name: '代理', value: 320 },
        { name: '管理员', value: 120 },
        { name: '超级管理员', value: 20 }
      ]
    }
  ]
}));
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 统计卡片 -->
      <NGrid :cols="4" :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
        <NGridItem v-for="item in statItems" :key="item.title">
          <NCard :bordered="false" class="card-wrapper">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-14px text-gray-500">{{ item.title }}</div>
                <div class="mt-8px text-28px font-bold" :style="{ color: item.color }">
                  {{ item.value.toLocaleString() }}
                </div>
              </div>
              <div
                class="flex-center h-56px w-56px rounded-12px"
                :style="{ backgroundColor: `${item.color}1a` }"
              >
                <NIcon :color="item.color" :size="28">
                  <SvgIcon :icon="item.icon" />
                </NIcon>
              </div>
            </div>
          </NCard>
        </NGridItem>
      </NGrid>

      <!-- 图表 -->
      <NGrid :cols="2" :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
        <NGridItem span="2 m:1">
          <NCard title="近30天新增用户" :bordered="false" class="card-wrapper">
            <div ref="barDomRef" class="h-360px overflow-hidden"></div>
          </NCard>
        </NGridItem>
        <NGridItem span="2 m:1">
          <NCard title="用户等级分布" :bordered="false" class="card-wrapper">
            <div ref="pieDomRef" class="h-360px overflow-hidden"></div>
          </NCard>
        </NGridItem>
      </NGrid>
    </NSpace>
  </div>
</template>

<style scoped></style>
