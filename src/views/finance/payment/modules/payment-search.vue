<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'PaymentSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type PaymentSearchParams = {
  payMethod?: string | null;
  enabled?: number | null;
};

const model = defineModel<PaymentSearchParams>('model', { required: true });

// 支付方式选项（按 settingKey 前缀分组）
const payMethodOptions = [
  { label: '微信支付', value: 'wechat' },
  { label: '支付宝', value: 'alipay' },
  { label: '银行卡', value: 'bank' },
  { label: '通用支付', value: 'payment' },
  { label: '充值比例', value: 'recharge' }
];

// 启用状态选项
const enabledOptions = [
  { label: '已启用', value: 1 },
  { label: '已禁用', value: 0 }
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
      <NCollapseItem title="搜索" name="payment-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="支付方式" path="payMethod" class="pr-24px">
              <NSelect v-model:value="model.payMethod" :options="payMethodOptions" placeholder="请选择支付方式" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="是否启用" path="enabled" class="pr-24px">
              <NSelect v-model:value="model.enabled" :options="enabledOptions" placeholder="请选择启用状态" clearable />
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
