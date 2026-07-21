<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import {
  fetchCreateBanner,
  fetchUpdateBanner,
  type BannerDTO
} from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'BannerOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: BannerDTO | null;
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
    add: '新增轮播图',
    edit: '编辑轮播图'
  };
  return titles[props.operateType];
});

// 轮播图类型下拉选项
const bannerTypeOptions = [
  { label: '首页轮播', value: 1 },
  { label: '内页广告', value: 2 },
  { label: '启动页', value: 3 }
];

type Model = {
  title: string;
  imageUrl: string;
  linkUrl: string;
  bannerType: number;
  position: string;
  sortOrder: number;
  width: number | null;
  height: number | null;
  startTime: number | null;
  endTime: number | null;
  isActive: boolean;
  description: string;
};

const model = ref(createDefaultModel());

function createDefaultModel(): Model {
  return {
    title: '',
    imageUrl: '',
    linkUrl: '',
    bannerType: 1,
    position: '',
    sortOrder: 0,
    width: null,
    height: null,
    startTime: null,
    endTime: null,
    isActive: true,
    description: ''
  };
}

type RuleKey = Extract<keyof Model, 'title' | 'imageUrl'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  title: defaultRequiredRule,
  imageUrl: defaultRequiredRule
};

const submitLoading = ref(false);

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    const row = jsonClone(props.rowData);
    Object.assign(model.value, {
      title: row.title || '',
      imageUrl: row.imageUrl || '',
      linkUrl: row.linkUrl || '',
      bannerType: row.bannerType,
      position: row.position || '',
      sortOrder: row.sortOrder,
      width: row.width,
      height: row.height,
      startTime: row.startTime ? new Date(row.startTime).getTime() : null,
      endTime: row.endTime ? new Date(row.endTime).getTime() : null,
      isActive: row.isActive,
      description: row.description || ''
    });
  }
}

function closeDrawer() {
  visible.value = false;
}

function buildPayload(): Partial<BannerDTO> {
  return {
    title: model.value.title,
    imageUrl: model.value.imageUrl,
    linkUrl: model.value.linkUrl || null,
    bannerType: model.value.bannerType,
    position: model.value.position || null,
    sortOrder: model.value.sortOrder,
    width: model.value.width,
    height: model.value.height,
    startTime: model.value.startTime ? new Date(model.value.startTime).toISOString() : null,
    endTime: model.value.endTime ? new Date(model.value.endTime).toISOString() : null,
    isActive: model.value.isActive,
    description: model.value.description || null
  };
}

async function handleSubmit() {
  await validate();

  submitLoading.value = true;
  try {
    const payload = buildPayload();
    if (props.operateType === 'add') {
      const { error } = await fetchCreateBanner(payload);
      if (!error) {
        window.$message?.success('轮播图创建成功');
        closeDrawer();
        emit('submitted');
      }
    } else if (props.operateType === 'edit' && props.rowData) {
      const { error } = await fetchUpdateBanner(props.rowData.bannerId, payload);
      if (!error) {
        window.$message?.success('轮播图更新成功');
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
  <NDrawer v-model:show="visible" display-directive="show" :width="480">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="90">
        <NFormItem label="标题" path="title">
          <NInput v-model:value="model.title" placeholder="请输入轮播图标题" />
        </NFormItem>
        <NFormItem label="图片URL" path="imageUrl">
          <NInput v-model:value="model.imageUrl" placeholder="请输入图片地址" />
        </NFormItem>
        <NFormItem label="链接地址" path="linkUrl">
          <NInput v-model:value="model.linkUrl" placeholder="请输入跳转链接" />
        </NFormItem>
        <NFormItem label="类型" path="bannerType">
          <NSelect v-model:value="model.bannerType" :options="bannerTypeOptions" placeholder="请选择类型" />
        </NFormItem>
        <NFormItem label="位置" path="position">
          <NInput v-model:value="model.position" placeholder="请输入位置标识" />
        </NFormItem>
        <NFormItem label="排序" path="sortOrder">
          <NInputNumber v-model:value="model.sortOrder" :min="0" placeholder="数值越小越靠前" />
        </NFormItem>
        <NFormItem label="宽度" path="width">
          <NInputNumber v-model:value="model.width" :min="0" placeholder="如 750" />
        </NFormItem>
        <NFormItem label="高度" path="height">
          <NInputNumber v-model:value="model.height" :min="0" placeholder="如 300" />
        </NFormItem>
        <NFormItem label="开始时间" path="startTime">
          <NDatePicker v-model:value="model.startTime" type="datetime" clearable class="w-full" />
        </NFormItem>
        <NFormItem label="结束时间" path="endTime">
          <NDatePicker v-model:value="model.endTime" type="datetime" clearable class="w-full" />
        </NFormItem>
        <NFormItem label="上架" path="isActive">
          <NSwitch v-model:value="model.isActive" />
        </NFormItem>
        <NFormItem label="描述" path="description">
          <NInput v-model:value="model.description" type="textarea" placeholder="请输入描述" :rows="3" />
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
