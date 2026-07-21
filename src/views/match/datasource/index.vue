<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchPlatformInfo, type PlatformDTO } from '@/service/api/business';

defineOptions({
  name: 'MatchDatasource'
});

const loading = ref(false);
const platformInfo = ref<PlatformDTO | null>(null);

// 数据源分类
interface DataSource {
  name: string;
  type: string;          // 数据源类型标识
  category: string;      // 福彩/体彩
  description: string;
  icon: string;
  url: string;
  interfaceType: string; // 接口类型
  scrapeTarget: string;  // 抓取内容
  scrapeFreq: string;    // 抓取频率
  enabled: boolean;
}

// 体彩数据源（sporttery.cn + jumdata 交叉验证体彩部分）
const sportterySources: DataSource[] = [
  {
    name: '体彩官方 API',
    type: 'sporttery_list',
    category: '体彩',
    description: '体彩官方数据源，提供足球/篮球赛事列表、赔率（HAD/HHAD/CRS/TTG/HAFU等）及对阵信息。',
    icon: 'mdi:soccer',
    url: 'webapi.sporttery.cn',
    interfaceType: '免费 API（JSON）',
    scrapeTarget: '赛事列表 + 赔率 + 开奖结果',
    scrapeFreq: '每5分钟',
    enabled: true
  },
  {
    name: '体彩详情 API',
    type: 'sporttery_detail',
    category: '体彩',
    description: '体彩官方详情接口，获取CRS/TTG/HAFU等详细赔率及sellStatus销售状态。',
    icon: 'mdi:chart-donut',
    url: 'webapi.sporttery.cn/gateway/jc',
    interfaceType: '免费 API（JSON）',
    scrapeTarget: '详情赔率 + 销售状态',
    scrapeFreq: '每5分钟',
    enabled: true
  }
];

// 福彩数据源（cwl.gov.cn + jumdata 交叉验证福彩部分）
const cwlSources: DataSource[] = [
  {
    name: '福彩官方 API',
    type: 'cwl_api',
    category: '福彩',
    description: '中国福彩官方数据源，提供双色球、福彩3D、七乐彩、快乐8的开奖号码及期号信息。',
    icon: 'mdi:ticket-confirmation',
    url: 'www.cwl.gov.cn',
    interfaceType: '免费 API（JSON）',
    scrapeTarget: '开奖号码 + 期号信息',
    scrapeFreq: '按彩种开奖后5分钟',
    enabled: true
  }
];

// 第三方收费验证源（同时用于福彩和体彩的交叉验证）
const verifySources: DataSource[] = [
  {
    name: '聚美智数 API',
    type: 'jumdata',
    category: '第三方',
    description: '第三方收费数据源，用于交叉校验福彩+体彩开奖号码的一致性。开奖后10分钟开始抓取。',
    icon: 'mdi:shield-check',
    url: 'api.jumdata.com',
    interfaceType: '收费 API（SHA256签名）',
    scrapeTarget: '8个彩种开奖号码（交叉验证）',
    scrapeFreq: '按彩种开奖后10分钟',
    enabled: true
  }
];

const isRunning = computed(() => (platformInfo.value ? !platformInfo.value.isMaintenance : false));

const lastSyncTime = computed(() => {
  const t = platformInfo.value?.updateTime;
  return t ? new Date(t).toLocaleString('zh-CN') : '-';
});

async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchPlatformInfo();
    if (!error && data) {
      platformInfo.value = data;
    } else {
      platformInfo.value = null;
    }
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
      <!-- 顶部状态 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <NSpace align="center" justify="space-between">
          <NSpace align="center">
            <SvgIcon icon="mdi:database-sync-outline" class="text-20px" />
            <span class="text-16px font-bold">数据源状态</span>
            <NTag :type="isRunning ? 'success' : 'error'" :bordered="false" size="small">
              {{ isRunning ? '数据源运行中' : '数据源已停止' }}
            </NTag>
            <span class="text-12px text-gray-400">最近同步: {{ lastSyncTime }}</span>
          </NSpace>
          <NButton type="primary" :loading="loading" @click="loadData">
            <template #icon><SvgIcon icon="mdi:refresh" /></template>
            刷新
          </NButton>
        </NSpace>
      </NCard>

      <!-- 体彩数据源 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <template #header>
          <NSpace align="center">
            <SvgIcon icon="mdi:soccer" class="text-18px" />
            <span class="font-bold">体彩数据源</span>
            <NTag type="info" :bordered="false" size="small">sporttery.cn</NTag>
          </NSpace>
        </template>
        <NGrid responsive="screen" item-responsive :cols="1" :x-gap="16" :y-gap="16">
          <NGridItem v-for="source in sportterySources" :key="source.type" span="1 m:1 l:1">
            <NCard :bordered="true" size="small" class="h-full">
              <template #header>
                <NSpace align="center" justify="space-between">
                  <NSpace align="center">
                    <SvgIcon :icon="source.icon" class="text-18px" />
                    <span class="font-bold">{{ source.name }}</span>
                  </NSpace>
                  <NTag :type="source.enabled ? 'success' : 'default'" :bordered="false" size="small">
                    {{ source.enabled ? '运行中' : '已停用' }}
                  </NTag>
                </NSpace>
              </template>
              <NDescriptions label-placement="left" :column="1" size="small">
                <NDescriptionsItem label="接口地址">{{ source.url }}</NDescriptionsItem>
                <NDescriptionsItem label="接口类型">{{ source.interfaceType }}</NDescriptionsItem>
                <NDescriptionsItem label="抓取内容">{{ source.scrapeTarget }}</NDescriptionsItem>
                <NDescriptionsItem label="抓取频率">{{ source.scrapeFreq }}</NDescriptionsItem>
                <NDescriptionsItem label="描述">{{ source.description }}</NDescriptionsItem>
              </NDescriptions>
            </NCard>
          </NGridItem>
        </NGrid>
      </NCard>

      <!-- 福彩数据源 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <template #header>
          <NSpace align="center">
            <SvgIcon icon="mdi:ticket-confirmation" class="text-18px" />
            <span class="font-bold">福彩数据源</span>
            <NTag type="warning" :bordered="false" size="small">cwl.gov.cn</NTag>
          </NSpace>
        </template>
        <NGrid responsive="screen" item-responsive :cols="1" :x-gap="16" :y-gap="16">
          <NGridItem v-for="source in cwlSources" :key="source.type" span="1 m:1 l:1">
            <NCard :bordered="true" size="small" class="h-full">
              <template #header>
                <NSpace align="center" justify="space-between">
                  <NSpace align="center">
                    <SvgIcon :icon="source.icon" class="text-18px" />
                    <span class="font-bold">{{ source.name }}</span>
                  </NSpace>
                  <NTag :type="source.enabled ? 'success' : 'default'" :bordered="false" size="small">
                    {{ source.enabled ? '运行中' : '已停用' }}
                  </NTag>
                </NSpace>
              </template>
              <NDescriptions label-placement="left" :column="1" size="small">
                <NDescriptionsItem label="接口地址">{{ source.url }}</NDescriptionsItem>
                <NDescriptionsItem label="接口类型">{{ source.interfaceType }}</NDescriptionsItem>
                <NDescriptionsItem label="抓取内容">{{ source.scrapeTarget }}</NDescriptionsItem>
                <NDescriptionsItem label="抓取频率">{{ source.scrapeFreq }}</NDescriptionsItem>
                <NDescriptionsItem label="描述">{{ source.description }}</NDescriptionsItem>
                <NDescriptionsItem label="反爬机制">302重定向 + Set-Cookie（已用CookieContainer解决）</NDescriptionsItem>
              </NDescriptions>
            </NCard>
          </NGridItem>
        </NGrid>
      </NCard>

      <!-- 第三方验证源 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <template #header>
          <NSpace align="center">
            <SvgIcon icon="mdi:shield-check" class="text-18px" />
            <span class="font-bold">第三方验证源</span>
            <NTag type="error" :bordered="false" size="small">交叉验证</NTag>
          </NSpace>
        </template>
        <NGrid responsive="screen" item-responsive :cols="1" :x-gap="16" :y-gap="16">
          <NGridItem v-for="source in verifySources" :key="source.type" span="1 m:1 l:1">
            <NCard :bordered="true" size="small" class="h-full">
              <template #header>
                <NSpace align="center" justify="space-between">
                  <NSpace align="center">
                    <SvgIcon :icon="source.icon" class="text-18px" />
                    <span class="font-bold">{{ source.name }}</span>
                  </NSpace>
                  <NTag :type="source.enabled ? 'success' : 'default'" :bordered="false" size="small">
                    {{ source.enabled ? '运行中' : '已停用' }}
                  </NTag>
                </NSpace>
              </template>
              <NDescriptions label-placement="left" :column="1" size="small">
                <NDescriptionsItem label="接口地址">{{ source.url }}</NDescriptionsItem>
                <NDescriptionsItem label="接口类型">{{ source.interfaceType }}</NDescriptionsItem>
                <NDescriptionsItem label="抓取内容">{{ source.scrapeTarget }}</NDescriptionsItem>
                <NDescriptionsItem label="抓取频率">{{ source.scrapeFreq }}</NDescriptionsItem>
                <NDescriptionsItem label="描述">{{ source.description }}</NDescriptionsItem>
                <NDescriptionsItem label="配置位置">系统参数 → 第三方集成</NDescriptionsItem>
              </NDescriptions>
            </NCard>
          </NGridItem>
        </NGrid>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
