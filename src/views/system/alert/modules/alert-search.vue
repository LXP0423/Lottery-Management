<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'AlertSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type AlertSearchParams = {
  page: number;
  pageSize: number;
  alertLevel?: number | null;
  alertType?: string;
  isResolved?: number | null;
  dateRange: [number, number] | null;
};

const model = defineModel<AlertSearchParams>('model', { required: true });

// 告警级别
const alertLevelOptions = [
  { label: '一般', value: 1 },
  { label: '重要', value: 2 },
  { label: '紧急', value: 3 },
  { label: '严重', value: 4 }
];

// 处理状态
const resolvedOptions = [
  { label: '未处理', value: 0 },
  { label: '已处理', value: 1 }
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
      <NCollapseItem title="搜索" name="alert-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="告警级别" path="alertLevel" class="pr-24px">
              <NSelect v-model:value="model.alertLevel" :options="alertLevelOptions" placeholder="请选择级别" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="处理状态" path="isResolved" class="pr-24px">
              <NSelect v-model:value="model.isResolved" :options="resolvedOptions" placeholder="请选择状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="日期范围" path="dateRange" class="pr-24px">
              <NDatePicker v-model:value="model.dateRange" type="daterange" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" class="pr-24px">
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
