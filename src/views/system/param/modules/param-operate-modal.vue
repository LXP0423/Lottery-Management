<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import { fetchCreateSystemSetting, fetchUpdateSystemSetting } from '@/service/api/business';
import type { SystemSettingDTO } from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'ParamOperateModal'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: SystemSettingDTO | null;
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
    add: '新增参数',
    edit: '编辑参数'
  };
  return titles[props.operateType];
});

type Model = Pick<
  SystemSettingDTO,
  'settingKey' | 'settingName' | 'settingValue' | 'valueType' | 'category' | 'description' | 'isEncrypted' | 'sortOrder'
>;

const model = ref(createDefaultModel());

function createDefaultModel(): Model {
  return {
    settingKey: '',
    settingName: '',
    settingValue: '',
    valueType: 1,
    category: 'general',
    description: '',
    isEncrypted: false,
    sortOrder: 0
  };
}

type RuleKey = Extract<keyof Model, 'settingKey' | 'settingName' | 'settingValue'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  settingKey: defaultRequiredRule,
  settingName: defaultRequiredRule,
  settingValue: defaultRequiredRule
};

// 值类型选项：1=字符串, 2=数字, 3=布尔, 4=JSON
const valueTypeOptions = [
  { label: '字符串', value: 1 },
  { label: '数字', value: 2 },
  { label: '布尔', value: 3 },
  { label: 'JSON', value: 4 }
];

// 分类映射9类
const categoryOptions = [
  { label: '通用设置', value: 'general' },
  { label: '安全与验证', value: 'security' },
  { label: '投注与缩水', value: 'bet' },
  { label: '竞彩抓取', value: 'sport' },
  { label: '竞彩推荐', value: 'sport_recommend' },
  { label: '开奖抓取', value: 'lottery_draw' },
  { label: '签到配置', value: 'sign' },
  { label: '第三方集成', value: 'integration' },
  { label: '充值与支付', value: 'recharge' },
  { label: '会员设置', value: 'member' },
  { label: 'App端配置', value: 'app_config' }
];

// 特定参数的预设选项（settingKey → 下拉选项列表）
const valueSelectMap: Record<string, { label: string; value: string }[]> = {
  sign_reward_effective_mode: [
    { label: '立即生效', value: 'immediate' },
    { label: '下月生效', value: 'next_month' }
  ],
  history_draw_source: [
    { label: '免费源', value: 'free' },
    { label: '收费源', value: 'paid' }
  ]
};

// 判断当前编辑的参数是否有预设选项
const currentValueOptions = computed(() => {
  if (props.operateType === 'edit' && props.rowData) {
    return valueSelectMap[props.rowData.settingKey] || null;
  }
  return null;
});

// 判断当前编辑的参数是否为布尔类型
const isBoolValue = computed(() => {
  if (props.operateType === 'edit' && props.rowData) {
    return props.rowData.valueType === 3;
  }
  return false;
});

// 布尔值绑定（model.settingValue 存的是字符串 'true'/'false'，NSwitch 需要 boolean）
const boolValue = computed({
  get: () => model.value.settingValue === 'true',
  set: (val: boolean) => {
    model.value.settingValue = val ? 'true' : 'false';
  }
});

const submitting = ref(false);

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    const rowData = jsonClone(props.rowData);
    model.value = {
      settingKey: rowData.settingKey,
      settingName: rowData.settingName,
      settingValue: rowData.settingValue,
      valueType: rowData.valueType,
      category: rowData.category,
      description: rowData.description ?? '',
      isEncrypted: rowData.isEncrypted,
      sortOrder: rowData.sortOrder
    };
  }
}

function closeModal() {
  visible.value = false;
}

async function handleSubmit() {
  await validate();
  submitting.value = true;
  try {
    const payload = {
      settingKey: model.value.settingKey,
      settingName: model.value.settingName,
      settingValue: model.value.settingValue,
      valueType: model.value.valueType,
      category: model.value.category,
      description: model.value.description,
      isEncrypted: model.value.isEncrypted,
      sortOrder: model.value.sortOrder
    };
    if (props.operateType === 'edit' && props.rowData) {
      const { error } = await fetchUpdateSystemSetting(props.rowData.settingId, payload);
      if (!error) {
        window.$message?.success('参数更新成功');
      }
    } else {
      const { error } = await fetchCreateSystemSetting(payload);
      if (!error) {
        window.$message?.success('参数创建成功');
      }
    }
    closeModal();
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
  <NModal v-model:show="visible" preset="card" :title="title" class="w-600px" :bordered="false">
    <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="80">
      <NFormItem label="参数键名" path="settingKey">
        <NInput v-model:value="model.settingKey" placeholder="请输入参数键名（唯一标识）" :disabled="props.operateType === 'edit'" />
      </NFormItem>
      <NFormItem label="参数名称" path="settingName">
        <NInput v-model:value="model.settingName" placeholder="请输入参数名称" />
      </NFormItem>
      <NFormItem label="参数值" path="settingValue">
        <NSelect v-if="currentValueOptions" v-model:value="model.settingValue" :options="currentValueOptions" placeholder="请选择参数值" />
        <NSwitch v-else-if="isBoolValue" v-model:value="boolValue">
          <template #checked>是</template>
          <template #unchecked>否</template>
        </NSwitch>
        <NInput v-else v-model:value="model.settingValue" :type="model.valueType === 4 ? 'textarea' : 'text'" :placeholder="model.valueType === 2 ? '请输入数字' : model.valueType === 4 ? '请输入JSON' : '请输入参数值'" :rows="model.valueType === 4 ? 4 : undefined" />
      </NFormItem>
      <NFormItem label="值类型" path="valueType">
        <NSelect v-model:value="model.valueType" :options="valueTypeOptions" placeholder="请选择值类型" />
      </NFormItem>
      <NFormItem label="分类" path="category">
        <NSelect v-model:value="model.category" :options="categoryOptions" placeholder="请选择分类" />
      </NFormItem>
      <NFormItem label="描述" path="description">
        <NInput v-model:value="model.description" placeholder="请输入参数描述" />
      </NFormItem>
      <NFormItem label="是否加密" path="isEncrypted">
        <NSwitch v-model:value="model.isEncrypted">
          <template #checked>加密</template>
          <template #unchecked>明文</template>
        </NSwitch>
      </NFormItem>
      <NFormItem label="排序" path="sortOrder">
        <NInputNumber v-model:value="model.sortOrder" :min="0" placeholder="排序值" style="width: 100%" />
      </NFormItem>
    </NForm>
    <template #footer>
      <NSpace justify="end">
        <NButton @click="closeModal">取消</NButton>
        <NButton type="primary" :loading="submitting" @click="handleSubmit">确认</NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped></style>
