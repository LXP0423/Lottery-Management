<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import { fetchCreateMemberPlan, fetchUpdateMemberPlan } from '@/service/api/business';
import type { MemberPlanDTO, MemberPlanFormData } from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'PlanOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: MemberPlanDTO | null;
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
    add: '新增套餐',
    edit: '编辑套餐'
  };
  return titles[props.operateType];
});

// 会员类型（1=数字彩, 2=竞彩）
const memberTypeOptions = [
  { label: '数字彩', value: 1 },
  { label: '竞彩', value: 2 }
];

// 套餐类型（1=月卡, 2=周卡, 3=季卡, 4=年卡）
const planTypeOptions = [
  { label: '月卡', value: 1 },
  { label: '周卡', value: 2 },
  { label: '季卡', value: 3 },
  { label: '年卡', value: 4 }
];

const model = ref(createDefaultModel());

function createDefaultModel(): MemberPlanFormData {
  return {
    planName: '',
    planType: 1,
    memberType: 1,
    durationDays: 30,
    price: 0,
    discountRate: 1,
    benefits: null,
    planDescription: null,
    isActive: true
  };
}

type RuleKey = Extract<keyof MemberPlanFormData, 'planName' | 'planType' | 'memberType' | 'durationDays' | 'price'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  planName: defaultRequiredRule,
  planType: defaultRequiredRule,
  memberType: defaultRequiredRule,
  durationDays: defaultRequiredRule,
  price: defaultRequiredRule
};

/** 当前编辑的套餐ID */
const editPlanId = computed(() => props.rowData?.planId);

const isEdit = computed(() => props.operateType === 'edit');

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    Object.assign(model.value, jsonClone(props.rowData));
  }
}

function closeDrawer() {
  visible.value = false;
}

async function handleSubmit() {
  await validate();
  if (isEdit.value && editPlanId.value !== undefined) {
    const { error } = await fetchUpdateMemberPlan(editPlanId.value, model.value);
    if (!error) {
      window.$message?.success('套餐更新成功');
      closeDrawer();
      emit('submitted');
    }
  } else {
    const { error } = await fetchCreateMemberPlan(model.value);
    if (!error) {
      window.$message?.success('套餐创建成功');
      closeDrawer();
      emit('submitted');
    }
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
  <NDrawer v-model:show="visible" display-directive="show" :width="400">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="80">
        <NFormItem label="套餐名称" path="planName">
          <NInput v-model:value="model.planName" placeholder="请输入套餐名称" />
        </NFormItem>
        <NFormItem label="会员类型" path="memberType">
          <NSelect v-model:value="model.memberType" :options="memberTypeOptions" placeholder="请选择会员类型" />
        </NFormItem>
        <NFormItem label="套餐类型" path="planType">
          <NSelect v-model:value="model.planType" :options="planTypeOptions" placeholder="请选择套餐类型" />
        </NFormItem>
        <NFormItem label="时长(天)" path="durationDays">
          <NInputNumber v-model:value="model.durationDays" placeholder="请输入时长天数" :min="1" style="width: 100%" />
        </NFormItem>
        <NFormItem label="价格" path="price">
          <NInputNumber v-model:value="model.price" placeholder="请输入价格" :min="0" :precision="2" style="width: 100%" />
        </NFormItem>
        <NFormItem label="折扣率" path="discountRate">
          <NInputNumber v-model:value="model.discountRate" placeholder="1=无折扣, 0.8=8折" :min="0" :max="1" :step="0.1" :precision="2" style="width: 100%" />
        </NFormItem>
        <NFormItem label="权益说明" path="benefits">
          <NInput v-model:value="model.benefits" type="textarea" placeholder="请输入权益说明" :rows="2" />
        </NFormItem>
        <NFormItem label="描述" path="planDescription">
          <NInput v-model:value="model.planDescription" type="textarea" placeholder="请输入套餐描述" :rows="3" />
        </NFormItem>
        <NFormItem label="是否激活" path="isActive">
          <NSwitch v-model:value="model.isActive" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">取消</NButton>
          <NButton type="primary" @click="handleSubmit">确认</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
