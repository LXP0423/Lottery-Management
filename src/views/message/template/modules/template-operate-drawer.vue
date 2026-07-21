<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import {
  fetchCreateMessageTemplate,
  fetchUpdateMessageTemplate,
  type MessageTemplateDTO
} from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'TemplateOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: MessageTemplateDTO | null;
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
    add: '新增模板',
    edit: '编辑模板'
  };
  return titles[props.operateType];
});

// 消息类型下拉选项
const templateTypeOptions = [
  { label: '系统', value: 1 },
  { label: '业务', value: 2 },
  { label: '通知', value: 3 }
];

type Model = {
  templateGuid: string;
  templateCode: string;
  templateName: string;
  templateType: number | null;
  category: string;
  title: string;
  content: string;
  isActive: boolean;
  description: string;
};

const model = ref(createDefaultModel());

function createDefaultModel(): Model {
  return {
    templateGuid: '',
    templateCode: '',
    templateName: '',
    templateType: null,
    category: '',
    title: '',
    content: '',
    isActive: true,
    description: ''
  };
}

type RuleKey = Extract<keyof Model, 'templateCode' | 'templateName' | 'templateType'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  templateCode: defaultRequiredRule,
  templateName: defaultRequiredRule,
  templateType: defaultRequiredRule
};

const submitLoading = ref(false);

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    const row = jsonClone(props.rowData);
    Object.assign(model.value, {
      templateGuid: row.templateGuid || '',
      templateCode: row.templateCode || '',
      templateName: row.templateName || '',
      templateType: row.templateType ?? null,
      category: row.category || '',
      title: row.title || '',
      content: row.content || '',
      isActive: row.isActive,
      description: row.description || ''
    });
  }
}

function closeDrawer() {
  visible.value = false;
}

async function handleSubmit() {
  await validate();

  submitLoading.value = true;
  try {
    const body = {
      templateCode: model.value.templateCode,
      templateName: model.value.templateName,
      templateType: model.value.templateType as number,
      category: model.value.category,
      title: model.value.title,
      content: model.value.content,
      isActive: model.value.isActive,
      description: model.value.description || undefined
    };

    if (props.operateType === 'add') {
      const { error } = await fetchCreateMessageTemplate(body);
      if (!error) {
        window.$message?.success('模板创建成功');
        closeDrawer();
        emit('submitted');
      }
    } else if (props.operateType === 'edit' && props.rowData) {
      const { error } = await fetchUpdateMessageTemplate(model.value.templateGuid, body);
      if (!error) {
        window.$message?.success('模板更新成功');
        closeDrawer();
        emit('submitted');
      }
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
  <NDrawer v-model:show="visible" display-directive="show" :width="520">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="90">
        <NFormItem label="模板编码" path="templateCode">
          <NInput v-model:value="model.templateCode" placeholder="请输入模板编码" :disabled="operateType === 'edit'" />
        </NFormItem>
        <NFormItem label="模板名称" path="templateName">
          <NInput v-model:value="model.templateName" placeholder="请输入模板名称" />
        </NFormItem>
        <NFormItem label="消息类型" path="templateType">
          <NSelect v-model:value="model.templateType" :options="templateTypeOptions" placeholder="请选择消息类型" />
        </NFormItem>
        <NFormItem label="分类" path="category">
          <NInput v-model:value="model.category" placeholder="请输入分类" />
        </NFormItem>
        <NFormItem label="标题" path="title">
          <NInput v-model:value="model.title" placeholder="请输入模板标题" />
        </NFormItem>
        <NFormItem label="模板内容" path="content">
          <NInput v-model:value="model.content" type="textarea" placeholder="请输入模板内容" :rows="6" />
        </NFormItem>
        <NFormItem label="模板描述" path="description">
          <NInput v-model:value="model.description" type="textarea" placeholder="可选，模板描述" :rows="2" />
        </NFormItem>
        <NFormItem label="是否激活" path="isActive">
          <NSwitch v-model:value="model.isActive" />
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
