<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchPlatformInfo, type PlatformDTO } from '@/service/api/business';

defineOptions({
  name: 'MatchDatasource'
});

// 加载状态
const loading = ref(false);
const platformInfo = ref<PlatformDTO | null>(null);

// 数据源定义（含固定描述，运行状态/最近同步时间由平台信息推导）
interface DataSource {
  name: string;
  category: string;
  description: string;
  icon: string;
}

const dataSources: DataSource[] = [
  {
    name: 'sporttery.cn',
    category: '赛事数据',
    description: '体彩官方数据源，提供足篮球赛事、赔率（HAD/HHAD 等）及对阵信息。',
    icon: 'mdi:soccer'
  },
  {
    name: 'cwl.gov.cn',
    category: '福彩数据',
    description: '中国福彩官方数据源，提供双色球、大乐透、快乐8 等开奖及期号信息。',
    icon: 'mdi:ticket-confirmation'
  },
  {
    name: 'jumdata.com',
    category: '收费验证源',
    description: '第三方收费数据源，用于交叉校验赛事结果与开奖号码的一致性。',
    icon: 'mdi:shield-check'
  }
];

// 平台是否处于维护状态（维护中视为数据源停止）
const isRunning = computed(() => (platformInfo.value ? !platformInfo.value.isMaintenance : false));

// 最近同步时间（取平台信息更新时间）
const lastSyncTime = computed(() => {
  const t = platformInfo.value?.updateTime;
  return t ? new Date(t).toLocaleString('zh-CN') : '-';
});

// 加载数据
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
      <!-- 顶部操作 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <NSpace align="center" justify="space-between">
          <NSpace align="center">
            <SvgIcon icon="mdi:database-sync-outline" class="text-20px" />
            <span class="text-16px font-bold">数据源状态</span>
            <NTag :type="isRunning ? 'success' : 'error'" :bordered="false" size="small">
              {{ isRunning ? '数据源运行中' : '数据源已停止' }}
            </NTag>
          </NSpace>
          <NButton type="primary" :loading="loading" @click="loadData">
            <template #icon><SvgIcon icon="mdi:refresh" /></template>
            刷新
          </NButton>
        </NSpace>
      </NCard>

      <!-- 数据源卡片 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <NGrid responsive="screen" item-responsive :cols="1" :x-gap="16" :y-gap="16">
          <NGridItem v-for="source in dataSources" :key="source.name" span="1 m:1 l:1">
            <NCard :bordered="true" size="small" class="h-full">
              <template #header>
                <NSpace align="center">
                  <SvgIcon :icon="source.icon" class="text-20px" />
                  <span class="font-bold">{{ source.name }}</span>
                </NSpace>
              </template>
              <NDescriptions label-placement="left" :column="1" size="small">
                <NDescriptionsItem label="数据源">{{ source.name }}</NDescriptionsItem>
                <NDescriptionsItem label="数据类型">{{ source.category }}</NDescriptionsItem>
                <NDescriptionsItem label="运行状态">
                  <NTag :type="isRunning ? 'success' : 'error'" :bordered="false" size="small">
                    {{ isRunning ? '运行中' : '停止' }}
                  </NTag>
                </NDescriptionsItem>
                <NDescriptionsItem label="最近同步时间">{{ lastSyncTime }}</NDescriptionsItem>
                <NDescriptionsItem label="描述">{{ source.description }}</NDescriptionsItem>
              </NDescriptions>
            </NCard>
          </NGridItem>
        </NGrid>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
