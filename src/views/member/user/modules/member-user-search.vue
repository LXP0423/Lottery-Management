<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'MemberUserSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type MemberUserSearchParams = {
  page: number;
  pageSize: number;
  userName?: string;
  memberType?: number | null;
  memberStatus?: number | null;
};

const model = defineModel<MemberUserSearchParams>('model', { required: true });

// 会员类型（1=数字彩, 2=竞彩）
const memberTypeOptions = [
  { label: '数字彩', value: 1 },
  { label: '竞彩', value: 2 }
];

// 会员状态（按权限等级映射）
const memberStatusOptions = [
  { label: '普通会员', value: 1 },
  { label: '高级会员', value: 2 },
  { label: 'VIP会员', value: 3 }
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
      <NCollapseItem title="搜索" name="member-user-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="用户名" path="userName" class="pr-24px">
              <NInput v-model:value="model.userName" placeholder="请输入用户名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="会员类型" path="memberType" class="pr-24px">
              <NSelect v-model:value="model.memberType" :options="memberTypeOptions" placeholder="请选择会员类型" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="会员状态" path="memberStatus" class="pr-24px">
              <NSelect v-model:value="model.memberStatus" :options="memberStatusOptions" placeholder="请选择会员状态" clearable />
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
