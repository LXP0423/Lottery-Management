<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'BasketballSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 允许 null 的搜索参数（与父页面 searchParams 结构一致） */
type BasketballSearchParams = {
  page: number;
  pageSize: number;
  leagueName: string | null;
  teamName: string | null;
  sellStatus: string | null;
  matchStatus: string | null;
  startDate: string | null;
  endDate: string | null;
  defaultSelling: boolean | null;
};

const model = defineModel<BasketballSearchParams>('model', { required: true });

// 销售状态下拉选项
const sellStatusOptions = [
  { label: '在售', value: '1' },
  { label: '停售', value: '0' }
];

// 赛事状态下拉选项
const matchStatusOptions = [
  { label: '未开赛', value: '0' },
  { label: '销售中', value: '1' },
  { label: '已开赛', value: '2' },
  { label: '已结束', value: '3' }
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
      <NCollapseItem title="搜索" name="basketball-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="联赛名" path="leagueName" class="pr-24px">
              <NInput v-model:value="model.leagueName" placeholder="输入联赛名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="队伍名" path="teamName" class="pr-24px">
              <NInput v-model:value="model.teamName" placeholder="输入队伍名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="销售状态" path="sellStatus" class="pr-24px">
              <NSelect v-model:value="model.sellStatus" :options="sellStatusOptions" placeholder="全部" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="赛事状态" path="matchStatus" class="pr-24px">
              <NSelect v-model:value="model.matchStatus" :options="matchStatusOptions" placeholder="全部" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="开始日期" path="startDate" class="pr-24px">
              <NInput v-model:value="model.startDate" placeholder="如 2026-07-10" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="结束日期" path="endDate" class="pr-24px">
              <NInput v-model:value="model.endDate" placeholder="如 2026-07-11" clearable />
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
