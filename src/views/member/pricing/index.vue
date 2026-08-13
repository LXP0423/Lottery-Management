<script setup lang="tsx">
import { ref, computed } from 'vue';
import { fetchPricingModels, fetchDeletePricingModel } from '@/service/api/business';
import type { PricingModelDTO } from '@/service/api/business';
import { useTableOperate } from '@/hooks/common/table';
import PricingModelModal from './modules/pricing-model-modal.vue';

defineOptions({
  name: 'PricingModelPage'
});

const allData = ref<PricingModelDTO[]>([]);
const loading = ref(false);

async function getData() {
  loading.value = true;
  const { data, error } = await fetchPricingModels();
  if (!error) {
    allData.value = data || [];
  }
  loading.value = false;
}

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, onDeleted } = useTableOperate<PricingModelDTO>(
  allData,
  'modelId',
  getData
);

const categoryLabels: Record<string, string> = {
  shrink: '缩水',
  recommend: '智选',
  full: '全能'
};
const modeLabels: Record<string, string> = {
  fixed: '统一折扣',
  'step-count': '个数阶梯折扣',
  marginal: '边际递减折扣'
};

function coverageSummary(row: PricingModelDTO): string {
  if (!row.coverageLotteryIds) return '不限';
  try {
    const ids = JSON.parse(row.coverageLotteryIds) as number[];
    const names: Record<number, string> = {
      1: '双色球', 2: '3D', 3: '七乐彩', 4: '快8', 5: '大乐透', 6: '排列3', 7: '排列5', 8: '七星彩',
      14: '足球', 15: '篮球'
    };
    const labels = ids.map(id => names[id] || id);
    return labels.length > 3 ? `${labels.slice(0, 3).join('/')}...` : labels.join('/');
  } catch {
    return '-';
  }
}

function coverageFull(row: PricingModelDTO): string {
  if (!row.coverageLotteryIds) return '不限';
  try {
    const ids = JSON.parse(row.coverageLotteryIds) as number[];
    const names: Record<number, string> = {
      1: '双色球', 2: '3D', 3: '七乐彩', 4: '快8', 5: '大乐透', 6: '排列3', 7: '排列5', 8: '七星彩',
      14: '足球', 15: '篮球'
    };
    return ids.map(id => names[id] || id).join('、');
  } catch {
    return '-';
  }
}

function priceSummary(row: PricingModelDTO): string {
  if (!row.fixedPrices) return '-';
  try {
    const tiers = JSON.parse(row.fixedPrices);
    if (!Array.isArray(tiers) || tiers.length === 0) return '-';
    return tiers.map((t: { name?: string; days?: number; discount?: number; unitPrices?: Record<string, number>; price?: number }) => {
      const name = t.name || '?';
      const d = t.discount || 1;
      if (t.unitPrices && Object.keys(t.unitPrices).length > 0) {
        // 智选: 各彩种单价之和×折扣
        const sum = Object.entries(t.unitPrices).reduce((s, [, v]) => s + (Number(v) || 0), 0);
        return `${name}${Math.round(sum * d)}`;
      }
      // 缩水/全能: 固定价×折扣
      return `${name}${Math.round((t.price || 0) * d)}`;
    }).join('/');
  } catch {
    return '-';
  }
}

const columns = computed<NaiveUI.TableColumn<PricingModelDTO>[]>(() => [
  { key: 'modelName', title: '模型名称', align: 'center', width: 120, ellipsis: { tooltip: true } },
  {
    key: 'memberCategory',
    title: '类别',
    align: 'center',
    width: 70,
    render: row => <NTag size="small" bordered={false} type={row.memberCategory === 'shrink' ? 'info' : row.memberCategory === 'recommend' ? 'warning' : 'success'}>
      {categoryLabels[row.memberCategory] || row.memberCategory}
    </NTag>
  },
  {
    key: 'pricingMode',
    title: '定价方式',
    align: 'center',
    width: 110,
    ellipsis: { tooltip: true },
    render: row => modeLabels[row.pricingMode] || row.pricingMode
  },
  {
    key: 'coverage',
    title: '覆盖彩种',
    align: 'center',
    width: 140,
    ellipsis: { tooltip: true },
    render: row => coverageSummary(row)
  },
  {
    key: 'price',
    title: '价格预览',
    align: 'center',
    width: 140,
    ellipsis: { tooltip: true },
    render: row => priceSummary(row)
  },
  {
    key: 'sortOrder',
    title: '排序',
    align: 'center',
    width: 60
  },
  {
    key: 'isActive',
    title: '状态',
    align: 'center',
    width: 70,
    render: row => <NTag type={row.isActive ? 'success' : 'error'} size="small" bordered={false}>
      {row.isActive ? '启用' : '停用'}
    </NTag>
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 120,
    render: row => (
      <NSpace justify="center">
        <NButton size="small" type="primary" text onClick={() => handleEdit(row.modelId)}>编辑</NButton>
        <NPopconfirm onPositiveClick={() => handleDelete(row)}>
          {{ default: () => '确认删除？', trigger: () => <NButton size="small" type="error" text>删除</NButton> }}
        </NPopconfirm>
      </NSpace>
    )
  }
]);

async function handleDelete(row: PricingModelDTO) {
  const { error } = await fetchDeletePricingModel(row.modelId);
  if (!error) {
    window.$message?.success('删除成功');
    onDeleted();
  }
}

getData();
</script>

<template>
  <div class="flex-col-stretch gap-4 p-4">
    <NCard title="定价模型管理" :bordered="false">
      <template #header-extra>
        <NButton type="primary" @click="handleAdd()">
          <template #icon>
            <icon-mdi-plus />
          </template>
          新增模型
        </NButton>
      </template>
      <NDataTable :columns="columns" :data="allData" :loading="loading" flex-height style="height: calc(100vh - 220px)" />
    </NCard>

    <PricingModelModal v-model:visible="drawerVisible" :operate-type="operateType" :row-data="editingData"
      @submitted="getData" />
  </div>
</template>
