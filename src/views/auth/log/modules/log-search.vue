<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'LogSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type LogSearchParams = {
  page: number;
  pageSize: number;
  module?: string;
  operatorName?: string;
  isSuccess?: number | null;
  dateRange: [number, number] | null;
};

const model = defineModel<LogSearchParams>('model', { required: true });

// 操作结果
const successOptions = [
  { label: '成功', value: 1 },
  { label: '失败', value: 0 }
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
      <NCollapseItem title="搜索" name="log-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="模块" path="module" class="pr-24px">
              <NInput v-model:value="model.module" placeholder="请输入模块名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="用户名" path="operatorName" class="pr-24px">
              <NInput v-model:value="model.operatorName" placeholder="请输入用户名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="操作结果" path="isSuccess" class="pr-24px">
              <NSelect v-model:value="model.isSuccess" :options="successOptions" placeholder="请选择结果" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="日期范围" path="dateRange" class="pr-24px">
              <NDatePicker v-model:value="model.dateRange" type="daterange" clearable />
            </NFormItemGi>
            <NFormItemGi span="24" class="pr-24px">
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
