<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import { fetchCreatePricingModel, fetchUpdatePricingModel } from '@/service/api/business';
import type { PricingModelDTO, PricingModelFormData } from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({ name: 'PricingModelModal' });

interface Props {
  operateType: 'add' | 'edit';
  rowData?: PricingModelDTO | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{ (e: 'submitted'): void }>();
const visible = defineModel<boolean>('visible', { default: false });
const { formRef, validate, restoreValidation } = useNaiveForm();
const { defaultRequiredRule } = useFormRules();

const title = computed(() => (props.operateType === 'add' ? '新增定价模型' : '编辑定价模型'));

// ===== 选项 =====
const categoryOptions = [
  { label: '缩水会员（数字彩缩水功能）', value: 'shrink' },
  { label: '智选会员（看当期方案方向）', value: 'recommend' },
  { label: '全能会员（缩水+全彩种方案）', value: 'full' }
];
const pricingModes = [
  { value: 'fixed', label: '统一折扣', desc: '每个周期档位统一一个折扣率，所有彩种同折扣' },
  { value: 'step-count', label: '个数阶梯折扣', desc: '按购买彩种个数分档，选越多整体折扣越大' },
  { value: 'marginal', label: '边际递减折扣', desc: '每多买一个彩种，该彩种折扣递减（第1个原价、第2个8折…）' }
];
const lotteryOptions = [
  { label: '双色球', value: 1 }, { label: '福彩3D', value: 2 }, { label: '七乐彩', value: 3 },
  { label: '快乐8', value: 4 }, { label: '大乐透', value: 5 }, { label: '排列3', value: 6 },
  { label: '排列5', value: 7 }, { label: '七星彩', value: 8 },
  { label: '竞彩足球', value: 14 }, { label: '竞彩篮球', value: 15 }
];
const lotteryNames: Record<number, string> = {
  1: '双色球', 2: '福彩3D', 3: '七乐彩', 4: '快乐8', 5: '大乐透', 6: '排列3', 7: '排列5', 8: '七星彩',
  14: '竞彩足球', 15: '竞彩篮球'
};

// 是否按彩种个数算(step-count/marginal)
const isCountMode = computed(() => ['step-count', 'marginal'].includes(model.value.pricingMode));

// ===== 折扣配置 =====
interface DiscountStep { count: number; discount: number | null; }
interface StepCountStep { minCount: number; discount: number | null; }
const marginalSteps = ref<DiscountStep[]>([]);
const stepCountSteps = ref<StepCountStep[]>([]);

// 周期档位: 每个档位有 name/days/discount + 独立的彩种单价表
interface FixedTier {
  name: string;
  price: number | null;          // 固定价格(缩水/全能用)
  days: number | null;
  discount: number | null;
  unitPrices: Record<number, number>; // 各彩种单价(智选用)
  _expanded?: boolean;
}
const fixedTiers = ref<FixedTier[]>([]);

// 统一折扣率(批量设到所有档位)
const uniformDiscount = ref<number | null>(null);

// 覆盖彩种
const coverageIds = computed<number[]>({
  get: () => { try { return JSON.parse(model.value.coverageLotteryIds || '[]'); } catch { return []; } },
  set: (v) => { model.value.coverageLotteryIds = JSON.stringify(v); }
});

// 基础定价需要选彩种(要用单价表算折扣价); 个数模式也需要; 缩水/全能不需要
const needsCoverage = computed(() => model.value.memberCategory === 'recommend');

// 统一设置折扣: 改输入框时批量覆盖所有档位
function applyUniformDiscount(val: number | null) {
  if (val !== null && val > 0) {
    fixedTiers.value.forEach(t => { t.discount = val; });
  }
}

// 档位删除后重新排序

const model = ref(createDefaultModel());

function createDefaultModel(): PricingModelFormData {
  return {
    modelName: '', memberCategory: 'recommend', scope: 'digit', pricingMode: 'fixed',
    coverageLotteryIds: null, unitPrices: null, discountConfig: null,
    periodMultipliers: '{"week":0.3,"month":1.0,"quarter":2.7,"year":9.6}',
    fixedPrices: null, isActive: true, sortOrder: 0
  };
}

function loadConfig() {
  const m = model.value;
  // 个数模式折扣(从小数转几折: 0.9→9)
  try {
    if (m.pricingMode === 'marginal' && m.discountConfig) {
      const raw = JSON.parse(m.discountConfig);
      const maxTiers = coverageIds.value.length || 8;
      marginalSteps.value = raw.slice(0, maxTiers).map((s: { count: number; discount: number }) => ({ count: s.count, discount: s.discount > 1 ? s.discount : s.discount * 10 }));
    } else {
      const maxTiers = coverageIds.value.length || 8;
      marginalSteps.value = Array.from({ length: Math.min(3, maxTiers) }, (_, i) => ({ count: i + 1, discount: null }));
    }
    if (m.pricingMode === 'step-count' && m.discountConfig) {
      const raw = JSON.parse(m.discountConfig);
      stepCountSteps.value = raw.map((s: { minCount: number; discount: number }) => ({ minCount: s.minCount, discount: s.discount > 1 ? s.discount : s.discount * 10 }));
    } else stepCountSteps.value = [{ minCount: 2, discount: null }];
  } catch { /* 默认 */ }
  // 周期档位(每档含自己的彩种单价表)
  try {
    if (m.fixedPrices) {
      const parsed = JSON.parse(m.fixedPrices);
      if (Array.isArray(parsed)) {
        fixedTiers.value = parsed.map((t: Record<string, unknown>) => {
          let d = Number(t.discount) || 0;
          if (d > 0 && d <= 1) d = d * 10; // 小数→几折
          return {
            name: String(t.name || ''),
            price: Number(t.price) || null,
            days: Number(t.days) || null,
            discount: d || null,
            unitPrices: (t.unitPrices as Record<number, number>) || {},
            _expanded: false
          };
        });
      } else {
        fixedTiers.value = [];
      }
    } else fixedTiers.value = [];
  } catch { fixedTiers.value = []; }
}

function saveConfig() {
  const m = model.value;
  // 个数模式折扣(几折转小数存库: 9→0.9)
  if (m.pricingMode === 'marginal')
    m.discountConfig = JSON.stringify(marginalSteps.value.map(s => ({ count: s.count, discount: s.discount ? s.discount / 10 : 1 })));
  else if (m.pricingMode === 'step-count')
    m.discountConfig = JSON.stringify(stepCountSteps.value.map(s => ({ minCount: s.minCount, discount: s.discount ? s.discount / 10 : 1 })));
  else m.discountConfig = null;
  // 周期档位(每档含自己的彩种单价表, 几折转小数)
  m.fixedPrices = JSON.stringify(fixedTiers.value.map(t => ({
    name: t.name, price: t.price || 0, days: t.days || 0,
    discount: t.discount ? t.discount / 10 : 1,
    unitPrices: t.unitPrices || {}
  })));
  m.unitPrices = null; // 单价表不再全局
}

function handleModeChange(mode: string | null) {
  const m = mode || '';
  const maxTiers = coverageIds.value.length || 8;
  if (m === 'marginal') marginalSteps.value = Array.from({ length: Math.min(3, maxTiers) }, (_, i) => ({ count: i + 1, discount: null }));
  if (m === 'step-count') stepCountSteps.value = [{ minCount: 2, discount: null }];
  // 所有模式都需要周期档位
  if (fixedTiers.value.length === 0) fixedTiers.value = [{ name: '', price: null, days: null, discount: null, unitPrices: {}, _expanded: false }];
}

// 价格预览
const pricePreview = computed(() => {
  const m = model.value;
  if (fixedTiers.value.length === 0) return '请添加档位';
  const d = (t: FixedTier) => (t.discount ? t.discount / 10 : 1);
  // 智选: unitPrices 之和×折扣；缩水/全能: 固定价×折扣
  return fixedTiers.value.map(t => {
    const hasUnits = t.unitPrices && Object.keys(t.unitPrices).length > 0;
    const sum = hasUnits
      ? Object.entries(t.unitPrices).reduce((s, [k, v]) => k !== '_total' ? s + (Number(v) || 0) : s, 0)
      : (t.price || 0);
    const price = Math.round(sum * d(t));
    return `${t.name || '?'}¥${price}/${t.days || '?'}天`;
  }).join(' / ');
});

const rules = { modelName: defaultRequiredRule };

function handleInitModel() {
  model.value = createDefaultModel();
  if (props.operateType === 'edit' && props.rowData) {
    Object.assign(model.value, jsonClone(props.rowData));
  }
  loadConfig();
}

async function handleSubmit() {
  await validate();
  saveConfig();
  if (props.operateType === 'edit' && props.rowData) {
    const { error } = await fetchUpdatePricingModel(props.rowData.modelId, model.value);
    if (!error) { window.$message?.success('更新成功'); visible.value = false; emit('submitted'); }
  } else {
    const { error } = await fetchCreatePricingModel(model.value);
    if (!error) { window.$message?.success('创建成功'); visible.value = false; emit('submitted'); }
  }
}

watch(visible, () => { if (visible.value) { handleInitModel(); restoreValidation(); } });
</script>

<template>
  <NModal v-model:show="visible" preset="card" :title="title" :bordered="false" :mask-closable="false" style="width: 720px">
    <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="90">

      <!-- 定价方式(置顶) -->
      <div class="mb-4 rounded-8px p-3" style="background: rgba(24, 160, 88, 0.06)">
        <div class="mb-2 text-14px font-bold">定价方式</div>
        <NRadioGroup v-model:value="model.pricingMode" class="flex flex-col gap-2" @update:value="(v: string) => handleModeChange(v)">
          <div v-for="mode in pricingModes" :key="mode.value" class="flex items-center gap-2">
            <NRadio :value="mode.value" />
            <div class="flex flex-col">
              <span class="text-13px font-medium">{{ mode.label }}</span>
              <span class="text-12px opacity-60">{{ mode.desc }}</span>
            </div>
          </div>
        </NRadioGroup>
      </div>

      <NFormItem label="模型名称" path="modelName">
        <NInput v-model:value="model.modelName" placeholder="如 智选-数字彩" />
      </NFormItem>
      <NFormItem label="会员类别">
        <NSelect v-model:value="model.memberCategory" :options="categoryOptions" />
      </NFormItem>

      <!-- 覆盖彩种(智选会员才需要) -->
      <NFormItem v-if="needsCoverage" label="覆盖彩种">
        <NSelect v-model:value="coverageIds" :options="lotteryOptions" multiple placeholder="选择覆盖的彩种" />
      </NFormItem>

      <!-- ===== 周期档位(三种模式通用) ===== -->
      <NFormItem label="周期档位">
        <div class="flex flex-col gap-2 w-full">
          <!-- 档位列表 -->
          <div v-for="(tier, idx) in fixedTiers" :key="idx" class="rounded-6px" style="background: rgba(0,0,0,0.02)">
            <!-- 档位行 -->
            <div class="flex items-center gap-1 px-2 py-1.5">
              <NInput v-model:value="tier.name" placeholder="档位名" size="small" style="width: 110px" />
              <!-- 缩水/全能: 直接填价格 -->
              <template v-if="!needsCoverage">
                <NInputNumber v-model:value="tier.price" :min="0" :precision="0" size="small" style="width: 110px" placeholder="价格" :show-button="false" />
              </template>
              <NInputNumber v-model:value="tier.discount" :min="0" :max="10" :step="0.5" :precision="1" size="small" style="width: 100px" placeholder="折" :show-button="false" />
              <NInputNumber v-model:value="tier.days" :min="0" :precision="0" size="small" style="width: 100px" placeholder="天数" :show-button="false" />
              <!-- 智选会员: 彩种单价展开按钮(放叉叉前面) -->
              <template v-if="needsCoverage">
                <NButton size="small" quaternary @click="tier._expanded = !tier._expanded">
                  <icon-mdi-chevron-down v-if="tier._expanded" />
                  <icon-mdi-chevron-right v-else />
                  彩种单价
                </NButton>
              </template>
              <NButton size="small" quaternary type="error" @click="fixedTiers.splice(idx, 1)">
                <icon-mdi-close />
              </NButton>
            </div>
            <!-- 展开后: 该档位的彩种单价表 -->
            <div v-if="tier._expanded && needsCoverage" class="px-3 pb-3">
              <div v-if="coverageIds.length === 0" class="text-12px opacity-50">请先选择覆盖彩种</div>
              <template v-else>
                <!-- 统一设价快捷 -->
                <div class="flex items-center gap-2 mb-2">
                  <span class="text-12px whitespace-nowrap opacity-60">统一设价</span>
                  <NInputNumber :value="null" :min="0" :precision="0" size="small" style="width: 90px" placeholder="价格" :show-button="false"
                    @update:value="(v: number | null) => { if (v !== null) coverageIds.forEach(id => { tier.unitPrices[id] = v; }); }" />
                  <span class="text-11px opacity-40">填了即全部设同价</span>
                </div>
                <!-- 各彩种单价 -->
                <div class="flex flex-wrap gap-3">
                  <div v-for="id in coverageIds" :key="id" class="flex items-center gap-1">
                    <span class="text-12px whitespace-nowrap">{{ lotteryNames[id] }}</span>
                    <NInputNumber v-model:value="tier.unitPrices[id]" :min="0" :precision="0" size="small" style="width: 90px" placeholder="单价" :show-button="false" />
                  </div>
                </div>
              </template>
            </div>
          </div>
          <NButton size="small" dashed @click="fixedTiers.push({ name: '', price: null, days: null, discount: null, unitPrices: {}, _expanded: false })">
            添加档位
          </NButton>
        </div>
      </NFormItem>

      <!-- ===== 定价方式专属规则(周期档位下方) ===== -->
      <!-- 基础定价: 统一折扣 -->
      <NFormItem v-if="model.pricingMode === 'fixed' && coverageIds.length > 0" label="统一折扣">
        <div class="flex items-center gap-2 w-full">
          <NInputNumber v-model:value="uniformDiscount" :min="1" :max="10" :step="0.5" :precision="1" placeholder="留空=各自设" style="width: 150px" :show-button="false" @update:value="applyUniformDiscount" />
          <span class="text-12px opacity-60">折（填9=所有档位统一9折）</span>
        </div>
      </NFormItem>

      <!-- 按个数阶梯 -->
      <NFormItem v-if="model.pricingMode === 'step-count'" label="阶梯规则">
        <div class="flex flex-col gap-2 w-full">
          <div v-for="(step, idx) in stepCountSteps" :key="idx" class="flex items-center gap-2">
            <span class="whitespace-nowrap">满</span>
            <NInputNumber v-model:value="step.minCount" :min="1" :precision="0" style="width: 80px" :show-button="false" />
            <span class="whitespace-nowrap">个打</span>
            <NInputNumber v-model:value="step.discount" :min="1" :max="10" :step="0.5" :precision="1" style="width: 100px" placeholder="折" :show-button="false" />
            <span class="whitespace-nowrap">折</span>
            <NButton size="small" quaternary type="error" @click="stepCountSteps.splice(idx, 1)">删除</NButton>
          </div>
          <NButton size="small" dashed @click="stepCountSteps.push({ minCount: (stepCountSteps.at(-1)?.minCount || 1) + 1, discount: null })">添加档位</NButton>
        </div>
      </NFormItem>

      <!-- 每彩种边际递减 -->
      <NFormItem v-if="model.pricingMode === 'marginal'" label="递减规则">
        <div class="flex flex-col gap-2 w-full">
          <span class="text-11px opacity-50">第N个彩种打第N档折（如第1个原价、第2个8折…），最多{{ coverageIds.length || 8 }}档</span>
          <div v-for="(step, idx) in marginalSteps" :key="idx" class="flex items-center gap-2">
            <span class="whitespace-nowrap">第{{ step.count }}个</span>
            <NInputNumber v-model:value="step.discount" :min="1" :max="10" :step="0.5" :precision="1" style="width: 100px" placeholder="折" :show-button="false" />
            <span class="whitespace-nowrap">折</span>
            <NButton size="small" quaternary type="error" @click="marginalSteps.splice(idx, 1)">删除</NButton>
          </div>
          <NButton v-if="marginalSteps.length < (coverageIds.length || 8)" size="small" dashed @click="marginalSteps.push({ count: (marginalSteps.at(-1)?.count || 0) + 1, discount: null })">添加档位</NButton>
        </div>
      </NFormItem>

      <!-- 价格预览 -->
      <NFormItem label="价格预览">
        <div class="w-full rounded-6px px-3 py-2" style="background: rgba(24, 160, 88, 0.06)">
          <span class="text-13px font-bold" style="color: #18a058">{{ pricePreview }}</span>
        </div>
      </NFormItem>

      <div class="grid grid-cols-2 gap-x-4">
        <NFormItem label="排序">
          <NInputNumber v-model:value="model.sortOrder" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="启用">
          <NSwitch v-model:value="model.isActive" />
        </NFormItem>
      </div>

    </NForm>

    <template #footer>
      <NSpace justify="end" :size="16">
        <NButton @click="visible = false">取消</NButton>
        <NButton type="primary" @click="handleSubmit">确认</NButton>
      </NSpace>
    </template>
  </NModal>
</template>
