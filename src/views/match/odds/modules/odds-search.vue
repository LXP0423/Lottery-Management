<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'OddsSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type OddsSearchParams = {
  page: number;
  pageSize: number;
  leagueName?: string;
  teamName?: string;
  sellStatus?: string;
  startDate?: string;
  endDate?: string;
  dateRange: [number, number] | null;
};

const model = defineModel<OddsSearchParams>('model', { required: true });

// 销售状态选项
const sellStatusOptions = [
  { label: '在售', value: '1' },
  { label: '停售', value: '0' }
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
      <NCollapseItem title="搜索" name="odds-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="联赛名" path="leagueName" class="pr-24px">
              <NInput v-model:value="model.leagueName" placeholder="请输入联赛名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="队伍名" path="teamName" class="pr-24px">
              <NInput v-model:value="model.teamName" placeholder="请输入队伍名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="销售状态" path="sellStatus" class="pr-24px">
              <NSelect v-model:value="model.sellStatus" :options="sellStatusOptions" placeholder="请选择销售状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="日期范围" path="dateRange" class="pr-24px">
              <NDatePicker v-model:value="model.dateRange" type="daterange" clearable />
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
