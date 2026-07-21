<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'OrderSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type OrderSearchParams = {
  page: number;
  pageSize: number;
  userId?: number | null;
  userName?: string;
  payStatus?: number | null;
  startDate?: string;
  endDate?: string;
  dateRange: [number, number] | null;
};

const model = defineModel<OrderSearchParams>('model', { required: true });

// 支付状态下拉（0=待支付, 1=已支付, 2=已取消）
const payStatusOptions = [
  { label: '待支付', value: 0 },
  { label: '已支付', value: 1 },
  { label: '已取消', value: 2 }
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
      <NCollapseItem title="搜索" name="order-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="用户ID" path="userId" class="pr-24px">
              <NInputNumber
                v-model:value="model.userId"
                placeholder="请输入用户ID"
                clearable
                :show-button="false"
                style="width: 100%"
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="支付状态" path="payStatus" class="pr-24px">
              <NSelect v-model:value="model.payStatus" :options="payStatusOptions" placeholder="请选择支付状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:12" label="日期范围" path="dateRange" class="pr-24px">
              <NDatePicker v-model:value="model.dateRange" type="daterange" clearable class="w-full" />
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
