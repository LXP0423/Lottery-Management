<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import { fetchCreateUserLevel, fetchUpdateUserLevel } from '@/service/api/business';
import type { UserLevelDTO, UserLevelFormData } from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'LevelOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: UserLevelDTO | null;
}

const props = defineProps<Props>();

interface Emits {
  (e: 'submitted'): void;
}

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const { formRef, validate, restoreValidation } = useNaiveForm();
const { defaultRequiredRule } = useFormRules();

const title = computed(() => {
  const titles: Record<NaiveUI.TableOperateType, string> = {
    add: '新增等级',
    edit: '编辑等级'
  };
  return titles[props.operateType];
});

// 等级类型选项
const levelTypeOptions = [
  { label: '投注', value: 1 },
  { label: '中奖', value: 2 },
  { label: '发单', value: 3 },
  { label: '综合', value: 4 }
];

const model = ref(createDefaultModel());

function createDefaultModel(): UserLevelFormData {
  return {
    levelCode: '',
    levelName: '',
    levelType: 1,
    levelNumber: 0,
    minPoints: 0,
    maxPoints: null,
    icon: null,
    color: null,
    benefits: null,
    isActive: true,
    sortOrder: 0
  };
}

type RuleKey = Extract<
  keyof UserLevelFormData,
  'levelCode' | 'levelName' | 'levelType' | 'levelNumber' | 'minPoints'
>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  levelCode: defaultRequiredRule,
  levelName: defaultRequiredRule,
  levelType: defaultRequiredRule,
  levelNumber: defaultRequiredRule,
  minPoints: defaultRequiredRule
};

/** 当前编辑的等级ID */
const editLevelId = computed(() => props.rowData?.levelId);

const isEdit = computed(() => props.operateType === 'edit');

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
  if (isEdit.value && editLevelId.value !== undefined) {
    const { error } = await fetchUpdateUserLevel(editLevelId.value, model.value);
    if (!error) {
      window.$message?.success('等级更新成功');
      closeDrawer();
      emit('submitted');
    }
  } else {
    const { error } = await fetchCreateUserLevel(model.value);
    if (!error) {
      window.$message?.success('等级创建成功');
      closeDrawer();
      emit('submitted');
    }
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
        <NFormItem label="等级代码" path="levelCode">
          <NInput
            v-model:value="model.levelCode"
            placeholder="请输入等级代码"
            :disabled="isEdit"
          />
        </NFormItem>
        <NFormItem label="等级名称" path="levelName">
          <NInput v-model:value="model.levelName" placeholder="请输入等级名称" />
        </NFormItem>
        <NFormItem label="等级类型" path="levelType">
          <NSelect v-model:value="model.levelType" :options="levelTypeOptions" placeholder="请选择等级类型" />
        </NFormItem>
        <NFormItem label="等级序号" path="levelNumber">
          <NInputNumber v-model:value="model.levelNumber" placeholder="请输入等级序号" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="最低积分" path="minPoints">
          <NInputNumber v-model:value="model.minPoints" placeholder="请输入最低积分" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="最高积分" path="maxPoints">
          <NInputNumber v-model:value="model.maxPoints" placeholder="留空表示不限" :min="0" clearable style="width: 100%" />
        </NFormItem>
        <NFormItem label="图标" path="icon">
          <NInput v-model:value="model.icon" placeholder="请输入图标" clearable />
        </NFormItem>
        <NFormItem label="颜色" path="color">
          <NInput v-model:value="model.color" placeholder="请输入颜色" clearable />
        </NFormItem>
        <NFormItem label="是否激活" path="isActive">
          <NSwitch v-model:value="model.isActive" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">取消</NButton>
          <NButton type="primary" @click="handleSubmit">确认</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
