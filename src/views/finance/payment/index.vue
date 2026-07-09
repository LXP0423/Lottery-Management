<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { h } from 'vue';
import { NTag } from 'naive-ui';
import {
  fetchSystemSettings,
  fetchUpdateSystemSetting,
  type SystemSettingDTO
} from '@/service/api/business';

defineOptions({
  name: 'FinancePayment'
});

// 加载状态
const loading = ref(false);
// 保存状态
const saving = ref(false);
// 支付相关系统设置列表
const settings = ref<SystemSettingDTO[]>([]);
// 编辑表单：settingId -> 当前编辑值
const form = ref<Record<number, string | boolean>>({});
// 原始值快照，用于判断哪些项被修改
const original = ref<Record<number, string | boolean>>({});

// 值类型枚举（与后端约定）
enum ValueType {
  Text = 1, // 文本/字符串
  Number = 2, // 数值
  Boolean = 3, // 布尔（开关）
  Secret = 4 // 密文（密码/密钥）
}

// 判断是否为布尔类型
function isBooleanType(item: SystemSettingDTO): boolean {
  return item.valueType === ValueType.Boolean;
}

// 判断是否为密文类型
function isSecretType(item: SystemSettingDTO): boolean {
  return item.valueType === ValueType.Secret;
}

// 按子分类分组：以 settingKey 中下划线分隔的第一段作为分组依据
// 例如 wechat_mch_id、wechat_app_id 归入 "微信支付" 组
const groupedSettings = computed(() => {
  const groups: Record<string, SystemSettingDTO[]> = {};
  settings.value.forEach(item => {
    const prefix = item.settingKey.split('_')[0] || '其他';
    const groupLabel = subCategoryLabel(prefix);
    if (!groups[groupLabel]) groups[groupLabel] = [];
    groups[groupLabel].push(item);
  });
  // 排序
  Object.values(groups).forEach(list => list.sort((a, b) => a.sortOrder - b.sortOrder));
  return groups;
});

// 子分类映射为中文标签
function subCategoryLabel(prefix: string): string {
  const map: Record<string, string> = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank: '银行卡',
    recharge: '充值比例',
    payment: '通用支付',
    system: '系统'
  };
  return map[prefix] || prefix;
}

// 加载支付相关设置
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchSystemSettings('recharge');
    if (!error && data) {
      settings.value = data || [];
    } else {
      settings.value = [];
    }
    // 初始化表单与原始快照
    const nextForm: Record<number, string | boolean> = {};
    const nextOriginal: Record<number, string | boolean> = {};
    settings.value.forEach(item => {
      if (isBooleanType(item)) {
        const boolVal = item.settingValue === 'true' || item.settingValue === '1';
        nextForm[item.settingId] = boolVal;
        nextOriginal[item.settingId] = boolVal;
      } else {
        nextForm[item.settingId] = item.settingValue;
        nextOriginal[item.settingId] = item.settingValue;
      }
    });
    form.value = nextForm;
    original.value = nextOriginal;
  } finally {
    loading.value = false;
  }
}

// 变更项（被修改的设置）
const changedIds = computed<number[]>(() => {
  return settings.value
    .filter(item => {
      const cur = form.value[item.settingId];
      const old = original.value[item.settingId];
      // 布尔类型统一转字符串比较
      if (typeof cur === 'boolean' && typeof old === 'boolean') {
        return String(cur) !== String(old);
      }
      return cur !== old;
    })
    .map(item => item.settingId);
});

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
    // 并发更新所有变更项
    const tasks = changedIds.value.map(id => {
      const item = settings.value.find(s => s.settingId === id);
      if (!item) return Promise.resolve();
      const cur = form.value[id];
      const valueStr =
        typeof cur === 'boolean' ? (cur ? 'true' : 'false') : String(cur ?? '');
      return fetchUpdateSystemSetting(id, { settingValue: valueStr });
    });
    const results = await Promise.all(tasks);
    // 检查是否有错误 (request返回 { data, error } 或 null)
    const failed = results.filter(r => r && typeof r === 'object' && 'error' in r && r.error);
    if (failed.length > 0) {
      window.$message?.error(`保存失败：${failed.length} 项`);
    } else {
      window.$message?.success(`保存成功，共更新 ${changedIds.value.length} 项`);
      // 重新加载以同步最新值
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

// 渲染布尔项的状态标签
function renderBoolTag(val: boolean) {
  return h(
    NTag,
    { type: val ? 'success' : 'default', size: 'small', bordered: false },
    { default: () => (val ? '已启用' : '已禁用') }
  );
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
          <span class="text-16px font-bold">支付配置</span>
          <NSpace :size="8">
            <NButton @click="handleReset" :disabled="!hasChanges || loading || saving">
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

      <!-- 各支付配置项 -->
      <NCard title="支付配置" :bordered="false" class="card-wrapper">
        <NSpin :show="loading">
          <div v-if="settings.length === 0 && !loading" style="padding: 24px; text-align: center; color: #999;">
            暂无支付配置项
          </div>
          <template v-for="(list, groupName) in groupedSettings" :key="groupName">
            <div class="mb-16px">
              <div class="mb-8px text-15px font-bold text-primary">{{ groupName }}</div>
              <NForm label-placement="left" :label-width="160" require-mark-placement="left">
                <NFormItem
                  v-for="item in list"
                  :key="item.settingId"
                  :label="item.settingName"
                >
                  <!-- 布尔类型：开关 -->
                  <NSwitch
                    v-if="isBooleanType(item)"
                    v-model:value="form[item.settingId] as boolean"
                  >
                    <template #checked>启用</template>
                    <template #unchecked>禁用</template>
                  </NSwitch>
                  <!-- 密文类型：密码框 -->
                  <NInput
                    v-else-if="isSecretType(item)"
                    v-model:value="form[item.settingId] as string"
                    type="password"
                    show-password-on="click"
                    placeholder="请输入"
                    style="max-width: 480px;"
                  />
                  <!-- 文本类型：普通输入框 -->
                  <NInput
                    v-else
                    v-model:value="form[item.settingId] as string"
                    placeholder="请输入"
                    style="max-width: 480px;"
                  />
                  <!-- 描述与变更标记 -->
                  <div class="ml-12px flex items-center gap-8px">
                    <component
                      :is="renderBoolTag(isBooleanType(item) ? (form[item.settingId] as boolean) : false)"
                      v-if="isBooleanType(item)"
                    />
                    <span v-if="item.description" class="text-12px op-60">{{ item.description }}</span>
                  </div>
                </NFormItem>
              </NForm>
            </div>
          </template>
        </NSpin>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
