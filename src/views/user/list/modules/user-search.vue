<script setup lang="ts">
import { computed, toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'UserSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type UserSearchParams = {
  page: number;
  pageSize: number;
  userName?: string;
  mobile?: string;
  email?: string;
  status?: number | null;
  gender?: number | null;
  permissionLevel?: number | null;
  dateRange: [number, number] | null;
};

const model = defineModel<UserSearchParams>('model', { required: true });

// 用户状态
const statusOptions = [
  { label: '正常', value: 1 },
  { label: '冻结', value: 2 },
  { label: '禁用', value: 3 }
];

// 性别
const genderOptions = [
  { label: '男', value: 1 },
  { label: '女', value: 2 }
];

// 权限级别
const permissionLevelOptions = [
  { label: '普通用户', value: 1 },
  { label: 'VIP', value: 2 },
  { label: '店长', value: 3 },
  { label: '代理', value: 4 },
  { label: '管理员', value: 5 },
  { label: '超级管理员', value: 6 }
];

type RuleKey = Extract<keyof UserSearchParams, 'email' | 'mobile'>;

const rules = computed<Record<RuleKey, App.Global.FormRule>>(() => {
  const { patternRules } = useFormRules();

  return {
    email: patternRules.email,
    mobile: patternRules.phone
  };
});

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
      <NCollapseItem title="搜索" name="user-search">
        <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="用户名" path="userName" class="pr-24px">
              <NInput v-model:value="model.userName" placeholder="请输入用户名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="手机号" path="mobile" class="pr-24px">
              <NInput v-model:value="model.mobile" placeholder="请输入手机号" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="邮箱" path="email" class="pr-24px">
              <NInput v-model:value="model.email" placeholder="请输入邮箱" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="状态" path="status" class="pr-24px">
              <NSelect v-model:value="model.status" :options="statusOptions" placeholder="请选择状态" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="性别" path="gender" class="pr-24px">
              <NSelect v-model:value="model.gender" :options="genderOptions" placeholder="请选择性别" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="权限级别" path="permissionLevel" class="pr-24px">
              <NSelect
                v-model:value="model.permissionLevel"
                :options="permissionLevelOptions"
                placeholder="请选择权限级别"
                clearable
              />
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
