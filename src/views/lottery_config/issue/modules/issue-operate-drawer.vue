<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import {
  fetchAdminIssueCreate,
  fetchAdminIssueUpdate,
  type AdminIssueDTO,
  type AdminIssueCreateBody,
  type AdminIssueUpdateBody
} from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'IssueOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: AdminIssueDTO | null;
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
    add: '新增期号',
    edit: '编辑期号'
  };
  return titles[props.operateType];
});

// 彩种下拉选项
const lotteryOptions = [
  { label: '双色球', value: 1 },
  { label: '福彩3D', value: 2 },
  { label: '七乐彩', value: 3 },
  { label: '快乐8', value: 4 },
  { label: '大乐透', value: 5 },
  { label: '排列3', value: 6 },
  { label: '排列5', value: 7 },
  { label: '七星彩', value: 8 }
];

// 开奖状态下拉选项
const drawStatusOptions = [
  { label: '未开奖', value: 1 },
  { label: '已开奖', value: 2 },
  { label: '开奖中', value: 3 },
  { label: '开奖失败', value: 4 }
];

// 派奖状态下拉选项
const bonusStatusOptions = [
  { label: '未派奖', value: 0 },
  { label: '派奖中', value: 1 },
  { label: '已派奖', value: 2 },
  { label: '派奖失败', value: 3 }
];

type Model = {
  lotteryId: number;
  issueNo: string;
  saleStartTime: string;
  saleEndTime: string;
  drawTime: string;
  drawStatus: number;
  bonusStatus: number;
  isCurrent: boolean;
  isFinished: boolean;
  drawNumber: string;
  drawRemark: string;
};

const model = ref(createDefaultModel());

function createDefaultModel(): Model {
  return {
    lotteryId: 1,
    issueNo: '',
    saleStartTime: '',
    saleEndTime: '',
    drawTime: '',
    drawStatus: 1,
    bonusStatus: 0,
    isCurrent: false,
    isFinished: false,
    drawNumber: '',
    drawRemark: ''
  };
}

type RuleKey = Extract<keyof Model, 'lotteryId' | 'issueNo'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  lotteryId: defaultRequiredRule,
  issueNo: defaultRequiredRule
};

const submitLoading = ref(false);

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    const row = jsonClone(props.rowData);
    Object.assign(model.value, {
      lotteryId: row.lotteryId,
      issueNo: row.issueNo,
      saleStartTime: row.saleStartTime || '',
      saleEndTime: row.saleEndTime || '',
      drawTime: row.drawTime || '',
      drawStatus: row.drawStatus,
      bonusStatus: row.bonusStatus,
      isCurrent: row.isCurrent,
      isFinished: row.isFinished,
      drawNumber: row.drawNumber || '',
      drawRemark: row.drawRemark || ''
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
    if (props.operateType === 'add') {
      const body: AdminIssueCreateBody = {
        lotteryId: model.value.lotteryId,
        issueNo: model.value.issueNo,
        saleStartTime: model.value.saleStartTime || undefined,
        saleEndTime: model.value.saleEndTime || undefined,
        drawTime: model.value.drawTime || undefined,
        drawStatus: model.value.drawStatus,
        isCurrent: model.value.isCurrent,
        drawNumber: model.value.drawNumber || undefined,
        drawRemark: model.value.drawRemark || undefined
      };
      const { error } = await fetchAdminIssueCreate(body);
      if (!error) {
        window.$message?.success('期号创建成功');
        closeDrawer();
        emit('submitted');
      }
    } else if (props.operateType === 'edit' && props.rowData) {
      const body: AdminIssueUpdateBody = {
        saleStartTime: model.value.saleStartTime || undefined,
        saleEndTime: model.value.saleEndTime || undefined,
        drawTime: model.value.drawTime || undefined,
        drawStatus: model.value.drawStatus,
        bonusStatus: model.value.bonusStatus,
        isCurrent: model.value.isCurrent,
        isFinished: model.value.isFinished,
        drawNumber: model.value.drawNumber || undefined,
        drawRemark: model.value.drawRemark || undefined
      };
      const { error } = await fetchAdminIssueUpdate(props.rowData.issueId, body);
      if (!error) {
        window.$message?.success('期号更新成功');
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
        <NFormItem v-if="operateType === 'add'" label="彩种" path="lotteryId">
          <NSelect v-model:value="model.lotteryId" :options="lotteryOptions" placeholder="请选择彩种" />
        </NFormItem>
        <NFormItem v-if="operateType === 'add'" label="期号" path="issueNo">
          <NInput v-model:value="model.issueNo" placeholder="如 2026070" />
        </NFormItem>
        <NFormItem label="销售开始时间" path="saleStartTime">
          <NInput v-model:value="model.saleStartTime" placeholder="如 2026-07-10 09:00:00" />
        </NFormItem>
        <NFormItem label="销售结束时间" path="saleEndTime">
          <NInput v-model:value="model.saleEndTime" placeholder="如 2026-07-11 20:00:00" />
        </NFormItem>
        <NFormItem label="开奖时间" path="drawTime">
          <NInput v-model:value="model.drawTime" placeholder="如 2026-07-11 21:15:00" />
        </NFormItem>
        <NFormItem label="开奖状态" path="drawStatus">
          <NSelect v-model:value="model.drawStatus" :options="drawStatusOptions" placeholder="请选择开奖状态" />
        </NFormItem>
        <NFormItem label="派奖状态" path="bonusStatus">
          <NSelect v-model:value="model.bonusStatus" :options="bonusStatusOptions" placeholder="请选择派奖状态" />
        </NFormItem>
        <NFormItem label="是否当前期" path="isCurrent">
          <NSwitch v-model:value="model.isCurrent" />
        </NFormItem>
        <NFormItem label="是否完结" path="isFinished">
          <NSwitch v-model:value="model.isFinished" />
        </NFormItem>
        <NFormItem label="开奖号码" path="drawNumber">
          <NInput v-model:value="model.drawNumber" placeholder="如 01,05,12,18,25,30+07" />
        </NFormItem>
        <NFormItem label="备注" path="drawRemark">
          <NInput v-model:value="model.drawRemark" type="textarea" placeholder="可选备注" :rows="3" />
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
