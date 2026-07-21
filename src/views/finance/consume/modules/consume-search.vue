<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'ConsumeSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type ConsumeSearchParams = {
  page: number;
  pageSize: number;
  userName?: string;
  consumeType?: number | null;
  dateRange: [number, number] | null;
};

const model = defineModel<ConsumeSearchParams>('model', { required: true });

// 消费类型（按业务类型：2=缩水, 3=会员, 4=跟单, 5=提现, 6=佣金）
const consumeTypeOptions = [
  { label: '缩水', value: 2 },
  { label: '会员', value: 3 },
  { label: '跟单', value: 4 },
  { label: '提现', value: 5 },
  { label: '佣金', value: 6 }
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
      <NCollapseItem title="搜索" name="consume-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="用户名" path="userName" class="pr-24px">
              <NInput v-model:value="model.userName" placeholder="请输入用户名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="消费类型" path="consumeType" class="pr-24px">
              <NSelect v-model:value="model.consumeType" :options="consumeTypeOptions" placeholder="请选择消费类型" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:12" label="日期范围" path="dateRange" class="pr-24px">
              <NDatePicker v-model:value="model.dateRange" type="daterange" clearable class="w-full" />
            </NFormItemGi>
            <NFormItemGi span="24 m:24" class="pr-24px">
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
