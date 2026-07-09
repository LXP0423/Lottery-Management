<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useEcharts } from '@/hooks/common/echarts';
import { fetchUserSearch, fetchPlatformStatsOverview, type UserDTO, type PlatformStatsDTO } from '@/service/api/business';

defineOptions({
  name: 'UserStats'
});

const loading = ref(false);
const users = ref<UserDTO[]>([]);
const stats = ref<PlatformStatsDTO | null>(null);

// 用户等级分布数据
const levelDistribution = computed(() => {
  const counts: Record<number, number> = {};
  for (const u of users.value) {
    counts[u.permissionLevel] = (counts[u.permissionLevel] || 0) + 1;
  }
  return counts;
});

// 统计卡片
const statCards = computed(() => {
  const total = stats.value?.totalUsers ?? users.value.length;
  return [
    { title: '总用户数', value: total, icon: 'mdi:account-group', color: '#2080f0' },
    { title: '日活跃用户', value: stats.value?.dailyActiveUsers ?? 0, icon: 'mdi:account-check', color: '#18a058' },
    { title: '总投注额', value: stats.value?.totalBetAmount ?? 0, icon: 'mdi:currency-cny', color: '#f0a020', suffix: ' 元' },
    { title: '总佣金', value: stats.value?.totalCommission ?? 0, icon: 'mdi:hand-coin', color: '#d03050', suffix: ' 元' }
  ];
});

// 用户等级分布饼图
const { domRef: pieDomRef, setOptions: setPieOptions } = useEcharts(() => ({}));

// 用户注册趋势柱状图
const { domRef: barDomRef, setOptions: setBarOptions } = useEcharts(() => ({}));

async function loadData() {
  loading.value = true;
  try {
    // 获取用户列表（最多100条用于统计分布）
    const [usersRes, statsRes] = await Promise.all([
      fetchUserSearch({ page: 1, pageSize: 100 }),
      fetchPlatformStatsOverview()
    ]);
    if (!usersRes.error && usersRes.data) {
      users.value = usersRes.data.items || [];
    }
    if (!statsRes.error && statsRes.data) {
      stats.value = statsRes.data;
    }

    // 更新等级分布饼图
    const pieData = [
      { name: '普通用户', value: levelDistribution.value[1] || 0 },
      { name: 'VIP', value: levelDistribution.value[2] || 0 },
      { name: '店长', value: levelDistribution.value[3] || 0 },
      { name: '代理', value: levelDistribution.value[4] || 0 },
      { name: '管理员', value: levelDistribution.value[5] || 0 },
      { name: '超级管理员', value: levelDistribution.value[6] || 0 }
    ];
    // 用setOptions直接覆盖整个配置, 避免类型推断问题
    setPieOptions({
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: '1%', left: 'center' },
      series: [{
        color: ['#2080f0', '#18a058', '#f0a020', '#d03050', '#9c27b0', '#ff69b4'],
        name: '用户等级分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
        label: { show: false, position: 'center' },
        emphasis: { label: { show: true, fontSize: '14', fontWeight: 'bold' } },
        labelLine: { show: false },
        data: pieData
      }]
    });

    // 更新注册趋势（按创建时间分组）
    const dailyCounts: Record<string, number> = {};
    const now = new Date();
    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getMonth() + 1}-${d.getDate()}`;
      dailyCounts[key] = 0;
    }
    for (const u of users.value) {
      if (u.createdTime) {
        const d = new Date(u.createdTime);
        const key = `${d.getMonth() + 1}-${d.getDate()}`;
        if (dailyCounts[key] !== undefined) dailyCounts[key]++;
      }
    }
    const days = Object.keys(dailyCounts);
    const barData = days.map(k => dailyCounts[k]);
    setBarOptions({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
      xAxis: { type: 'category', data: days, axisLabel: { interval: 2 } },
      yAxis: { type: 'value', name: '新增人数' },
      series: [{
        data: barData,
        type: 'bar',
        barMaxWidth: 24,
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [
            { offset: 0, color: '#2080f0' }, { offset: 1, color: '#36d1dc' }
          ]}
        }
      }]
    });
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 统计卡片 -->
      <NGrid :cols="4" :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
        <NGridItem v-for="item in statCards" :key="item.title" span="4 s:2 m:1">
          <NCard :bordered="false" class="card-wrapper">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-14px text-gray-500">{{ item.title }}</div>
                <div class="mt-8px text-28px font-bold" :style="{ color: item.color }">
                  {{ item.value.toLocaleString() }}{{ item.suffix || '' }}
                </div>
              </div>
              <div class="flex-center h-56px w-56px rounded-12px" :style="{ backgroundColor: `${item.color}1a` }">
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
