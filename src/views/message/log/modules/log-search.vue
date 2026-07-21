<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'LogSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 与父页面 searchParams 结构一致（字段允许 null） */
type LogSearchParams = {
  page: number;
  pageSize: number;
  sendStatus: number | null;
  sendTimeStart: string | null;
  sendTimeEnd: string | null;
  messageId: number | null;
  userId: number | null;
};

const model = defineModel<LogSearchParams>('model', { required: true });

// 发送状态下拉选项
const sendStatusOptions = [
  { label: '待发送', value: 0 },
  { label: '发送中', value: 1 },
  { label: '已发送', value: 2 },
  { label: '发送失败', value: 3 }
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
      <NCollapseItem title="搜索" name="log-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="发送状态" path="sendStatus" class="pr-24px">
              <NSelect v-model:value="model.sendStatus" :options="sendStatusOptions" placeholder="全部状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="消息ID" path="messageId" class="pr-24px">
              <NInputNumber
                v-model:value="model.messageId"
                placeholder="请输入消息ID"
                clearable
                :show-button="false"
                class="w-full"
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="用户ID" path="userId" class="pr-24px">
              <NInputNumber
                v-model:value="model.userId"
                placeholder="请输入用户ID"
                clearable
                :show-button="false"
                class="w-full"
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="开始日期" path="sendTimeStart" class="pr-24px">
              <NInput v-model:value="model.sendTimeStart" placeholder="如 2026-07-10" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="结束日期" path="sendTimeEnd" class="pr-24px">
              <NInput v-model:value="model.sendTimeEnd" placeholder="如 2026-07-11" clearable />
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
