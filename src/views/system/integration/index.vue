<script setup lang="ts">
import { ref } from 'vue';

defineOptions({
  name: 'system_integration'
});

const sms = ref({
  enabled: true,
  provider: '阿里云短信',
  apiKey: 'LTAI5t******',
  signature: '智选走势',
  templateId: 'SMS_1234567890'
});

const lottery = ref({
  enabled: true,
  primaryUrl: 'https://data.api.lottery.cn/v1',
  backupUrl: 'https://backup.api.lottery.cn/v1',
  apiKey: 'LOTTERY_API_KEY_******',
  interval: 5
});

const storage = ref({
  enabled: true,
  provider: '阿里云OSS',
  bucket: 'zxzs-resources',
  accessKey: 'LTAI5t******',
  secretKey: '******',
  domain: 'https://cdn.zxzs.com'
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="短信服务" :bordered="false" size="small">
        <template #header-extra>
          <NSwitch v-model:value="sms.enabled">
            <template #checked>启用</template>
            <template #unchecked>禁用</template>
          </NSwitch>
        </template>
        <NDescriptions label-placement="left" bordered :column="2">
          <NDescriptionsItem label="服务商">{{ sms.provider }}</NDescriptionsItem>
          <NDescriptionsItem label="API Key">{{ sms.apiKey }}</NDescriptionsItem>
          <NDescriptionsItem label="签名">{{ sms.signature }}</NDescriptionsItem>
          <NDescriptionsItem label="模板ID">{{ sms.templateId }}</NDescriptionsItem>
        </NDescriptions>
      </NCard>

      <NCard title="竞彩数据源" :bordered="false" size="small">
        <template #header-extra>
          <NSwitch v-model:value="lottery.enabled">
            <template #checked>启用</template>
            <template #unchecked>禁用</template>
          </NSwitch>
        </template>
        <NDescriptions label-placement="left" bordered :column="2">
          <NDescriptionsItem label="主源URL">{{ lottery.primaryUrl }}</NDescriptionsItem>
          <NDescriptionsItem label="备源URL">{{ lottery.backupUrl }}</NDescriptionsItem>
          <NDescriptionsItem label="API Key">{{ lottery.apiKey }}</NDescriptionsItem>
          <NDescriptionsItem label="拉取间隔">{{ lottery.interval }} 分钟</NDescriptionsItem>
        </NDescriptions>
      </NCard>

      <NCard title="对象存储" :bordered="false" size="small">
        <template #header-extra>
          <NSwitch v-model:value="storage.enabled">
            <template #checked>启用</template>
            <template #unchecked>禁用</template>
          </NSwitch>
        </template>
        <NDescriptions label-placement="left" bordered :column="2">
          <NDescriptionsItem label="服务商">{{ storage.provider }}</NDescriptionsItem>
          <NDescriptionsItem label="Bucket">{{ storage.bucket }}</NDescriptionsItem>
          <NDescriptionsItem label="AccessKey">{{ storage.accessKey }}</NDescriptionsItem>
          <NDescriptionsItem label="SecretKey">{{ storage.secretKey }}</NDescriptionsItem>
          <NDescriptionsItem label="域名" :span="2">{{ storage.domain }}</NDescriptionsItem>
        </NDescriptions>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
