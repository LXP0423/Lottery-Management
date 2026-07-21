<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import { fetchUpdateUser, type UserDTO } from '@/service/api/business';
import { useNaiveForm, useFormRules } from '@/hooks/common/form';

defineOptions({
  name: 'UserEditDrawer'
});

interface Props {
  operateType: NaiveUI.TableOperateType;
  rowData?: UserDTO | null;
}

const props = defineProps<Props>();

interface Emits {
  (e: 'submitted'): void;
}

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', { default: false });

const { formRef, validate, restoreValidation } = useNaiveForm();
const { defaultRequiredRule } = useFormRules();

const title = computed(() => (props.operateType === 'edit' ? '编辑用户' : '新增用户'));

interface Model {
  userGuid: string;
  userName: string;
  nickname: string;
  mobile: string;
  email: string;
  gender: number;
  permissionLevel: number;
}

function createDefaultModel(): Model {
  return {
    userGuid: '',
    userName: '',
    nickname: '',
    mobile: '',
    email: '',
    gender: 0,
    permissionLevel: 1
  };
}

const model = ref<Model>(createDefaultModel());
const loading = ref(false);

const rules: Record<'userName' | 'mobile', App.Global.FormRule> = {
  userName: defaultRequiredRule,
  mobile: defaultRequiredRule
};

const genderOptions = [
  { label: '未知', value: 0 },
  { label: '男', value: 1 },
  { label: '女', value: 2 }
];

const permissionOptions = [
  { label: '1 - 普通用户', value: 1 },
  { label: '2 - 普通用户', value: 2 },
  { label: '3 - 普通用户', value: 3 },
  { label: '4 - 普通用户', value: 4 },
  { label: '5 - 管理员', value: 5 },
  { label: '6 - 超级管理员', value: 6 }
];

function handleInitModel() {
  model.value = createDefaultModel();
  if (props.operateType === 'edit' && props.rowData) {
    Object.assign(model.value, jsonClone(props.rowData));
  }
}

function closeDrawer() {
  visible.value = false;
}

async function handleSubmit() {
  await validate();
  loading.value = true;
  try {
    const { error } = await fetchUpdateUser(model.value.userGuid, {
      userName: model.value.userName,
      nickname: model.value.nickname || undefined,
      mobile: model.value.mobile,
      email: model.value.email || undefined,
      gender: model.value.gender,
      permissionLevel: model.value.permissionLevel
    });
    if (!error) {
      window.$message?.success('用户更新成功');
      closeDrawer();
      emit('submitted');
    }
  } finally {
    loading.value = false;
  }
}

watch(visible, () => {
  if (visible.value) {
    handleInitModel();
    restoreValidation();
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" display-directive="show" :width="400">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="80">
        <NFormItem label="用户名" path="userName">
          <NInput v-model:value="model.userName" placeholder="请输入用户名" />
        </NFormItem>
        <NFormItem label="昵称">
          <NInput v-model:value="model.nickname" placeholder="请输入昵称" />
        </NFormItem>
        <NFormItem label="手机号" path="mobile">
          <NInput v-model:value="model.mobile" placeholder="请输入手机号" />
        </NFormItem>
        <NFormItem label="邮箱">
          <NInput v-model:value="model.email" placeholder="请输入邮箱" />
        </NFormItem>
        <NFormItem label="性别">
          <NSelect v-model:value="model.gender" :options="genderOptions" />
        </NFormItem>
        <NFormItem label="权限级别">
          <NSelect v-model:value="model.permissionLevel" :options="permissionOptions" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">取消</NButton>
          <NButton type="primary" :loading="loading" @click="handleSubmit">保存</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
