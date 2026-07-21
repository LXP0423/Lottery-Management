<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'InboxSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 与父页面 searchParams 结构一致（字段允许 null） */
type InboxSearchParams = {
  page: number;
  pageSize: number;
  title: string | null;
  messageType: number | null;
  sendStatus: number | null;
  startDate: string | null;
  endDate: string | null;
};

const model = defineModel<InboxSearchParams>('model', { required: true });

// 消息类型下拉选项
const messageTypeOptions = [
  { label: '系统', value: 1 },
  { label: '业务', value: 2 },
  { label: '通知', value: 3 }
];

// 发送状态下拉选项
const sendStatusOptions = [
  { label: '待发送', value: 0 },
  { label: '发送中', value: 1 },
  { label: '已发送', value: 2 },
  { label: '部分失败', value: 3 },
  { label: '发送失败', value: 4 }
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
      <NCollapseItem title="搜索" name="inbox-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="消息标题" path="title" class="pr-24px">
              <NInput v-model:value="model.title" placeholder="请输入消息标题" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="消息类型" path="messageType" class="pr-24px">
              <NSelect v-model:value="model.messageType" :options="messageTypeOptions" placeholder="全部类型" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="发送状态" path="sendStatus" class="pr-24px">
              <NSelect v-model:value="model.sendStatus" :options="sendStatusOptions" placeholder="全部状态" clearable />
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
