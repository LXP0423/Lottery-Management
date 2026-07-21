<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'IssueSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 与父页面 searchParams 结构一致的类型（字段允许 null） */
type IssueSearchParams = {
  page: number;
  pageSize: number;
  lotteryTypeId: number | null;
  issueNo: string | null;
  drawStatus: number | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: number | null;
};

const model = defineModel<IssueSearchParams>('model', { required: true });

// 彩种下拉选项
const lotteryOptions = [
  { label: '双色球', value: 1 },
  { label: '福彩3D', value: 2 },
  { label: '七乐彩', value: 3 },
  { label: '快乐8', value: 4 },
  { label: '大乐透', value: 5 },
  { label: '排列3', value: 6 },
  { label: '排列5', value: 7 },
  { label: '七星彩', value: 8 }
];

// 开奖状态下拉选项
const drawStatusOptions = [
  { label: '未开奖', value: 1 },
  { label: '已开奖', value: 2 },
  { label: '开奖中', value: 3 },
  { label: '开奖失败', value: 4 }
];

// 是否当前期下拉选项
const isCurrentOptions = [
  { label: '当前期', value: 1 },
  { label: '非当前期', value: 0 }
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
      <NCollapseItem title="搜索" name="issue-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="彩种" path="lotteryTypeId" class="pr-24px">
              <NSelect v-model:value="model.lotteryTypeId" :options="lotteryOptions" placeholder="全部彩种" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="期号" path="issueNo" class="pr-24px">
              <NInput v-model:value="model.issueNo" placeholder="输入期号" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="开奖状态" path="drawStatus" class="pr-24px">
              <NSelect v-model:value="model.drawStatus" :options="drawStatusOptions" placeholder="全部状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="是否当前期" path="isCurrent" class="pr-24px">
              <NSelect v-model:value="model.isCurrent" :options="isCurrentOptions" placeholder="全部" clearable />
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
