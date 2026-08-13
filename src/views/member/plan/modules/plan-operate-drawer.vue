<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import { fetchCreateMemberPlan, fetchUpdateMemberPlan } from '@/service/api/business';
import type { MemberPlanDTO, MemberPlanFormData } from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'PlanOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: MemberPlanDTO | null;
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
    add: '新增套餐',
    edit: '编辑套餐'
  };
  return titles[props.operateType];
});

// ===== 选项 =====

// 会员类型（1=缩水, 2=智选, 3=全能）
const memberTypeOptions = [
  { label: '缩水会员', value: 1 },
  { label: '智选会员', value: 2 },
  { label: '全能会员', value: 3 }
];

// 套餐分类
const planCategoryOptions = [
  { label: '缩水', value: 'shrink' },
  { label: '智选', value: 'recommend' },
  { label: '全彩种', value: 'full' }
];

// 套餐类型/周期（1=月卡, 2=周卡, 3=季卡, 4=年卡）
const planTypeOptions = [
  { label: '月卡', value: 1 },
  { label: '周卡', value: 2 },
  { label: '季卡', value: 3 },
  { label: '年卡', value: 4 }
];

// 周期倍数(折扣体系下: 该周期价格 = 月价 × 倍数)
const periodMultipliers: Record<number, number> = {
  1: 1.0, // 月卡
  2: 0.3, // 周卡
  3: 2.7, // 季卡
  4: 9.6 // 年卡
};

// 可选彩种(数字彩1-8 + 竞彩足球14 + 竞彩篮球15)
const lotteryOptions = [
  { label: '双色球', value: 1 },
  { label: '福彩3D', value: 2 },
  { label: '七乐彩', value: 3 },
  { label: '快乐8', value: 4 },
  { label: '大乐透', value: 5 },
  { label: '排列3', value: 6 },
  { label: '排列5', value: 7 },
  { label: '七星彩', value: 8 },
  { label: '竞彩足球', value: 14 },
  { label: '竞彩篮球', value: 15 }
];

// ===== 定价体系(核心, 置顶) =====
// 四种定价模式, 未来可扩展:
// 1. uniform     统一折扣: 所有彩种总价 × 一个折扣率
// 2. step-count  按个数阶梯: 选N个彩种套对应档位折扣(整体)
// 3. marginal    每彩种边际: 第N个彩种打第N档折(逐个递减)
// 4. fixed       固定价: 套餐直接定一个固定价格
const pricingModes = [
  { value: 'uniform', label: '统一折扣', desc: '所有彩种总价 × 一个折扣率' },
  { value: 'step-count', label: '按个数阶梯', desc: '选N个彩种套对应档位折扣(整体)' },
  { value: 'marginal', label: '每彩种边际递减', desc: '第N个彩种打第N档折(逐个递减)' },
  { value: 'fixed', label: '固定价', desc: '套餐直接定一个固定价格' }
];

// 是否折扣类体系(非固定价) — 折扣类周期价=月价×倍数, 固定价周期价=直接填
const isDiscountMode = computed(() => ['uniform', 'step-count', 'marginal'].includes(model.value.discountMode || ''));

// 当前体系说明
const currentModeDesc = computed(
  () => pricingModes.find(m => m.value === model.value.discountMode)?.desc || ''
);

// ===== 折扣配置状态(按体系) =====
// 边际递减档位: [{count, discount}]
interface DiscountStep {
  count: number;
  discount: number;
}
const marginalSteps = ref<DiscountStep[]>([]);

// 按个数阶梯档位: [{minCount, discount}]
interface StepCountStep {
  minCount: number;
  discount: number;
}
const stepCountSteps = ref<StepCountStep[]>([]);

// 统一折扣率
const uniformDiscount = ref<number>(0.8);

const model = ref(createDefaultModel());

function createDefaultModel(): MemberPlanFormData {
  return {
    planName: '',
    planType: 1,
    memberType: 1,
    durationDays: 30,
    price: 0,
    discountRate: 1,
    benefits: null,
    planDescription: null,
    isActive: true,
    planCategory: 'shrink',
    coverageLotteryIds: null,
    discountMode: 'uniform',
    discountConfig: null,
    sortOrder: 0
  };
}

// 覆盖彩种多选: CoverageLotteryIds JSON → number[] 双向转换
const coverageIds = computed({
  get: () => {
    try {
      return JSON.parse(model.value.coverageLotteryIds || '[]') as number[];
    } catch {
      return [];
    }
  },
  set: (val: number[]) => {
    model.value.coverageLotteryIds = JSON.stringify(val);
  }
});

// 折扣体系下: 本周期价格预览 = 月价 × 周期倍数
const periodPricePreview = computed(() => {
  if (!isDiscountMode.value) return 0;
  const month = Number(model.value.price) || 0;
  return Math.round(month * (periodMultipliers[model.value.planType] ?? 1));
});

// 按当前定价模式加载折扣配置
function loadDiscountConfig() {
  const config = model.value.discountConfig;
  const mode = model.value.discountMode;
  try {
    if (mode === 'marginal' && config) {
      marginalSteps.value = JSON.parse(config);
      if (marginalSteps.value.length === 0) marginalSteps.value = [{ count: 1, discount: 1 }];
    } else if (mode === 'step-count' && config) {
      stepCountSteps.value = JSON.parse(config);
      if (stepCountSteps.value.length === 0) stepCountSteps.value = [{ minCount: 2, discount: 0.95 }];
    } else if (mode === 'uniform' && config) {
      uniformDiscount.value = JSON.parse(config).discount ?? 0.8;
    }
  } catch {
    if (mode === 'marginal') marginalSteps.value = [{ count: 1, discount: 1 }];
    if (mode === 'step-count') stepCountSteps.value = [{ minCount: 2, discount: 0.95 }];
    if (mode === 'uniform') uniformDiscount.value = 0.8;
  }
}

// 按当前定价模式保存折扣配置
function saveDiscountConfig() {
  const mode = model.value.discountMode;
  if (mode === 'marginal') {
    model.value.discountConfig = JSON.stringify(marginalSteps.value);
  } else if (mode === 'step-count') {
    model.value.discountConfig = JSON.stringify(stepCountSteps.value);
  } else if (mode === 'uniform') {
    model.value.discountConfig = JSON.stringify({ discount: uniformDiscount.value });
  } else {
    model.value.discountConfig = null;
  }
}

// 切换定价体系时重置对应配置默认值
function handleModeChange(mode: string | null) {
  const m = mode || '';
  if (m === 'marginal') marginalSteps.value = [{ count: 1, discount: 1 }];
  if (m === 'step-count') stepCountSteps.value = [{ minCount: 2, discount: 0.95 }];
  if (m === 'uniform') uniformDiscount.value = 0.8;
}

// 添加档位
function addMarginalStep() {
  const next = marginalSteps.value.length > 0 ? marginalSteps.value[marginalSteps.value.length - 1].count + 1 : 1;
  marginalSteps.value.push({ count: next, discount: 0.7 });
}
function addStepCountStep() {
  const next = stepCountSteps.value.length > 0 ? stepCountSteps.value[stepCountSteps.value.length - 1].minCount + 1 : 2;
  stepCountSteps.value.push({ minCount: next, discount: 0.85 });
}

type RuleKey = Extract<keyof MemberPlanFormData, 'planName' | 'planType' | 'memberType' | 'durationDays' | 'price'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  planName: defaultRequiredRule,
  planType: defaultRequiredRule,
  memberType: defaultRequiredRule,
  durationDays: defaultRequiredRule,
  price: defaultRequiredRule
};

/** 当前编辑的套餐ID */
const editPlanId = computed(() => props.rowData?.planId);

const isEdit = computed(() => props.operateType === 'edit');

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    Object.assign(model.value, jsonClone(props.rowData));
  }
  loadDiscountConfig();
}

function closeModal() {
  visible.value = false;
}

async function handleSubmit() {
  await validate();
  saveDiscountConfig();
  if (isEdit.value && editPlanId.value !== undefined) {
    const { error } = await fetchUpdateMemberPlan(editPlanId.value, model.value);
    if (!error) {
      window.$message?.success('套餐更新成功');
      closeModal();
      emit('submitted');
    }
  } else {
    const { error } = await fetchCreateMemberPlan(model.value);
    if (!error) {
      window.$message?.success('套餐创建成功');
      closeModal();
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
  <NModal
    v-model:show="visible"
    preset="card"
    :title="title"
    :bordered="false"
    :mask-closable="false"
    style="width: 640px"
  >
    <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="90">
      <!-- ===== 定价体系(置顶核心) ===== -->
      <div class="mb-4 rounded-8px p-3" style="background: rgba(24, 160, 88, 0.06)">
        <div class="mb-2 text-14px font-bold">定价体系</div>
        <NRadioGroup v-model:value="model.discountMode" class="flex flex-col gap-2" @update:value="(val: string) => handleModeChange(val)">
          <div v-for="mode in pricingModes" :key="mode.value" class="flex items-center gap-2">
            <NRadio :value="mode.value" />
            <div class="flex flex-col">
              <span class="text-13px font-medium">{{ mode.label }}</span>
              <span class="text-12px" style="color: rgba(128, 128, 128, 0.75)">{{ mode.desc }}</span>
            </div>
          </div>
        </NRadioGroup>
      </div>

      <!-- ===== 基础信息 ===== -->
      <NFormItem label="套餐名称" path="planName">
        <NInput v-model:value="model.planName" placeholder="请输入套餐名称" />
      </NFormItem>
      <div class="grid grid-cols-2 gap-x-4">
        <NFormItem label="套餐分类" path="planCategory">
          <NSelect v-model:value="model.planCategory" :options="planCategoryOptions" placeholder="请选择分类" />
        </NFormItem>
        <NFormItem label="会员类型" path="memberType">
          <NSelect v-model:value="model.memberType" :options="memberTypeOptions" placeholder="请选择会员类型" />
        </NFormItem>
      </div>

      <!-- ===== 折扣配置(按定价体系动态) ===== -->
      <!-- 体系1: 统一折扣 -->
      <template v-if="model.discountMode === 'uniform'">
        <NFormItem label="统一折扣">
          <NInputNumber v-model:value="uniformDiscount" :min="0.1" :max="1" :step="0.05" :precision="2" style="width: 100%">
            <template #suffix>折</template>
          </NInputNumber>
        </NFormItem>
      </template>

      <!-- 体系2: 按个数阶梯 -->
      <template v-if="model.discountMode === 'step-count'">
        <NFormItem label="阶梯规则">
          <div class="flex flex-col gap-2 w-full">
            <div v-for="(step, idx) in stepCountSteps" :key="idx" class="flex items-center gap-2">
              <span class="text-14px whitespace-nowrap">满</span>
              <NInputNumber v-model:value="step.minCount" :min="1" :precision="0" style="width: 60px" />
              <span class="text-14px whitespace-nowrap">个打</span>
              <NInputNumber v-model:value="step.discount" :min="0.1" :max="1" :step="0.05" :precision="2" style="width: 80px" />
              <span class="text-14px whitespace-nowrap">折</span>
              <NButton size="small" quaternary type="error" @click="stepCountSteps.splice(idx, 1)">删除</NButton>
            </div>
            <NButton size="small" dashed @click="addStepCountStep">添加档位</NButton>
          </div>
        </NFormItem>
      </template>

      <!-- 体系3: 每彩种边际递减 -->
      <template v-if="model.discountMode === 'marginal'">
        <NFormItem label="递减档位">
          <div class="flex flex-col gap-2 w-full">
            <div v-for="(step, idx) in marginalSteps" :key="idx" class="flex items-center gap-2">
              <span class="text-14px whitespace-nowrap">第{{ step.count }}个</span>
              <NInputNumber v-model:value="step.discount" :min="0.1" :max="1" :step="0.05" :precision="2" style="width: 80px" />
              <span class="text-14px whitespace-nowrap">折</span>
              <NButton size="small" quaternary type="error" @click="marginalSteps.splice(idx, 1)">删除</NButton>
            </div>
            <NButton size="small" dashed @click="addMarginalStep">添加档位</NButton>
          </div>
        </NFormItem>
      </template>

      <!-- ===== 周期与价格(按定价体系不同) ===== -->
      <div class="grid grid-cols-2 gap-x-4">
        <!-- 折扣类体系: 套餐类型=周期, 价格=月价, 周期价自动×倍数 -->
        <template v-if="isDiscountMode">
          <NFormItem label="套餐类型" path="planType">
            <NSelect v-model:value="model.planType" :options="planTypeOptions" placeholder="请选择周期" />
          </NFormItem>
          <NFormItem label="月卡价格" path="price">
            <NInputNumber v-model:value="model.price" placeholder="月卡基准价" :min="0" :precision="2" style="width: 100%" />
          </NFormItem>
          <NFormItem label="本周期价格">
            <div class="flex items-center gap-2">
              <span class="text-16px font-bold" style="color: #18a058">¥{{ periodPricePreview }}</span>
              <span class="text-12px" style="color: rgba(128,128,128,0.75)">
                = 月价 × {{ periodMultipliers[model.planType] }}
              </span>
            </div>
          </NFormItem>
          <NFormItem label="时长(天)" path="durationDays">
            <NInputNumber v-model:value="model.durationDays" placeholder="时长天数" :min="1" style="width: 100%" />
          </NFormItem>
        </template>

        <!-- 固定价体系: 套餐类型=周期, 价格直接填该周期价 -->
        <template v-else>
          <NFormItem label="套餐类型" path="planType">
            <NSelect v-model:value="model.planType" :options="planTypeOptions" placeholder="请选择周期" />
          </NFormItem>
          <NFormItem label="周期价格" path="price">
            <NInputNumber v-model:value="model.price" placeholder="该周期直接价格" :min="0" :precision="2" style="width: 100%" />
          </NFormItem>
          <NFormItem label="时长(天)" path="durationDays">
            <NInputNumber v-model:value="model.durationDays" placeholder="时长天数" :min="1" style="width: 100%" />
          </NFormItem>
        </template>
      </div>

      <!-- ===== 覆盖彩种(缩水会员不需要) ===== -->
      <NFormItem v-if="model.planCategory !== 'shrink'" label="覆盖彩种" path="coverageLotteryIds">
        <NSelect v-model:value="coverageIds" :options="lotteryOptions" multiple placeholder="选择覆盖的彩种" />
      </NFormItem>

      <!-- ===== 其他 ===== -->
      <div class="grid grid-cols-2 gap-x-4">
        <NFormItem label="排序" path="sortOrder">
          <NInputNumber v-model:value="model.sortOrder" placeholder="越小越靠前" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="是否激活" path="isActive">
          <NSwitch v-model:value="model.isActive" />
        </NFormItem>
      </div>
      <NFormItem label="权益说明" path="benefits">
        <NInput v-model:value="model.benefits" type="textarea" placeholder="请输入权益说明" :rows="2" />
      </NFormItem>
      <NFormItem label="描述" path="planDescription">
        <NInput v-model:value="model.planDescription" type="textarea" placeholder="请输入套餐描述" :rows="3" />
      </NFormItem>
    </NForm>

    <template #footer>
      <NSpace :size="16">
        <NButton @click="closeModal">取消</NButton>
        <NButton type="primary" @click="handleSubmit">确认</NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped></style>
