<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { fetchPlatformInfo, type PlatformDTO } from '@/service/api/business';

defineOptions({
  name: 'system_platform'
});

// 加载状态
const loading = ref(false);
const info = ref<PlatformDTO | null>(null);

// 加载平台信息
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchPlatformInfo();
    if (!error && data) {
      info.value = data;
    }
  } finally {
    loading.value = false;
  }
}

function handleSave() {
  window.$message?.info('保存修改功能开发中');
}

// 格式化日期
function formatDate(str: string | null): string {
  return str ? new Date(str).toLocaleString('zh-CN') : '-';
}

// 格式化金额
function formatAmount(val: number): string {
  return val.toLocaleString();
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 基本信息 -->
      <NCard title="基本信息" :bordered="false" class="card-wrapper">
        <NSpin :show="loading">
          <NDescriptions v-if="info" label-placement="left" bordered :column="2">
            <NDescriptionsItem label="平台名称">{{ info.platformName }}</NDescriptionsItem>
            <NDescriptionsItem label="平台版本">{{ info.platformVersion }}</NDescriptionsItem>
            <NDescriptionsItem label="公司名称">{{ info.companyName || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="官方网站">
              <a v-if="info.websiteUrl" :href="info.websiteUrl" target="_blank" rel="noopener noreferrer" class="text-primary">{{ info.websiteUrl }}</a>
              <span v-else>-</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="平台Logo">
              <NImage v-if="info.logoUrl" :src="info.logoUrl" width="80" />
              <span v-else>-</span>
            </NDescriptionsItem>
          </NDescriptions>
        </NSpin>
      </NCard>

      <!-- 版本信息 -->
      <NCard title="版本信息" :bordered="false" class="card-wrapper">
        <NSpin :show="loading">
          <NDescriptions v-if="info" label-placement="left" bordered :column="2">
            <NDescriptionsItem label="Web版本">{{ info.webVersion || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="H5版本">{{ info.h5Version || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="Android版本">{{ info.androidVersion || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="Android下载">
              <a v-if="info.androidDownloadUrl" :href="info.androidDownloadUrl" target="_blank" rel="noopener noreferrer" class="text-primary">下载链接</a>
              <span v-else>-</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="iOS版本">{{ info.iosVersion || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="iOS下载">
              <a v-if="info.iosDownloadUrl" :href="info.iosDownloadUrl" target="_blank" rel="noopener noreferrer" class="text-primary">下载链接</a>
              <span v-else>-</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="强制升级" :span="2">
              <NTag :type="info.forceUpgrade ? 'error' : 'success'" size="small" :bordered="false">
                {{ info.forceUpgrade ? '强制升级' : '不强制' }}
              </NTag>
            </NDescriptionsItem>
          </NDescriptions>
        </NSpin>
      </NCard>

      <!-- 维护状态 -->
      <NCard title="维护状态" :bordered="false" class="card-wrapper">
        <NSpin :show="loading">
          <NDescriptions v-if="info" label-placement="left" bordered :column="2">
            <NDescriptionsItem label="维护状态" :span="2">
              <NTag :type="info.isMaintenance ? 'error' : 'success'" size="small" :bordered="false">
                {{ info.isMaintenance ? '维护中' : '正常' }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="维护开始时间">{{ formatDate(info.maintenanceStartTime) }}</NDescriptionsItem>
            <NDescriptionsItem label="维护结束时间">{{ formatDate(info.maintenanceEndTime) }}</NDescriptionsItem>
            <NDescriptionsItem label="维护原因" :span="2">{{ info.maintenanceReason || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="维护公告" :span="2">{{ info.maintenanceNotice || '-' }}</NDescriptionsItem>
          </NDescriptions>
        </NSpin>
      </NCard>

      <!-- 联系方式 -->
      <NCard title="联系方式" :bordered="false" class="card-wrapper">
        <NSpin :show="loading">
          <NDescriptions v-if="info" label-placement="left" bordered :column="2">
            <NDescriptionsItem label="联系电话">{{ info.contactPhone || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="联系邮箱">{{ info.contactEmail || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="客服电话">{{ info.customerServicePhone || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="客服QQ">{{ info.customerServiceQQ || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="客服微信">{{ info.customerServiceWechat || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="服务时间">{{ info.serviceTime || '-' }}</NDescriptionsItem>
          </NDescriptions>
        </NSpin>
      </NCard>

      <!-- 统计数据 -->
      <NCard title="统计数据" :bordered="false" class="card-wrapper">
        <NSpin :show="loading">
          <NDescriptions v-if="info" label-placement="left" bordered :column="3">
            <NDescriptionsItem label="总用户数">
              <span class="font-bold text-primary">{{ formatAmount(info.totalUsers) }}</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="日活跃用户">
              <span class="font-bold text-success">{{ formatAmount(info.dailyActiveUsers) }}</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="总投注金额">
              <span class="font-bold">{{ formatAmount(info.totalBetAmount) }} 元</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="总中奖金额">
              <span class="font-bold text-error">{{ formatAmount(info.totalBonusAmount) }} 元</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="总佣金">
              <span class="font-bold text-warning">{{ formatAmount(info.totalCommission) }} 元</span>
            </NDescriptionsItem>
          </NDescriptions>
        </NSpin>
      </NCard>

      <!-- 保存按钮 -->
      <div class="flex justify-end">
        <NButton type="primary" @click="handleSave">
          <template #icon><SvgIcon icon="mdi:content-save" /></template>
          保存修改
        </NButton>
      </div>
    </NSpace>
  </div>
</template>

<style scoped></style>
