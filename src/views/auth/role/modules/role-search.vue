<script setup lang="ts">
import { toRaw } from 'vue';
import { jsonClone } from '@sa/utils';
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'RoleSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

/** 搜索条件（与父页面 searchParams 结构一致） */
type RoleSearchParams = {
  roleName?: string;
  roleCode?: string;
  permissionLevel?: number | null;
};

const model = defineModel<RoleSearchParams>('model', { required: true });

// 权限级别
const permissionLevelOptions = [
  { label: '普通用户', value: 1 },
  { label: 'VIP', value: 2 },
  { label: '店长', value: 3 },
  { label: '代理', value: 4 },
  { label: '管理员', value: 5 },
  { label: '超级管理员', value: 6 }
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
      <NCollapseItem title="搜索" name="role-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:8" label="角色名称" path="roleName" class="pr-24px">
              <NInput v-model:value="model.roleName" placeholder="请输入角色名称" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:8" label="角色代码" path="roleCode" class="pr-24px">
              <NInput v-model:value="model.roleCode" placeholder="请输入角色代码" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:8" label="权限级别" path="permissionLevel" class="pr-24px">
              <NSelect
                v-model:value="model.permissionLevel"
                :options="permissionLevelOptions"
                placeholder="请选择权限级别"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24" class="pr-24px">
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
