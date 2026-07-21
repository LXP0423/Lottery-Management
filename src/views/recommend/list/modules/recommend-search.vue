<script setup lang="ts">
import { ref } from 'vue';

defineOptions({
  name: 'RecommendSchemeSearch'
});

export interface RecommendSearchParams {
  page: number;
  pageSize: number;
  lotteryTypeId?: number | null;
  issueNo?: string;
  tier?: number | null;
  status?: number | null;
}

const model = ref<RecommendSearchParams>({
  page: 1,
  pageSize: 10,
  lotteryTypeId: null,
  issueNo: '',
  tier: null,
  status: null
});

// 彩种选项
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

// 档位选项
const tierOptions = [
  { label: '体验包', value: 1 },
  { label: '经济包', value: 2 },
  { label: '标准包', value: 3 },
  { label: '专业包', value: 4 }
];

// 状态选项
const statusOptions = [
  { label: '可用', value: 1 },
  { label: '已过期', value: 0 }
];

const emit = defineEmits<{
  (e: 'search'): void;
}>();

function handleSearch() {
  model.value.page = 1;
  emit('search');
}

function handleReset() {
  model.value.lotteryTypeId = null;
  model.value.issueNo = '';
  model.value.tier = null;
  model.value.status = null;
  model.value.page = 1;
  emit('search');
}

defineExpose({ model });
</script>

<template>
  <NCard :bordered="false" size="small" class="card-wrapper">
    <NCollapse>
      <NCollapseItem title="搜索" name="recommend-search">
        <NForm :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="彩种" path="lotteryTypeId" class="pr-24px">
              <NSelect v-model:value="model.lotteryTypeId" :options="lotteryOptions" placeholder="请选择彩种" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="期号" path="issueNo" class="pr-24px">
              <NInput v-model:value="model.issueNo" placeholder="如 2026084" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="档位" path="tier" class="pr-24px">
              <NSelect v-model:value="model.tier" :options="tierOptions" placeholder="请选择档位" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="状态" path="status" class="pr-24px">
              <NSelect v-model:value="model.status" :options="statusOptions" placeholder="请选择状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 m:12" class="pr-24px">
              <NSpace class="w-full" justify="end">
                <NButton @click="handleReset">重置</NButton>
                <NButton type="primary" ghost @click="handleSearch">搜索</NButton>
              </NSpace>
            </NFormItemGi>
          </NGrid>
        </NForm>
      </NCollapseItem>
    </NCollapse>
  </NCard>
</template>

<style scoped></style>
