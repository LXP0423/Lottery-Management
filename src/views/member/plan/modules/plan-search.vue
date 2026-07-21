<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'PlanSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type PlanSearchParams = {
  memberType?: number | null;
  planType?: number | null;
  isActive?: number | null;
};

const model = defineModel<PlanSearchParams>('model', { required: true });

// 会员类型（1=数字彩, 2=竞彩）
const memberTypeOptions = [
  { label: '数字彩', value: 1 },
  { label: '竞彩', value: 2 }
];

// 套餐类型（1=月卡, 2=周卡, 3=季卡, 4=年卡）
const planTypeOptions = [
  { label: '月卡', value: 1 },
  { label: '周卡', value: 2 },
  { label: '季卡', value: 3 },
  { label: '年卡', value: 4 }
];

// 是否激活（1=激活, 0=停用）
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
      <NCollapseItem title="搜索" name="plan-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="会员类型" path="memberType" class="pr-24px">
              <NSelect v-model:value="model.memberType" :options="memberTypeOptions" placeholder="请选择会员类型" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="套餐类型" path="planType" class="pr-24px">
              <NSelect v-model:value="model.planType" :options="planTypeOptions" placeholder="请选择套餐类型" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="是否激活" path="isActive" class="pr-24px">
              <NSelect v-model:value="model.isActive" :options="isActiveOptions" placeholder="请选择" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 m:6" class="pr-24px">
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
