<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useEcharts } from '@/hooks/common/echarts';
import { fetchPlatformOverview, fetchPlatformStatsOverview, type PlatformDTO, type PlatformStatsDTO } from '@/service/api/business';

defineOptions({
  name: 'Dashboard'
});

// 平台概览数据
const overview = ref<PlatformDTO | null>(null);
const stats = ref<PlatformStatsDTO | null>(null);
const loading = ref(false);

// 核心指标卡片
interface StatCard {
  title: string;
  value: number;
  icon: string;
  color: string;
  suffix?: string;
  trend?: string;
  trendType?: 'up' | 'down';
}

// 待处理事项
interface PendingItem {
  label: string;
  count: number;
  type: 'warning' | 'info' | 'error' | 'success';
  icon: string;
}

// 热门方案排行
interface HotScheme {
  rank: number;
  title: string;
  user: string;
  lottery: string;
  hitRate: number;
  followCount: number;
}

// 系统状态
interface SystemStatus {
  label: string;
  value: string;
  status: 'success' | 'warning' | 'error';
  icon: string;
}

// 重要消息通知
interface NoticeItem {
  id: number;
  title: string;
  content: string;
  time: string;
  type: 'success' | 'warning' | 'error' | 'info';
  icon: string;
}

// 系统重要信息
interface SystemInfo {
  label: string;
  value: string;
  icon: string;
  color: string;
}

async function loadData() {
  loading.value = true;
  try {
    const [overviewRes, statsRes] = await Promise.all([
      fetchPlatformOverview(),
      fetchPlatformStatsOverview()
    ]);
    if (!overviewRes.error && overviewRes.data) {
      overview.value = overviewRes.data;
    }
    if (!statsRes.error && statsRes.data) {
      stats.value = statsRes.data;
    }
  } finally {
    loading.value = false;
  }
}

// 从API数据构建统计卡片
const statCards = computed<StatCard[]>(() => {
  const o = overview.value;
  const s = stats.value;
  return [
    // 用户信息
    { title: '总用户数', value: s?.totalUsers ?? o?.totalUsers ?? 0, icon: 'mdi:account-group', color: '#2080f0' },
    { title: '日活跃用户', value: s?.dailyActiveUsers ?? o?.dailyActiveUsers ?? 0, icon: 'mdi:account-check', color: '#f0a020' },
    { title: '平台总投注', value: s?.totalBetAmount ?? o?.totalBetAmount ?? 0, icon: 'mdi:currency-cny', color: '#E23636', suffix: ' 元' },
    { title: '总中奖金额', value: s?.totalBonusAmount ?? o?.totalBonusAmount ?? 0, icon: 'mdi:trophy-award', color: '#18a058', suffix: ' 元' },
    // 充值消费信息
    { title: '总佣金', value: s?.totalCommission ?? o?.totalCommission ?? 0, icon: 'mdi:hand-coin', color: '#fa541c', suffix: ' 元' },
    { title: '平台名称', value: 0, icon: 'mdi:domain', color: '#9c27b0', suffix: o?.platformName || '' },
    { title: '平台版本', value: 0, icon: 'mdi:tag', color: '#36cfc9', suffix: o?.platformVersion || '' },
    { title: '维护状态', value: 0, icon: 'mdi:wrench', color: s?.isMaintenance ? '#d03050' : '#18a058', suffix: s?.isMaintenance ? '维护中' : '正常运行' },
    // 版本信息
    { title: 'Android版本', value: 0, icon: 'mdi:android', color: '#18a058', suffix: o?.androidVersion || '-' },
    { title: 'iOS版本', value: 0, icon: 'mdi:apple', color: '#909399', suffix: o?.iosVersion || '-' },
    { title: 'H5版本', value: 0, icon: 'mdi:web', color: '#2080f0', suffix: o?.h5Version || '-' },
    { title: 'Web版本', value: 0, icon: 'mdi:monitor', color: '#f0a020', suffix: o?.webVersion || '-' },
    // 联系信息
    { title: '客服电话', value: 0, icon: 'mdi:phone', color: '#722ed1', suffix: o?.customerServicePhone || '-' },
    { title: '联系邮箱', value: 0, icon: 'mdi:email', color: '#00bcd4', suffix: o?.contactEmail || '-' },
    { title: '客服时间', value: 0, icon: 'mdi:clock-outline', color: '#13c2c2', suffix: o?.serviceTime || '-' },
    { title: '公司名称', value: 0, icon: 'mdi:office-building', color: '#eb2f96', suffix: o?.companyName || '-' }
  ];
});

// 近7天方案质量趋势 (三线: 命中率 + 缩水使用率 + 中奖金额, 双Y轴)
const { domRef: lineDomRef } = useEcharts(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'cross', label: { backgroundColor: '#6a7985' } }
  },
  legend: { data: ['方案命中率', '缩水使用率', '中奖金额'], top: '0' },
  grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['06-09', '06-10', '06-11', '06-12', '06-13', '06-14', '06-15']
  },
  yAxis: [
    { type: 'value', name: '百分比', min: 0, max: 50, axisLabel: { formatter: '{value}%' } },
    { type: 'value', name: '智币', axisLabel: { formatter: '{value}' }, splitLine: { show: false } }
  ],
  series: [
    {
      color: '#18a058',
      name: '方案命中率',
      type: 'line',
      smooth: true,
      yAxisIndex: 0,
      symbol: 'circle',
      symbolSize: 6,
      data: [28.5, 31.2, 29.8, 33.6, 30.4, 34.1, 32.5]
    },
    {
      color: '#00bcd4',
      name: '缩水使用率',
      type: 'line',
      smooth: true,
      yAxisIndex: 0,
      symbol: 'circle',
      symbolSize: 6,
      data: [35.2, 38.6, 34.1, 40.3, 37.8, 39.5, 37.2]
    },
    {
      color: '#E23636',
      name: '中奖金额',
      type: 'line',
      smooth: true,
      yAxisIndex: 1,
      symbol: 'circle',
      symbolSize: 6,
      areaStyle: {
        color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [
          { offset: 0.25, color: 'rgba(226,54,54,0.3)' }, { offset: 1, color: 'rgba(226,54,54,0.02)' }
        ]}
      },
      data: [3200, 5600, 2800, 7200, 4500, 6800, 5200]
    }
  ]
}));

// 彩种方案分布
const { domRef: pieDomRef } = useEcharts(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
  legend: { bottom: '1%', left: 'center' },
  series: [{
    color: ['#E23636', '#f0a020', '#18a058', '#2080f0', '#9c27b0', '#00bcd4'],
    name: '方案分布',
    type: 'pie',
    radius: ['40%', '70%'],
    avoidLabelOverlap: false,
    itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
    label: { show: false, position: 'center' },
    emphasis: { label: { show: true, fontSize: '14', fontWeight: 'bold' } },
    labelLine: { show: false },
    data: [
      { name: '双色球', value: 1555 },
      { name: '大乐透', value: 1037 },
      { name: '竞彩足球', value: 518 },
      { name: '福彩3D', value: 207 },
      { name: '排列3', value: 104 },
      { name: '其他', value: 35 }
    ]
  }]
}));

// 近30天充值消费趋势
const { domRef: barDomRef } = useEcharts(() => {
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return `${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
  });
  const recharge = days.map(() => Math.floor(Math.random() * 5000) + 2000);
  const consume = days.map(() => Math.floor(Math.random() * 3500) + 1500);
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['充值', '消费'], top: '0' },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: { type: 'category', data: days, axisLabel: { interval: 4 } },
    yAxis: { type: 'value', name: '智币' },
    series: [
      { name: '充值', type: 'bar', color: '#18a058', data: recharge, barWidth: '40%' },
      { name: '消费', type: 'bar', color: '#ff9800', data: consume, barWidth: '40%' }
    ]
  };
});

// 用户来源分布
const { domRef: sourceDomRef } = useEcharts(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: '1%', left: 'center' },
  series: [{
    color: ['#2080f0', '#18a058', '#f0a020', '#9c27b0'],
    name: '用户来源',
    type: 'pie',
    radius: '65%',
    data: [
      { name: 'Android客户端', value: 7680 },
      { name: 'H5网页', value: 3214 },
      { name: '微信分享', value: 1285 },
      { name: '其他', value: 677 }
    ]
  }]
}));

// 待处理事项 (静态 — 后端暂无聚合接口)
const pendingItems: PendingItem[] = [
  { label: '待审核方案', count: 5, type: 'warning', icon: 'mdi:clock-alert' },
  { label: '待发送消息', count: 2, type: 'info', icon: 'mdi:email-alert' },
  { label: '异常赛事', count: 1, type: 'error', icon: 'mdi:alert-circle' },
  { label: '待处理反馈', count: 8, type: 'success', icon: 'mdi:message-alert' }
];

// 热门方案排行 (静态 — 后端暂无热门方案聚合接口)
const hotSchemes: HotScheme[] = [
  { rank: 1, title: '双色球红蓝精选缩水方案', user: '幸运星', lottery: '双色球', hitRate: 85, followCount: 342 },
  { rank: 2, title: '大乐透复式胆拖推荐', user: '彩神在线', lottery: '大乐透', hitRate: 78, followCount: 285 },
  { rank: 3, title: '世界杯小组赛胜负预测', user: '足球达人', lottery: '竞彩足球', hitRate: 72, followCount: 198 },
  { rank: 4, title: '福彩3D直选精选', user: '数字专家', lottery: '福彩3D', hitRate: 68, followCount: 156 },
  { rank: 5, title: '排列5和值走势方案', user: '走势大师', lottery: '排列5', hitRate: 65, followCount: 132 }
];

// 系统状态 (部分静态 — 数据源/磁盘等需单独监控接口)
const systemStatuses = computed<SystemStatus[]>(() => {
  const o = overview.value;
  const s = stats.value;
  return [
    { label: 'API服务', value: '运行中', status: 'success', icon: 'mdi:api' },
    { label: '数据库', value: '正常', status: 'success', icon: 'mdi:database-check' },
    { label: '赛事数据源', value: 'sporttery.cn', status: 'success', icon: 'mdi:soccer' },
    { label: '平台状态', value: s?.isMaintenance ? '维护中' : '正常运行', status: s?.isMaintenance ? 'error' : 'success', icon: 'mdi:server' },
    { label: '强制升级', value: o?.forceUpgrade ? '已开启' : '未开启', status: o?.forceUpgrade ? 'warning' : 'success', icon: 'mdi:upload' },
    { label: '客服在线', value: o?.serviceTime || '未配置', status: 'success', icon: 'mdi:headset' }
  ];
});

// 重要消息通知 (静态 — 后端暂无管理端消息聚合接口)
const notices: NoticeItem[] = [
  { id: 1, title: '双色球第2026066期开奖成功', content: '开奖号码: 03 08 15 22 27 33 + 11，已自动结算所有方案', time: '10分钟前', type: 'success', icon: 'mdi:check-circle' },
  { id: 2, title: '赛事数据拉取异常', content: 'sporttery.cn 返回403，已自动重试3次，部分足球赔率缺失', time: '32分钟前', type: 'error', icon: 'mdi:alert-octagon' },
  { id: 3, title: '大额充值提醒', content: '用户"幸运星"充值5000智币，请关注', time: '1小时前', type: 'warning', icon: 'mdi:cash-fast' },
  { id: 4, title: '系统版本更新', content: 'Android客户端 v2.1.0 已发布，新增竞彩选号功能', time: '3小时前', type: 'info', icon: 'mdi:update' },
  { id: 5, title: '缩水引擎优化完成', content: 'FilterEngine v3.2 性能提升40%，支持更复杂的组合过滤', time: '5小时前', type: 'info', icon: 'mdi:filter-variant' }
];

// 系统重要信息
const systemInfos = computed<SystemInfo[]>(() => {
  const o = overview.value;
  return [
    { label: '平台版本', value: o?.platformVersion || '-', icon: 'mdi:tag', color: '#2080f0' },
    { label: '平台名称', value: o?.platformName || '-', icon: 'mdi:domain', color: '#18a058' },
    { label: '公司名称', value: o?.companyName || '-', icon: 'mdi:office-building', color: '#9c27b0' },
    { label: '客服电话', value: o?.customerServicePhone || '-', icon: 'mdi:phone', color: '#f0a020' },
    { label: '联系邮箱', value: o?.contactEmail || '-', icon: 'mdi:email', color: '#00bcd4' },
    { label: '客服时间', value: o?.serviceTime || '-', icon: 'mdi:clock-outline', color: '#13c2c2' },
    { label: 'Android版本', value: o?.androidVersion || '-', icon: 'mdi:android', color: '#18a058' },
    { label: 'iOS版本', value: o?.iosVersion || '-', icon: 'mdi:apple', color: '#909399' }
  ];
});

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpin :show="loading">
      <NSpace vertical :size="16">
        <!-- 核心指标卡片 (16个, 4列) -->
        <NGrid :cols="4" :x-gap="12" :y-gap="12" responsive="screen" item-responsive>
          <NGridItem v-for="item in statCards" :key="item.title" span="4 s:2 m:1 l:1 xl:1">
            <NCard :bordered="false" class="card-wrapper" size="small">
              <div class="flex items-center justify-between">
                <div class="min-w-0 flex-1">
                  <div class="truncate text-12px text-gray-500">{{ item.title }}</div>
                  <div class="mt-4px truncate text-22px font-bold" :style="{ color: item.color }">
                    {{ item.value > 0 ? item.value.toLocaleString() : '' }}{{ item.suffix || '' }}
                  </div>
                  <div v-if="item.trend" class="mt-2px flex items-center gap-2px text-11px">
                    <SvgIcon :icon="item.trendType === 'up' ? 'mdi:trending-up' : 'mdi:trending-down'" :class="item.trendType === 'up' ? 'text-success' : 'text-error'" />
                    <span :class="item.trendType === 'up' ? 'text-success' : 'text-error'">{{ item.trend }}</span>
                  </div>
                </div>
                <div class="flex-center h-44px w-44px flex-shrink-0 rounded-10px" :style="{ backgroundColor: `${item.color}1a` }">
                  <NIcon :color="item.color" :size="24">
                    <SvgIcon :icon="item.icon" />
                  </NIcon>
                </div>
              </div>
            </NCard>
          </NGridItem>
        </NGrid>

        <!-- 第二行: 用户增长趋势 + 方案分布 -->
        <NGrid :cols="3" :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
          <NGridItem span="3 m:2">
            <NCard title="近7天趋势" :bordered="false" class="card-wrapper">
              <template #header-extra>
                <NSpace :size="8">
                  <NTag size="small" :bordered="false" type="success">命中率</NTag>
                  <NTag size="small" :bordered="false" type="info">缩水率</NTag>
                  <NTag size="small" :bordered="false" type="error">奖金</NTag>
                </NSpace>
              </template>
              <div ref="lineDomRef" class="h-300px overflow-hidden"></div>
            </NCard>
          </NGridItem>
          <NGridItem span="3 m:1">
            <NCard title="彩种方案分布" :bordered="false" class="card-wrapper">
              <div ref="pieDomRef" class="h-300px overflow-hidden"></div>
            </NCard>
          </NGridItem>
        </NGrid>

        <!-- 第三行: 充值消费对比 + 用户来源 -->
        <NGrid :cols="3" :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
          <NGridItem span="3 m:2">
            <NCard title="近30天收支趋势" :bordered="false" class="card-wrapper">
              <template #header-extra>
                <NSpace :size="8">
                  <NTag size="small" :bordered="false" type="success">充值</NTag>
                  <NTag size="small" :bordered="false" type="warning">消费</NTag>
                </NSpace>
              </template>
              <div ref="barDomRef" class="h-300px overflow-hidden"></div>
            </NCard>
          </NGridItem>
          <NGridItem span="3 m:1">
            <NCard title="用户来源分布" :bordered="false" class="card-wrapper">
              <div ref="sourceDomRef" class="h-300px overflow-hidden"></div>
            </NCard>
          </NGridItem>
        </NGrid>

        <!-- 第四行: 重要消息 + 热门方案排行 + 系统状态 -->
        <NGrid :cols="3" :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
          <!-- 重要消息通知 -->
          <NGridItem span="3 m:1">
            <NCard title="重要消息" :bordered="false" class="card-wrapper">
              <template #header-extra>
                <NBadge :value="notices.length" :max="9" type="error" />
              </template>
              <NScrollbar style="max-height: 320px">
                <NSpace vertical :size="0">
                  <div
                    v-for="(item, idx) in notices"
                    :key="item.id"
                    class="flex items-start gap-10px border-bottom border-gray-100 px-4px py-12px last:border-none dark:border-gray-700"
                    :class="{ 'bg-gray-50 dark:bg-dark': idx % 2 === 0 }"
                  >
                    <NIcon :size="20" :color="{ success: '#18a058', warning: '#f0a020', error: '#d03050', info: '#2080f0' }[item.type]" class="mt-2px flex-shrink-0">
                      <SvgIcon :icon="item.icon" />
                    </NIcon>
                    <div class="min-w-0 flex-1">
                      <div class="truncate text-13px font-medium">{{ item.title }}</div>
                      <div class="mt-2px truncate text-12px text-gray-400">{{ item.content }}</div>
                      <div class="mt-2px text-11px text-gray-300">{{ item.time }}</div>
                    </div>
                  </div>
                </NSpace>
              </NScrollbar>
            </NCard>
          </NGridItem>

          <!-- 热门方案排行 -->
          <NGridItem span="3 m:1">
            <NCard title="热门方案排行" :bordered="false" class="card-wrapper">
              <NSpace vertical :size="10">
                <div
                  v-for="item in hotSchemes"
                  :key="item.rank"
                  class="flex items-center gap-12px rounded-8px px-12px py-10px hover:bg-gray-50 dark:hover:bg-dark"
                >
                  <div
                    class="flex-center h-28px w-28px flex-shrink-0 rounded-6px text-13px font-bold text-white"
                    :style="{ backgroundColor: item.rank <= 3 ? ['#E23636', '#ff9800', '#f0a020'][item.rank - 1] : '#909399' }"
                  >
                    {{ item.rank }}
                  </div>
                  <div class="flex-1 overflow-hidden">
                    <div class="truncate text-13px font-medium">{{ item.title }}</div>
                    <div class="mt-2px flex items-center gap-8px text-11px text-gray-400">
                      <span>{{ item.user }}</span>
                      <span>·</span>
                      <span>{{ item.lottery }}</span>
                    </div>
                  </div>
                  <div class="flex-shrink-0 text-right">
                    <div class="text-14px font-bold text-success">{{ item.hitRate }}%</div>
                    <div class="text-11px text-gray-400">{{ item.followCount }}跟单</div>
                  </div>
                </div>
              </NSpace>
            </NCard>
          </NGridItem>

          <!-- 系统状态 -->
          <NGridItem span="3 m:1">
            <NCard title="系统状态" :bordered="false" class="card-wrapper">
              <NSpace vertical :size="10">
                <div
                  v-for="item in systemStatuses"
                  :key="item.label"
                  class="flex items-center justify-between rounded-8px px-12px py-10px"
                >
                  <div class="flex items-center gap-8px">
                    <NIcon :size="18" :color="item.status === 'success' ? '#18a058' : item.status === 'warning' ? '#f0a020' : '#d03050'">
                      <SvgIcon :icon="item.icon" />
                    </NIcon>
                    <span class="text-13px text-gray-600">{{ item.label }}</span>
                  </div>
                  <NTag :type="item.status" size="small" :bordered="false">{{ item.value }}</NTag>
                </div>
              </NSpace>
            </NCard>
          </NGridItem>
        </NGrid>

        <!-- 第五行: 系统重要信息 + 待处理事项 + 快捷操作 -->
        <NGrid :cols="3" :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
          <!-- 系统重要信息 -->
          <NGridItem span="3 m:1">
            <NCard title="系统信息" :bordered="false" class="card-wrapper">
              <div class="grid grid-cols-2 gap-12px">
                <div
                  v-for="item in systemInfos"
                  :key="item.label"
                  class="flex items-center gap-8px rounded-8px bg-gray-50 px-10px py-10px dark:bg-dark"
                >
                  <NIcon :size="18" :color="item.color" class="flex-shrink-0">
                    <SvgIcon :icon="item.icon" />
                  </NIcon>
                  <div class="min-w-0">
                    <div class="truncate text-11px text-gray-400">{{ item.label }}</div>
                    <div class="truncate text-13px font-medium">{{ item.value }}</div>
                  </div>
                </div>
              </div>
            </NCard>
          </NGridItem>

          <!-- 待处理事项 -->
          <NGridItem span="3 m:1">
            <NCard title="待处理事项" :bordered="false" class="card-wrapper">
              <NSpace vertical :size="12">
                <div
                  v-for="item in pendingItems"
                  :key="item.label"
                  class="flex items-center justify-between rounded-8px bg-gray-50 px-16px py-14px dark:bg-dark"
                >
                  <div class="flex items-center gap-8px">
                    <NIcon :size="20">
                      <SvgIcon :icon="item.icon" />
                    </NIcon>
                    <span class="text-14px">{{ item.label }}</span>
                  </div>
                  <NTag :type="item.type" round size="small">{{ item.count }}条</NTag>
                </div>
              </NSpace>
            </NCard>
          </NGridItem>

          <!-- 快捷操作 -->
          <NGridItem span="3 m:1">
            <NCard title="快捷操作" :bordered="false" class="card-wrapper">
              <NSpace vertical :size="12">
                <NButton type="primary" block>
                  <template #icon><SvgIcon icon="mdi:download" /></template>
                  手动触发赛事拉取
                </NButton>
                <NButton type="info" block>
                  <template #icon><SvgIcon icon="mdi:bullhorn" /></template>
                  发送系统公告
                </NButton>
                <NButton type="success" block>
                  <template #icon><SvgIcon icon="mdi:file-export" /></template>
                  导出方案报表
                </NButton>
                <NButton type="warning" block>
                  <template #icon><SvgIcon icon="mdi:cog" /></template>
                  系统参数配置
                </NButton>
                <NButton quaternary type="error" block>
                  <template #icon><SvgIcon icon="mdi:wrench" /></template>
                  进入维护模式
                </NButton>
              </NSpace>
            </NCard>
          </NGridItem>
        </NGrid>
      </NSpace>
    </NSpin>
  </div>
</template>

<style scoped></style>
