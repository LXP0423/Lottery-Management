<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'TemplateSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 与父页面 searchParams 结构一致（字段允许 null） */
type TemplateSearchParams = {
  page: number;
  pageSize: number;
  templateName: string | null;
  templateType: number | null;
  category: string | null;
  isActive: number | null;
};

const model = defineModel<TemplateSearchParams>('model', { required: true });

// 消息类型下拉选项
const templateTypeOptions = [
  { label: '系统', value: 1 },
  { label: '业务', value: 2 },
  { label: '通知', value: 3 }
];

// 是否激活下拉选项
const isActiveOptions = [
  { label: '激活', value: 1 },
  { label: '停用', value: 0 }
];

const defaultModel = jsonClone(toRaw(model.value));

function resetModel() {
  Object.assign(model.value, defaultModel);
}

async function reset() {
  await restoreValidation();
  resetModel();
}

async function search() {
  await validate();
  emit('search');
}
</script>

<template>
  <NCard :bordered="false" size="small" class="card-wrapper">
    <NCollapse>
      <NCollapseItem title="搜索" name="template-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="模板名称" path="templateName" class="pr-24px">
              <NInput v-model:value="model.templateName" placeholder="请输入模板名称" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="消息类型" path="templateType" class="pr-24px">
              <NSelect v-model:value="model.templateType" :options="templateTypeOptions" placeholder="全部类型" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="分类" path="category" class="pr-24px">
              <NInput v-model:value="model.category" placeholder="请输入分类" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="是否激活" path="isActive" class="pr-24px">
              <NSelect v-model:value="model.isActive" :options="isActiveOptions" placeholder="全部" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 m:12" class="pr-24px">
              <NSpace class="w-full" justify="end">
                <NButton @click="reset">
                  <template #icon>
                    <icon-ic-round-refresh class="text-icon" />
                  </template>
                  重置
                </NButton>
                <NButton type="primary" ghost @click="search">
                  <template #icon>
                    <icon-ic-round-search class="text-icon" />
                  </template>
                  搜索
                </NButton>
              </NSpace>
            </NFormItemGi>
          </NGrid>
        </NForm>
      </NCollapseItem>
    </NCollapse>
  </NCard>
</template>

<style scoped></style>
