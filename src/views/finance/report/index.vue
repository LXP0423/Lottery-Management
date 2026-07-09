<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useEcharts } from '@/hooks/common/echarts';
import {
  fetchAccountSummary,
  fetchPlatformStatsOverview,
  type AccountSummaryDTO,
  type PlatformStatsDTO
} from '@/service/api/business';

defineOptions({
  name: 'FinanceReport'
});

// 加载状态
const loading = ref(false);

// 财务汇总数据
const summary = ref<AccountSummaryDTO>({
  totalRecharge: 0,
  totalConsume: 0,
  todayRecharge: 0,
  todayConsume: 0,
  totalRecords: 0
});

// 平台统计概览数据
const platformStats = ref<PlatformStatsDTO>({
  isMaintenance: false,
  maintenanceStartTime: null,
  maintenanceEndTime: null,
  maintenanceReason: null,
  maintenanceNotice: null,
  totalUsers: 0,
  dailyActiveUsers: 0,
  totalBetAmount: 0,
  totalBonusAmount: 0,
  totalCommission: 0
});

// 统计卡片配置
const statCards = ref([
  { label: '总充值', value: 0, icon: 'mdi:cash-multiple', color: '#18a058' },
  { label: '总消费', value: 0, icon: 'mdi:cart-outline', color: '#2080f0' },
  { label: '今日充值', value: 0, icon: 'mdi:cash-plus', color: '#f0a020' },
  { label: '今日消费', value: 0, icon: 'mdi:cart-minus', color: '#d03050' },
  { label: '总记录数', value: 0, icon: 'mdi:format-list-bulleted', color: '#6a7985' }
]);

// ===== 收支趋势柱状图 =====
const { domRef: barRef, updateOptions: updateBar } = useEcharts(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['充值', '消费'], top: '0' },
  grid: { left: '3%', right: '4%', bottom: '3%', top: '15%' },
  xAxis: { type: 'category', data: ['总充值', '今日充值', '总消费', '今日消费'] },
  yAxis: [{ type: 'value', name: '金额(币)' }],
  series: [
    {
      color: '#5da8ff',
      name: '充值',
      type: 'bar',
      barWidth: '40%',
      data: [] as number[]
    },
    {
      color: '#26deca',
      name: '消费',
      type: 'bar',
      barWidth: '40%',
      data: [] as number[]
    }
  ]
}));

// 加载数据（并行请求）
async function loadData() {
  loading.value = true;
  try {
    const [summaryRes, statsRes] = await Promise.all([fetchAccountSummary(), fetchPlatformStatsOverview()]);
    if (!summaryRes.error && summaryRes.data) {
      summary.value = summaryRes.data;
    }
    if (!statsRes.error && statsRes.data) {
      platformStats.value = statsRes.data;
    }
    // 更新统计卡片数值
    statCards.value[0].value = summary.value.totalRecharge;
    statCards.value[1].value = summary.value.totalConsume;
    statCards.value[2].value = summary.value.todayRecharge;
    statCards.value[3].value = summary.value.todayConsume;
    statCards.value[4].value = summary.value.totalRecords;

    // 更新柱状图：充值类数据与消费类数据对比
    updateBar(opts => {
      opts.series[0].data = [
        summary.value.totalRecharge,
        summary.value.todayRecharge,
        0,
        0
      ];
      opts.series[1].data = [
        0,
        0,
        summary.value.totalConsume,
        summary.value.todayConsume
      ];
      return opts;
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
      <NGrid :cols="4" :x-gap="16" :y-gap="16" responsive="screen">
        <NGridItem v-for="item in statCards" :key="item.label">
          <NCard :bordered="false" class="card-wrapper">
            <div class="flex items-center justify-between">
              <div class="flex flex-col gap-8px">
                <span class="text-14px op-60">{{ item.label }}</span>
                <span class="text-24px font-bold">{{ item.value.toLocaleString() }} 币</span>
              </div>
              <div
                class="flex-center h-48px w-48px rounded-8px"
                :style="{ backgroundColor: `${item.color}1a` }"
              >
                <SvgIcon :icon="item.icon" :style="{ color: item.color }" class="text-28px" />
              </div>
            </div>
          </NCard>
        </NGridItem>
      </NGrid>

      <!-- 收支趋势柱状图 -->
      <NCard :bordered="false" class="card-wrapper" title="收支趋势">
        <div ref="barRef" class="h-360px"></div>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
