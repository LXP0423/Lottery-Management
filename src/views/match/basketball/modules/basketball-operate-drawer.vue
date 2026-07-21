<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import { fetchAdminBasketballUpdate } from '@/service/api/business';
import type { AdminMatchDTO, AdminMatchUpdateBody } from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'BasketballOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: AdminMatchDTO | null;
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
    add: '新增赛事',
    edit: '编辑赛事'
  };
  return titles[props.operateType];
});

// 销售状态下拉选项
const sellStatusOptions = [
  { label: '在售', value: '1' },
  { label: '停售', value: '0' }
];

// 赛事状态下拉选项
const matchStatusOptions = [
  { label: '未开赛', value: '0' },
  { label: '销售中', value: '1' },
  { label: '已开赛', value: '2' },
  { label: '已结束', value: '3' }
];

type Model = Pick<AdminMatchUpdateBody, 'sellStatus' | 'matchStatus' | 'matchTime' | 'matchDate' | 'fullScore' | 'halfScore' | 'goalLine' | 'remark'>;

const model = ref(createDefaultModel());

function createDefaultModel(): Model {
  return {
    sellStatus: '0',
    matchStatus: '0',
    matchTime: '',
    matchDate: '',
    fullScore: '',
    halfScore: '',
    goalLine: '',
    remark: ''
  };
}

type RuleKey = Extract<keyof Model, 'sellStatus' | 'matchStatus'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  sellStatus: defaultRequiredRule,
  matchStatus: defaultRequiredRule
};

const submitLoading = ref(false);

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
  if (props.operateType !== 'edit' || !props.rowData) return;

  submitLoading.value = true;
  try {
    const body: AdminMatchUpdateBody = {
      sellStatus: model.value.sellStatus || undefined,
      matchStatus: model.value.matchStatus || undefined,
      matchTime: model.value.matchTime || undefined,
      matchDate: model.value.matchDate || undefined,
      fullScore: model.value.fullScore || undefined,
      halfScore: model.value.halfScore || undefined,
      goalLine: model.value.goalLine || undefined,
      remark: model.value.remark || undefined
    };
    const { error } = await fetchAdminBasketballUpdate(props.rowData.matchId, body);
    if (!error) {
      window.$message?.success('赛事更新成功');
      closeDrawer();
      emit('submitted');
    }
  } finally {
    submitLoading.value = false;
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
        <NFormItem label="销售状态" path="sellStatus">
          <NSelect v-model:value="model.sellStatus" :options="sellStatusOptions" placeholder="请选择销售状态" />
        </NFormItem>
        <NFormItem label="赛事状态" path="matchStatus">
          <NSelect v-model:value="model.matchStatus" :options="matchStatusOptions" placeholder="请选择赛事状态" />
        </NFormItem>
        <NFormItem label="比赛日期" path="matchDate">
          <NInput v-model:value="model.matchDate" placeholder="如 2026-07-10" />
        </NFormItem>
        <NFormItem label="比赛时间" path="matchTime">
          <NInput v-model:value="model.matchTime" placeholder="如 20:00:00" />
        </NFormItem>
        <NFormItem label="全场比分" path="fullScore">
          <NInput v-model:value="model.fullScore" placeholder="如 102:98" />
        </NFormItem>
        <NFormItem label="半场比分" path="halfScore">
          <NInput v-model:value="model.halfScore" placeholder="如 50:48" />
        </NFormItem>
        <NFormItem label="让分" path="goalLine">
          <NInput v-model:value="model.goalLine" placeholder="如 +5.5" />
        </NFormItem>
        <NFormItem label="备注" path="remark">
          <NInput v-model:value="model.remark" type="textarea" placeholder="可选备注" :rows="3" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">取消</NButton>
          <NButton type="primary" :loading="submitLoading" @click="handleSubmit">确认</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
