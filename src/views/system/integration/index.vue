<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  fetchSystemSettings,
  fetchUpdateSystemSetting,
  type SystemSettingDTO
} from '@/service/api/business';

defineOptions({
  name: 'SystemIntegration'
});

// 加载状态
const loading = ref(false);
// 保存状态
const saving = ref(false);
// 集成相关系统设置列表（category='integration'）
const settings = ref<SystemSettingDTO[]>([]);
// 编辑表单：settingId -> 当前编辑值
const form = ref<Record<number, string>>({});
// 原始值快照，用于判断哪些项被修改
const original = ref<Record<number, string>>({});

// 按 settingKey 前缀分组（下划线分隔的第一段）
const groupedSettings = computed(() => {
  const groups: Record<string, SystemSettingDTO[]> = {};
  settings.value.forEach(item => {
    const prefix = item.settingKey.split('_')[0] || '其他';
    const groupLabel = groupLabelMap(prefix);
    if (!groups[groupLabel]) groups[groupLabel] = [];
    groups[groupLabel].push(item);
  });
  // 组内按 sortOrder 排序
  Object.values(groups).forEach(list => list.sort((a, b) => a.sortOrder - b.sortOrder));
  return groups;
});

// 分组前缀映射为中文标签
function groupLabelMap(prefix: string): string {
  const map: Record<string, string> = {
    jumdata: 'JumData API',
    lottery: '彩票数据源',
    sms: '短信服务',
    push: '推送服务',
    oss: '对象存储',
    payment: '支付集成',
    integration: '集成配置',
    other: '其他'
  };
  return map[prefix.toLowerCase()] || prefix;
}

// 加载集成相关设置
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchSystemSettings('integration');
    if (!error && data) {
      settings.value = data || [];
    } else {
      settings.value = [];
    }
    // 初始化表单与原始快照
    const nextForm: Record<number, string> = {};
    const nextOriginal: Record<number, string> = {};
    settings.value.forEach(item => {
      nextForm[item.settingId] = item.settingValue ?? '';
      nextOriginal[item.settingId] = item.settingValue ?? '';
    });
    form.value = nextForm;
    original.value = nextOriginal;
  } finally {
    loading.value = false;
  }
}

// 变更项（被修改的设置）
const changedIds = computed<number[]>(() =>
  settings.value.filter(item => form.value[item.settingId] !== original.value[item.settingId]).map(item => item.settingId)
);

// 是否有变更
const hasChanges = computed(() => changedIds.value.length > 0);

// 保存：对每个变更项调用更新接口
async function handleSave() {
  if (!hasChanges.value) {
    window.$message?.info('没有修改的内容');
    return;
  }
  saving.value = true;
  try {
    const tasks = changedIds.value.map(id => {
      const item = settings.value.find(s => s.settingId === id);
      if (!item) return Promise.resolve();
      return fetchUpdateSystemSetting(id, { settingValue: form.value[id] ?? '' });
    });
    const results = await Promise.all(tasks);
    const failed = results.filter(r => r && typeof r === 'object' && 'error' in r && r.error);
    if (failed.length > 0) {
      window.$message?.error(`保存失败：${failed.length} 项`);
    } else {
      window.$message?.success(`保存成功，共更新 ${changedIds.value.length} 项`);
      await loadData();
    }
  } finally {
    saving.value = false;
  }
}

// 重置为原始值
function handleReset() {
  form.value = { ...original.value };
  window.$message?.info('已重置未保存的修改');
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 顶部操作栏 -->
      <NCard :bordered="false" class="card-wrapper">
        <NSpace align="center" justify="space-between">
          <span class="text-16px font-bold">第三方集成配置</span>
          <NSpace :size="8">
            <NButton :disabled="!hasChanges || loading || saving" @click="handleReset">
              <template #icon><SvgIcon icon="mdi:reload" /></template>
              重置
            </NButton>
            <NButton type="primary" :loading="saving" :disabled="loading" @click="handleSave">
              <template #icon><SvgIcon icon="mdi:content-save" /></template>
              保存
              <span v-if="hasChanges" class="ml-4px">({{ changedIds.length }})</span>
            </NButton>
          </NSpace>
        </NSpace>
      </NCard>

      <!-- 各集成配置项 -->
      <NCard title="集成配置" :bordered="false" class="card-wrapper">
        <NSpin :show="loading">
          <div
            v-if="settings.length === 0 && !loading"
            style="padding: 24px; text-align: center; color: #999"
          >
            暂无集成配置项
          </div>
          <template v-for="(list, groupName) in groupedSettings" :key="groupName">
            <div class="mb-16px">
              <div class="mb-8px text-15px font-bold text-primary">{{ groupName }}</div>
              <NDescriptions label-placement="left" bordered :column="1" size="small">
                <NDescriptionsItem
                  v-for="item in list"
                  :key="item.settingId"
                  :label="item.settingName"
                >
                  <div class="flex items-center gap-8px">
                    <!-- 密文类型：密码框 -->
                    <NInput
                      v-if="item.isEncrypted"
                      v-model:value="form[item.settingId]"
                      type="password"
                      show-password-on="click"
                      placeholder="请输入"
                      style="max-width: 420px"
                    />
                    <!-- 文本类型：普通输入框 -->
                    <NInput
                      v-else
                      v-model:value="form[item.settingId]"
                      placeholder="请输入"
                      style="max-width: 420px"
                    />
                    <span v-if="item.description" class="text-12px op-60">{{ item.description }}</span>
                  </div>
                </NDescriptionsItem>
              </NDescriptions>
            </div>
          </template>
        </NSpin>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
