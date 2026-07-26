<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { NDrawer, NDrawerContent, NForm, NFormItem, NInput, NInputNumber, NSelect, NSwitch, NButton, NSpace } from 'naive-ui';
import { jsonClone } from '@sa/utils';
import { fetchLotteryTypeCreate, fetchLotteryTypeUpdate, type LotteryTypeDTO, type LotteryTypeUpdateBody } from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({ name: 'LotteryTypeOperateDrawer' });

interface Props {
  operateType: NaiveUI.TableOperateType;
  rowData?: LotteryTypeDTO | null;
}
const props = defineProps<Props>();

interface Emits {
  (e: 'submitted'): void;
}
const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', { default: false });

const { formRef, validate, restoreValidation } = useNaiveForm();
const { defaultRequiredRule } = useFormRules();

const title = computed(() => {
  const titles: Record<NaiveUI.TableOperateType, string> = { add: '新增彩种', edit: '编辑彩种' };
  return titles[props.operateType];
});

// 下拉选项
const categoryOptions = [
  { label: '数字彩', value: 1 },
  { label: '竞技彩', value: 2 },
  { label: '高频彩', value: 3 }
];
const frequencyOptions = [
  { label: '每日', value: 1 },
  { label: '每周', value: 2 },
  { label: '每月', value: 3 },
  { label: '高频', value: 4 }
];

type Model = {
  lotteryCode: string; // 新增时填，编辑时只读
  lotteryName: string;
  lotteryCategory: number;
  description: string | null;
  iconUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  isHot: boolean;
  saleStartTime: string | null;
  saleEndTime: string | null;
  drawFrequency: number;
  drawTime: string | null;
  rules: string | null;
  officialRules: string | null;
};

const model = ref<Model>(createDefaultModel());

function createDefaultModel(): Model {
  return {
    lotteryCode: '',
    lotteryName: '',
    lotteryCategory: 1,
    description: null,
    iconUrl: null,
    sortOrder: 100,
    isActive: true,
    isHot: false,
    saleStartTime: null,
    saleEndTime: null,
    drawFrequency: 1,
    drawTime: null,
    rules: null,
    officialRules: null
  };
}

type RuleKey = Extract<keyof Model, 'lotteryName' | 'lotteryCode' | 'lotteryCategory' | 'drawFrequency'>;
const rules: Record<RuleKey, App.Global.FormRule> = {
  lotteryName: defaultRequiredRule,
  lotteryCode: defaultRequiredRule,
  lotteryCategory: defaultRequiredRule,
  drawFrequency: defaultRequiredRule
};

const submitLoading = ref(false);

function handleInitModel() {
  model.value = createDefaultModel();
  if (props.operateType === 'edit' && props.rowData) {
    const row = jsonClone(props.rowData);
    Object.assign(model.value, {
      lotteryCode: row.lotteryCode,
      lotteryName: row.lotteryName,
      lotteryCategory: row.lotteryCategory,
      description: row.description,
      iconUrl: row.iconUrl,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
      isHot: row.isHot,
      saleStartTime: row.saleStartTime,
      saleEndTime: row.saleEndTime,
      drawFrequency: row.drawFrequency,
      drawTime: row.drawTime,
      rules: row.rules,
      officialRules: row.officialRules
    });
  }
}

function closeDrawer() {
  visible.value = false;
}

async function handleSubmit() {
  await validate();
  submitLoading.value = true;
  try {
    const body: LotteryTypeUpdateBody = {
      lotteryName: model.value.lotteryName,
      lotteryCategory: model.value.lotteryCategory,
      description: model.value.description || null,
      iconUrl: model.value.iconUrl || null,
      sortOrder: model.value.sortOrder,
      isActive: model.value.isActive,
      isHot: model.value.isHot,
      saleStartTime: model.value.saleStartTime || null,
      saleEndTime: model.value.saleEndTime || null,
      drawFrequency: model.value.drawFrequency,
      drawTime: model.value.drawTime || null,
      rules: model.value.rules || null,
      officialRules: model.value.officialRules || null
    };

    if (props.operateType === 'add') {
      const { error } = await fetchLotteryTypeCreate(model.value.lotteryCode, body);
      if (!error) {
        window.$message?.success('彩种创建成功');
        closeDrawer();
        emit('submitted');
      }
    } else if (props.operateType === 'edit' && props.rowData) {
      const { error } = await fetchLotteryTypeUpdate(props.rowData.lotteryId, body);
      if (!error) {
        window.$message?.success('彩种更新成功');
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
  <NDrawer v-model:show="visible" display-directive="show" :width="460">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="100">
        <NFormItem v-if="operateType === 'add'" label="彩种代码" path="lotteryCode">
          <NInput v-model:value="model.lotteryCode" placeholder="如 SSQ / 3D / DLT" maxlength="20" />
        </NFormItem>
        <NFormItem v-else label="彩种代码">
          <NInput :value="model.lotteryCode" disabled />
        </NFormItem>
        <NFormItem label="彩种名称" path="lotteryName">
          <NInput v-model:value="model.lotteryName" placeholder="如 双色球 / 福彩3D" maxlength="100" />
        </NFormItem>
        <NFormItem label="彩种分类" path="lotteryCategory">
          <NSelect v-model:value="model.lotteryCategory" :options="categoryOptions" placeholder="请选择分类" />
        </NFormItem>
        <NFormItem label="销售开始">
          <NInput v-model:value="model.saleStartTime" placeholder="HH:mm 格式, 如 09:00" />
        </NFormItem>
        <NFormItem label="销售结束">
          <NInput v-model:value="model.saleEndTime" placeholder="HH:mm 格式, 如 20:00" />
        </NFormItem>
        <NFormItem label="开奖频率" path="drawFrequency">
          <NSelect v-model:value="model.drawFrequency" :options="frequencyOptions" placeholder="请选择开奖频率" />
        </NFormItem>
        <NFormItem label="开奖时间描述">
          <NInput v-model:value="model.drawTime" placeholder="如 每周二、四、日 21:15开奖" maxlength="100" />
        </NFormItem>
        <NFormItem label="排序号">
          <NInputNumber v-model:value="model.sortOrder" :min="0" :max="999" class="w-full" />
        </NFormItem>
        <NFormItem label="是否启用">
          <NSwitch v-model:value="model.isActive" />
        </NFormItem>
        <NFormItem label="是否热门">
          <NSwitch v-model:value="model.isHot" />
        </NFormItem>
        <NFormItem label="图标URL">
          <NInput v-model:value="model.iconUrl" placeholder="图标地址(可选)" />
        </NFormItem>
        <NFormItem label="彩种描述">
          <NInput v-model:value="model.description" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" placeholder="彩种简介(可选)" />
        </NFormItem>
        <NFormItem label="玩法规则">
          <NInput v-model:value="model.rules" type="textarea" :autosize="{ minRows: 3, maxRows: 8 }" placeholder="玩法规则(可选)" />
        </NFormItem>
        <NFormItem label="官方规则">
          <NInput v-model:value="model.officialRules" type="textarea" :autosize="{ minRows: 3, maxRows: 8 }" placeholder="官方规则(可选)" />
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
