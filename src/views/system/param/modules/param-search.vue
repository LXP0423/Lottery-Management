<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'ParamSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type ParamSearchParams = {
  page: number;
  pageSize: number;
  category?: string | null;
  settingName?: string;
  settingKey?: string;
};

const model = defineModel<ParamSearchParams>('model', { required: true });

// 分类映射8类
const categoryOptions = [
  { label: '通用设置', value: 'general' },
  { label: '安全与验证', value: 'security' },
  { label: '投注与缩水', value: 'bet' },
  { label: '竞彩抓取', value: 'sport' },
  { label: '开奖抓取', value: 'lottery_draw' },
  { label: '第三方集成', value: 'integration' },
  { label: '充值与支付', value: 'recharge' },
  { label: '会员设置', value: 'member' },
  { label: 'App端配置', value: 'app_config' }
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
      <NCollapseItem title="搜索" name="param-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="分类" path="category" class="pr-24px">
              <NSelect v-model:value="model.category" :options="categoryOptions" placeholder="请选择分类" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="参数名称" path="settingName" class="pr-24px">
              <NInput v-model:value="model.settingName" placeholder="请输入参数名称" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="参数键名" path="settingKey" class="pr-24px">
              <NInput v-model:value="model.settingKey" placeholder="请输入参数键名" clearable />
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
