<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'LevelSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type LevelSearchParams = {
  page: number;
  pageSize: number;
  levelName?: string;
  levelCode?: string;
  levelType?: number | null;
  isActive?: number | null;
};

const model = defineModel<LevelSearchParams>('model', { required: true });

// 等级类型
const levelTypeOptions = [
  { label: '投注', value: 1 },
  { label: '中奖', value: 2 },
  { label: '发单', value: 3 },
  { label: '综合', value: 4 }
];

// 是否激活（1=激活，0=停用）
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
      <NCollapseItem title="搜索" name="level-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="等级名称" path="levelName" class="pr-24px">
              <NInput v-model:value="model.levelName" placeholder="请输入等级名称" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="等级代码" path="levelCode" class="pr-24px">
              <NInput v-model:value="model.levelCode" placeholder="请输入等级代码" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="等级类型" path="levelType" class="pr-24px">
              <NSelect v-model:value="model.levelType" :options="levelTypeOptions" placeholder="请选择等级类型" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="是否激活" path="isActive" class="pr-24px">
              <NSelect v-model:value="model.isActive" :options="isActiveOptions" placeholder="请选择" clearable />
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
