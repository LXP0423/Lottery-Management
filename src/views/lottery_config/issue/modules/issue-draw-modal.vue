<script setup lang="ts">
import { ref, watch } from 'vue';
import { fetchAdminIssueDraw, type AdminIssueDTO, type AdminIssueDrawBody } from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'IssueDrawModal'
});

interface Props {
  /** 当前期号数据 */
  rowData?: AdminIssueDTO | null;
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

type Model = Pick<AdminIssueDrawBody, 'drawNumber' | 'drawRemark'>;

const model = ref<Model>(createDefaultModel());

function createDefaultModel(): Model {
  return {
    drawNumber: '',
    drawRemark: ''
  };
}

const rules: Record<'drawNumber', App.Global.FormRule> = {
  drawNumber: defaultRequiredRule
};

const submitLoading = ref(false);

function closeModal() {
  visible.value = false;
}

async function handleSubmit() {
  await validate();
  if (!props.rowData) return;

  submitLoading.value = true;
  try {
    const { error } = await fetchAdminIssueDraw(props.rowData.issueId, {
      drawNumber: model.value.drawNumber,
      drawRemark: model.value.drawRemark || undefined
    });
    if (!error) {
      window.$message?.success('手动开奖成功');
      closeModal();
      emit('submitted');
    }
  } finally {
    submitLoading.value = false;
  }
}

watch(visible, () => {
  if (visible.value) {
    model.value = createDefaultModel();
    if (props.rowData) {
      model.value.drawNumber = props.rowData.drawNumber || '';
      model.value.drawRemark = props.rowData.drawRemark || '';
    }
    restoreValidation();
  }
});
</script>

<template>
  <NModal
    v-model:show="visible"
    preset="card"
    class="w-480px"
    :bordered="false"
    :title="`手动开奖 - 期号 ${props.rowData?.issueNo ?? ''}`"
  >
    <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="100">
      <NFormItem label="开奖号码" path="drawNumber">
        <NInput v-model:value="model.drawNumber" placeholder="如 01,05,12,18,25,30+07" />
      </NFormItem>
      <NFormItem label="备注" path="drawRemark">
        <NInput v-model:value="model.drawRemark" type="textarea" placeholder="可选备注" :rows="3" />
      </NFormItem>
    </NForm>
    <template #footer>
      <NSpace justify="end">
        <NButton @click="closeModal">取消</NButton>
        <NButton type="primary" :loading="submitLoading" @click="handleSubmit">确认开奖</NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped></style>
