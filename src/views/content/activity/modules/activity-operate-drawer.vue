<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import {
  fetchCreateActivity,
  fetchUpdateActivity,
  type ActivityDTO
} from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'ActivityOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: ActivityDTO | null;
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
    add: '新增活动',
    edit: '编辑活动'
  };
  return titles[props.operateType];
});

// 活动类型下拉选项
const activityTypeOptions = [
  { label: '充值返利', value: 1 },
  { label: '签到活动', value: 2 },
  { label: '邀请奖励', value: 3 },
  { label: '限时折扣', value: 4 }
];

// 活动状态下拉选项
const statusOptions = [
  { label: '待上线', value: 0 },
  { label: '进行中', value: 1 },
  { label: '已结束', value: 2 },
  { label: '已暂停', value: 3 }
];

type Model = {
  activityCode: string;
  activityName: string;
  activityType: number;
  activityCategory: string;
  title: string;
  description: string;
  coverImage: string;
  detailContent: string;
  startTime: number | null;
  endTime: number | null;
  status: number;
  isActive: boolean;
  isHot: boolean;
  sortOrder: number;
};

const model = ref(createDefaultModel());

function createDefaultModel(): Model {
  return {
    activityCode: '',
    activityName: '',
    activityType: 1,
    activityCategory: '',
    title: '',
    description: '',
    coverImage: '',
    detailContent: '',
    startTime: null,
    endTime: null,
    status: 0,
    isActive: true,
    isHot: false,
    sortOrder: 0
  };
}

type RuleKey = Extract<keyof Model, 'activityName' | 'title'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  activityName: defaultRequiredRule,
  title: defaultRequiredRule
};

const submitLoading = ref(false);

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    const row = jsonClone(props.rowData);
    Object.assign(model.value, {
      activityCode: row.activityCode || '',
      activityName: row.activityName || '',
      activityType: row.activityType,
      activityCategory: row.activityCategory || '',
      title: row.title || '',
      description: row.description || '',
      coverImage: row.coverImage || '',
      detailContent: row.detailContent || '',
      startTime: row.startTime ? new Date(row.startTime).getTime() : null,
      endTime: row.endTime ? new Date(row.endTime).getTime() : null,
      status: row.status,
      isActive: row.isActive,
      isHot: row.isHot,
      sortOrder: row.sortOrder
    });
  }
}

function closeDrawer() {
  visible.value = false;
}

function buildPayload(): Partial<ActivityDTO> {
  return {
    activityCode: model.value.activityCode || undefined,
    activityName: model.value.activityName,
    activityType: model.value.activityType,
    activityCategory: model.value.activityCategory || null,
    title: model.value.title,
    description: model.value.description || null,
    coverImage: model.value.coverImage || null,
    detailContent: model.value.detailContent || null,
    startTime: model.value.startTime ? new Date(model.value.startTime).toISOString() : null,
    endTime: model.value.endTime ? new Date(model.value.endTime).toISOString() : null,
    status: model.value.status,
    isActive: model.value.isActive,
    isHot: model.value.isHot,
    sortOrder: model.value.sortOrder
  };
}

async function handleSubmit() {
  await validate();

  submitLoading.value = true;
  try {
    const payload = buildPayload();
    if (props.operateType === 'add') {
      const { error } = await fetchCreateActivity(payload);
      if (!error) {
        window.$message?.success('活动创建成功');
        closeDrawer();
        emit('submitted');
      }
    } else if (props.operateType === 'edit' && props.rowData) {
      const { error } = await fetchUpdateActivity(props.rowData.activityId, payload);
      if (!error) {
        window.$message?.success('活动更新成功');
        closeDrawer();
        emit('submitted');
      }
    }
  } finally {
    submitLoading.value = false;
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
  <NDrawer v-model:show="visible" display-directive="show" :width="560">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="90">
        <NFormItem label="活动编码" path="activityCode">
          <NInput v-model:value="model.activityCode" placeholder="请输入活动编码" />
        </NFormItem>
        <NFormItem label="活动名称" path="activityName">
          <NInput v-model:value="model.activityName" placeholder="请输入活动名称" />
        </NFormItem>
        <NFormItem label="类型" path="activityType">
          <NSelect v-model:value="model.activityType" :options="activityTypeOptions" placeholder="请选择类型" />
        </NFormItem>
        <NFormItem label="分类" path="activityCategory">
          <NInput v-model:value="model.activityCategory" placeholder="请输入活动分类" />
        </NFormItem>
        <NFormItem label="标题" path="title">
          <NInput v-model:value="model.title" placeholder="请输入活动标题" />
        </NFormItem>
        <NFormItem label="描述" path="description">
          <NInput v-model:value="model.description" type="textarea" placeholder="请输入活动描述" :rows="3" />
        </NFormItem>
        <NFormItem label="封面图片" path="coverImage">
          <NInput v-model:value="model.coverImage" placeholder="请输入封面图片URL" />
        </NFormItem>
        <NFormItem label="详情内容" path="detailContent">
          <NInput v-model:value="model.detailContent" type="textarea" placeholder="请输入活动详情内容" :rows="6" />
        </NFormItem>
        <NFormItem label="开始时间" path="startTime">
          <NDatePicker v-model:value="model.startTime" type="datetime" clearable class="w-full" />
        </NFormItem>
        <NFormItem label="结束时间" path="endTime">
          <NDatePicker v-model:value="model.endTime" type="datetime" clearable class="w-full" />
        </NFormItem>
        <NFormItem label="状态" path="status">
          <NSelect v-model:value="model.status" :options="statusOptions" placeholder="请选择状态" />
        </NFormItem>
        <NFormItem label="启用" path="isActive">
          <NSwitch v-model:value="model.isActive" />
        </NFormItem>
        <NFormItem label="热门" path="isHot">
          <NSwitch v-model:value="model.isHot" />
        </NFormItem>
        <NFormItem label="排序" path="sortOrder">
          <NInputNumber v-model:value="model.sortOrder" :min="0" placeholder="数值越小越靠前" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">取消</NButton>
          <NButton type="primary" :loading="submitLoading" @click="handleSubmit">确认</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
