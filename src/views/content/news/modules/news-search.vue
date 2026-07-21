<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'NewsSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 与父页面 searchParams 结构一致（字段允许 null） */
type NewsSearchParams = {
  page: number;
  pageSize: number;
  title: string | null;
  category: string | null;
  isActive: number | null;
  startDate: string | null;
  endDate: string | null;
};

const model = defineModel<NewsSearchParams>('model', { required: true });

// 文章类型下拉选项（与 articleType 对应，资讯/公告/帮助）
const articleTypeOptions = [
  { label: '资讯', value: 1 },
  { label: '公告', value: 2 },
  { label: '帮助', value: 3 }
];

// 上下架状态下拉选项
const activeOptions = [
  { label: '上架', value: 1 },
  { label: '下架', value: 0 }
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
      <NCollapseItem title="搜索" name="news-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="标题" path="title" class="pr-24px">
              <NInput v-model:value="model.title" placeholder="输入文章标题" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="分类" path="category" class="pr-24px">
              <NInput v-model:value="model.category" placeholder="输入分类" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="状态" path="isActive" class="pr-24px">
              <NSelect v-model:value="model.isActive" :options="activeOptions" placeholder="全部状态" clearable />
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
