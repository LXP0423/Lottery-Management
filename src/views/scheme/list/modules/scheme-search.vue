<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'SchemeSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type SchemeSearchParams = {
  page: number;
  pageSize: number;
  lotteryTypeId?: number | null;
  schemeStatus?: number | null;
  winStatus?: number | null;
  userId?: number | null;
  keyword?: string;
  startDate?: string;
  endDate?: string;
  dateRange: [number, number] | null;
};

const model = defineModel<SchemeSearchParams>('model', { required: true });

// 彩种下拉
const lotteryOptions = [
  { label: '双色球', value: 1 },
  { label: '福彩3D', value: 2 },
  { label: '快乐8', value: 3 },
  { label: '七乐彩', value: 4 },
  { label: '大乐透', value: 5 },
  { label: '排列3', value: 6 },
  { label: '排列5', value: 7 },
  { label: '七星彩', value: 8 }
];

// 方案状态下拉
const schemeStatusOptions = [
  { label: '待支付', value: 1 },
  { label: '待开奖', value: 2 },
  { label: '已中奖', value: 3 },
  { label: '未中奖', value: 4 },
  { label: '已撤单', value: 5 }
];

// 中奖状态下拉
const winStatusOptions = [
  { label: '未开奖', value: 0 },
  { label: '未中奖', value: 1 },
  { label: '已中奖', value: 2 }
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
      <NCollapseItem title="搜索" name="scheme-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="彩种" path="lotteryTypeId" class="pr-24px">
              <NSelect v-model:value="model.lotteryTypeId" :options="lotteryOptions" placeholder="请选择彩种" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="方案状态" path="schemeStatus" class="pr-24px">
              <NSelect v-model:value="model.schemeStatus" :options="schemeStatusOptions" placeholder="请选择方案状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="中奖状态" path="winStatus" class="pr-24px">
              <NSelect v-model:value="model.winStatus" :options="winStatusOptions" placeholder="请选择中奖状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="用户ID" path="userId" class="pr-24px">
              <NInputNumber
                v-model:value="model.userId"
                placeholder="请输入用户ID"
                clearable
                :show-button="false"
                style="width: 100%"
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="关键字" path="keyword" class="pr-24px">
              <NInput v-model:value="model.keyword" placeholder="方案标题/编号" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="日期范围" path="dateRange" class="pr-24px">
              <NDatePicker v-model:value="model.dateRange" type="daterange" clearable />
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
