<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import { fetchSystemSettings, fetchUpdateSystemSetting } from '@/service/api/business';
import type { PaymentConfigRow } from '@/service/api/business';
import type { SystemSettingDTO } from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'PaymentOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: PaymentConfigRow | null;
}

const props = defineProps<Props>();

interface Emits {
  (e: 'submitted'): void;
}

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const { formRef, validate, restoreValidation } = useNaiveForm();
const { defaultRequiredRule } = useFormRules();

const title = computed(() => {
  const titles: Record<NaiveUI.TableOperateType, string> = {
    add: '新增支付配置',
    edit: '编辑支付配置'
  };
  return titles[props.operateType];
});

type Model = Pick<PaymentConfigRow, 'merchantId' | 'secret' | 'callbackUrl' | 'enabled'>;

const model = ref<Model>(createDefaultModel());

function createDefaultModel(): Model {
  return {
    merchantId: '',
    secret: '',
    callbackUrl: '',
    enabled: true
  };
}

type RuleKey = Extract<keyof Model, 'merchantId' | 'callbackUrl'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  merchantId: defaultRequiredRule,
  callbackUrl: defaultRequiredRule
};

const submitting = ref(false);

// 各字段在 settingKey 中的子串匹配（用于回写时定位原始设置项）
const fieldKeyMatchers: Record<'merchantId' | 'secret' | 'callbackUrl', string[]> = {
  merchantId: ['mch_id', 'merchant_id', 'merchantid', 'app_id', 'appid'],
  secret: ['secret', 'key', 'mch_key', 'private_key', 'privatekey'],
  callbackUrl: ['callback', 'notify', 'notify_url', 'callback_url']
};

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    const rowData = jsonClone(props.rowData);
    model.value = {
      merchantId: rowData.merchantId === '-' ? '' : rowData.merchantId,
      secret: rowData.secret === '-' ? '' : rowData.secret,
      callbackUrl: rowData.callbackUrl === '-' ? '' : rowData.callbackUrl,
      enabled: rowData.enabled
    };
  }
}

function closeDrawer() {
  visible.value = false;
}

/** 根据匹配子串在设置列表中定位对应的设置项 */
function findSetting(settings: SystemSettingDTO[], matchers: string[]): SystemSettingDTO | undefined {
  for (const m of matchers) {
    const found = settings.find(s => s.settingKey.toLowerCase().includes(m));
    if (found) return found;
  }
  return undefined;
}

/** 提交：重新拉取该分组的原始设置，逐项回写 */
async function handleSubmit() {
  await validate();
  if (props.operateType !== 'edit' || !props.rowData) {
    closeDrawer();
    return;
  }

  submitting.value = true;
  try {
    const { data: respData, error } = await fetchSystemSettings('recharge');
    if (error || !respData) {
      window.$message?.error('获取支付配置失败');
      return;
    }

    // 筛出当前分组（同前缀）的设置项
    const prefix = props.rowData.rowId;
    const groupSettings = respData.filter(s => s.settingKey.split('_')[0] === prefix);

    const updates: Promise<unknown>[] = [];

    // 回写各文本字段
    (['merchantId', 'secret', 'callbackUrl'] as const).forEach(field => {
      const setting = findSetting(groupSettings, fieldKeyMatchers[field]);
      if (setting) {
        updates.push(
          fetchUpdateSystemSetting(setting.settingId, {
            settingValue: model.value[field]
          })
        );
      }
    });

    // 回写是否启用开关（查找 *_enabled / *enable 项）
    const enabledSetting = groupSettings.find(
      s => s.settingKey.toLowerCase().includes('enabled') || s.settingKey.toLowerCase().includes('enable')
    );
    if (enabledSetting) {
      updates.push(
        fetchUpdateSystemSetting(enabledSetting.settingId, {
          settingValue: model.value.enabled ? 'true' : 'false'
        })
      );
    }

    if (updates.length === 0) {
      window.$message?.warning('未找到可更新的配置项');
      return;
    }

    const results = await Promise.all(updates);
    const failed = results.filter(r => r && typeof r === 'object' && 'error' in r && r.error);
    if (failed.length > 0) {
      window.$message?.error(`保存失败：${failed.length} 项`);
    } else {
      window.$message?.success(`支付配置更新成功，共更新 ${updates.length} 项`);
    }
    closeDrawer();
    emit('submitted');
  } finally {
    submitting.value = false;
  }
}

watch(visible, () => {
  if (visible.value) {
    handleInitModel();
    restoreValidation();
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" display-directive="show" :width="420">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="90">
        <NFormItem label="商户号" path="merchantId">
          <NInput v-model:value="model.merchantId" placeholder="请输入商户号" />
        </NFormItem>
        <NFormItem label="密钥" path="secret">
          <NInput
            v-model:value="model.secret"
            type="password"
            show-password-on="click"
            placeholder="请输入密钥"
          />
        </NFormItem>
        <NFormItem label="回调地址" path="callbackUrl">
          <NInput v-model:value="model.callbackUrl" placeholder="请输入回调地址" />
        </NFormItem>
        <NFormItem label="是否启用" path="enabled">
          <NSwitch v-model:value="model.enabled">
            <template #checked>启用</template>
            <template #unchecked>禁用</template>
          </NSwitch>
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">取消</NButton>
          <NButton type="primary" :loading="submitting" @click="handleSubmit">确认</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
