<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchHotSchemes, fetchSchemeSearch, type HotSchemeDTO, type SchemeDTO } from '@/service/api/business';
import { useEcharts } from '@/hooks/common/echarts';

defineOptions({
  name: 'SchemeStats'
});

// 彩种列表（用于饼图按彩种统计方案数，id 与后端一致）
const lotteryTypes = [
  { name: '双色球', id: 1 },
  { name: '福彩3D', id: 2 },
  { name: '快乐8', id: 3 },
  { name: '七乐彩', id: 4 },
  { name: '大乐透', id: 5 },
  { name: '排列3', id: 6 },
  { name: '排列5', id: 7 },
  { name: '七星彩', id: 8 }
];

// 加载状态
const loading = ref(false);
// 热门方案列表
const hotSchemes = ref<HotSchemeDTO[]>([]);

// 统计原始数据（由 fetchSchemeSearch 结果填充）
const totalSchemes = ref(0); // 总方案数
const shrinkSchemes = ref(0); // 缩水方案数（基于近期方案采样）
const todaySchemes = ref(0); // 今日方案数
const wonSchemes = ref(0); // 中奖方案数
const winRate = ref(0); // 方案命中率（百分比）

// 统计卡片（由搜索结果计算得出）
const statCards = computed(() => [
  { title: '总方案数', value: totalSchemes.value.toLocaleString(), icon: 'mdi:format-list-bulleted', color: '#2080f0' },
  { title: '缩水方案数', value: shrinkSchemes.value.toLocaleString(), icon: 'mdi:filter', color: '#f0a020' },
  { title: '今日方案', value: todaySchemes.value.toLocaleString(), icon: 'mdi:calendar-today', color: '#18a058' },
  { title: '方案命中率', value: `${winRate.value.toFixed(1)}%`, icon: 'mdi:target', color: '#E23636' }
]);

// 金额格式化
function formatMoney(val: number): string {
  return `${val.toLocaleString()} 元`;
}

// 中奖状态标签颜色
function winTagType(name: string): NaiveUI.ThemeColor {
  if (name && name.includes('已中')) return 'success';
  return 'default';
}

// 日期格式化 yyyy-MM-dd
function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// 热门方案表格列定义
const columns: DataTableColumns<HotSchemeDTO> = [
  { key: 'schemeTitle', title: '方案标题', align: 'left', minWidth: 180, ellipsis: { tooltip: true } },
  { key: 'userName', title: '用户', align: 'center', width: 110 },
  { key: 'lotteryTypeName', title: '彩种', align: 'center', width: 100 },
  { key: 'totalFollowers', title: '跟单人数', align: 'center', width: 100, sorter: (a, b) => a.totalFollowers - b.totalFollowers },
  { key: 'totalFollowAmount', title: '跟单金额', align: 'right', width: 120, render: row => formatMoney(row.totalFollowAmount) },
  {
    key: 'bonusAmount',
    title: '奖金',
    align: 'right',
    width: 120,
    render: row => (row.bonusAmount > 0 ? h('span', { class: 'text-success font-bold' }, formatMoney(row.bonusAmount)) : '-')
  },
  {
    key: 'winStatusName',
    title: '中奖状态',
    align: 'center',
    width: 100,
    render: row => h(NTag, { type: winTagType(row.winStatusName), size: 'small', bordered: false }, { default: () => row.winStatusName || '-' })
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 80,
    fixed: 'right',
    render: row =>
      h(NButton, { size: 'small', type: 'primary', ghost: true, onClick: () => handleView(row) }, { default: () => '查看' })
  }
];

// 查看方案详情
function handleView(row: HotSchemeDTO) {
  window.$message?.info(`查看方案：${row.schemeTitle}`);
}

// 饼图：各彩种方案分布（初始化为空，数据加载后通过 updateOptions 更新）
const { domRef: pieDomRef, updateOptions: updatePieOptions } = useEcharts(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} ({d}%)'
  },
  legend: {
    bottom: '1%',
    left: 'center'
  },
  series: [
    {
      name: '彩种方案分布',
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
      color: ['#E23636', '#2080f0', '#18a058', '#f0a020', '#8a2be2', '#ff69b4', '#36cfc9', '#fa541c'],
      data: [] as { name: string; value: number }[]
    }
  ]
}));

// 渲染饼图
function renderPieChart(data: { name: string; value: number }[]) {
  updatePieOptions(() => ({
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      bottom: '1%',
      left: 'center'
    },
    series: [
      {
        name: '彩种方案分布',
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
        color: ['#E23636', '#2080f0', '#18a058', '#f0a020', '#8a2be2', '#ff69b4', '#36cfc9', '#fa541c'],
        data
      }
    ]
  }));
}

// 加载各彩种方案数并渲染饼图
async function loadPieData() {
  const results = await Promise.all(
    lotteryTypes.map(lt => fetchSchemeSearch({ page: 1, pageSize: 1, lotteryTypeId: lt.id }))
  );
  const pieData = lotteryTypes
    .map((lt, i) => ({ name: lt.name, value: results[i].data?.totalCount ?? 0 }))
    .filter(d => d.value > 0);
  renderPieChart(pieData);
}

// 加载数据：并行调用统计接口与热门方案接口
async function loadData() {
  loading.value = true;
  try {
    const today = formatDate(new Date());
    // 统计数据并行获取
    const [totalRes, wonRes, todayRes, shrinkRes, hotRes] = await Promise.all([
      fetchSchemeSearch({ page: 1, pageSize: 1 }), // 总方案数
      fetchSchemeSearch({ page: 1, pageSize: 1, winStatus: 2 }), // 中奖方案数
      fetchSchemeSearch({ page: 1, pageSize: 1, startDate: today, endDate: today }), // 今日方案数
      fetchSchemeSearch({ page: 1, pageSize: 200, sortBy: 'createTime', sortDesc: true }), // 缩水方案（采样）
      fetchHotSchemes(20) // 热门方案
    ]);
    if (!totalRes.error && totalRes.data) totalSchemes.value = totalRes.data.totalCount;
    if (!wonRes.error && wonRes.data) wonSchemes.value = wonRes.data.totalCount;
    if (!todayRes.error && todayRes.data) todaySchemes.value = todayRes.data.totalCount;
    if (!shrinkRes.error && shrinkRes.data) {
      // 接口暂无 isShrink 服务端筛选，取近期方案中缩水方案数量
      shrinkSchemes.value = (shrinkRes.data.items || []).filter((s: SchemeDTO) => s.isShrink).length;
    }
    if (!hotRes.error && hotRes.data) hotSchemes.value = hotRes.data;
    // 命中率 = 中奖方案数 / 总方案数
    winRate.value = totalSchemes.value > 0 ? (wonSchemes.value / totalSchemes.value) * 100 : 0;
    // 加载饼图数据
    loadPieData();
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
        <NGridItem v-for="card in statCards" :key="card.title">
          <NCard :bordered="false" class="card-wrapper" size="small">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-14px text-gray-500">{{ card.title }}</div>
                <div class="mt-8px text-28px font-bold" :style="{ color: card.color }">{{ card.value }}</div>
              </div>
              <div class="flex-center h-48px w-48px rounded-12px" :style="{ backgroundColor: `${card.color}1a` }">
                <NIcon :color="card.color" :size="24">
                  <SvgIcon :icon="card.icon" />
                </NIcon>
              </div>
            </div>
          </NCard>
        </NGridItem>
      </NGrid>

      <!-- 热门方案排行 -->
      <NCard title="热门方案排行" :bordered="false" class="card-wrapper" size="small">
        <NDataTable
          :columns="columns"
          :data="hotSchemes"
          :loading="loading"
          size="small"
          :row-key="row => row.schemeId"
          :scroll-x="1100"
        />
      </NCard>

      <!-- 各彩种方案分布饼图 -->
      <NCard title="各彩种方案分布" :bordered="false" class="card-wrapper" size="small">
        <div ref="pieDomRef" class="h-360px overflow-hidden"></div>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
