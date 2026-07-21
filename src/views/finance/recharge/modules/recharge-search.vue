<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'RechargeSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type RechargeSearchParams = {
  page: number;
  pageSize: number;
  userName?: string;
  payMethod?: number | null;
  tradeStatus?: number | null;
  dateRange: [number, number] | null;
};

const model = defineModel<RechargeSearchParams>('model', { required: true });

// 充值方式（按业务类型：1=在线充值, 3=后台补单, 5=佣金转入）
const payMethodOptions = [
  { label: '在线充值', value: 1 },
  { label: '后台补单', value: 3 },
  { label: '佣金转入', value: 5 }
];

// 支付状态（1=成功, 2=失败）
const tradeStatusOptions = [
  { label: '成功', value: 1 },
  { label: '失败', value: 2 }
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
      <NCollapseItem title="搜索" name="recharge-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="用户名" path="userName" class="pr-24px">
              <NInput v-model:value="model.userName" placeholder="请输入用户名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="充值方式" path="payMethod" class="pr-24px">
              <NSelect v-model:value="model.payMethod" :options="payMethodOptions" placeholder="请选择充值方式" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="支付状态" path="tradeStatus" class="pr-24px">
              <NSelect v-model:value="model.tradeStatus" :options="tradeStatusOptions" placeholder="请选择支付状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="日期范围" path="dateRange" class="pr-24px">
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
