<script setup lang="tsx">
import { onMounted, ref, computed } from 'vue';
import { NButton, NPopconfirm, NTag } from 'naive-ui';
import {
  fetchMemberPlans,
  fetchDeleteMemberPlan,
  type MemberPlanDTO
} from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useTableOperate } from '@/hooks/common/table';
import PlanOperateDrawer from './modules/plan-operate-drawer.vue';
import PlanSearch from './modules/plan-search.vue';

defineOptions({
  name: 'MemberPlan'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type PlanSearchParams = {
  memberType: number | null;
  planType: number | null;
  isActive: number | null;
};

const searchParams = ref<PlanSearchParams>({
  memberType: null,
  planType: null,
  isActive: null
});

// ===================== 常量映射 =====================

const memberTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '数字彩', type: 'info' },
  2: { label: '竞彩', type: 'warning' }
};

const planTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '月卡', type: 'info' },
  2: { label: '周卡', type: 'success' },
  3: { label: '季卡', type: 'warning' },
  4: { label: '年卡', type: 'error' }
};

function formatMoney(amount: number) {
  return amount.toLocaleString();
}

// ===================== 数据加载 =====================

const loading = ref(false);
const allData = ref<MemberPlanDTO[]>([]);

// 前端过滤后的数据
const filteredData = computed(() => {
  return allData.value.filter(item => {
    if (searchParams.value.memberType !== null && item.memberType !== searchParams.value.memberType) return false;
    if (searchParams.value.planType !== null && item.planType !== searchParams.value.planType) return false;
    if (searchParams.value.isActive !== null) {
      const target = searchParams.value.isActive === 1;
      if (item.isActive !== target) return false;
    }
    return true;
  });
});

async function getData() {
  loading.value = true;
  try {
    const { data, error } = await fetchMemberPlans();
    if (!error && data) {
      allData.value = data;
    } else {
      allData.value = [];
    }
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  // 前端过滤，computed 自动响应
}

function handleReset() {
  searchParams.value = { memberType: null, planType: null, isActive: null };
}

// ===================== 操作 =====================

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, onDeleted } = useTableOperate<MemberPlanDTO>(
  filteredData,
  'planId',
  getData
);

async function handleDelete(row: MemberPlanDTO) {
  const { error } = await fetchDeleteMemberPlan(row.planId);
  if (!error) {
    window.$message?.success('删除成功');
    await getData();
  }
}

async function handleSubmitted() {
  await getData();
}

// ===================== 列定义 =====================

const columns = computed<NaiveUI.TableColumn<MemberPlanDTO>[]>(() => [
  { key: 'planName', title: '套餐名称', align: 'center', minWidth: 120, ellipsis: { tooltip: true } },
  {
    key: 'planCategory',
    title: '分类',
    align: 'center',
    width: 80,
    render: (row) => {
      const cat = row.planCategory;
      const label = cat === 'shrink' ? '缩水' : cat === 'recommend' ? '智选' : cat === 'full' ? '全彩种' : '-';
      const type = cat === 'shrink' ? 'info' : cat === 'recommend' ? 'warning' : cat === 'full' ? 'success' : 'default';
      return <NTag type={type as NaiveUI.ThemeColor} size="small" bordered={false}>{label}</NTag>;
    }
  },
  {
    key: 'memberType',
    title: '会员类型',
    align: 'center',
    width: 100,
    render: (row) => {
      const t = memberTypeMap[row.memberType] || { label: row.memberTypeName || '未知', type: 'default' as NaiveUI.ThemeColor };
      return <NTag type={t.type} size="small" bordered={false}>{t.label}</NTag>;
    }
  },
  {
    key: 'planType',
    title: '套餐类型',
    align: 'center',
    width: 100,
    render: (row) => {
      const t = planTypeMap[row.planType] || { label: row.planTypeName || '未知', type: 'default' as NaiveUI.ThemeColor };
      return <NTag type={t.type} size="small" bordered={false}>{t.label}</NTag>;
    }
  },
  {
    key: 'durationDays',
    title: '时长',
    align: 'center',
    width: 80,
    render: (row) => `${row.durationDays}天`
  },
  {
    key: 'price',
    title: '价格',
    align: 'right',
    width: 110,
    render: (row) => `${formatMoney(row.price)} 智币`
  },
  {
    key: 'planDescription',
    title: '描述',
    align: 'center',
    minWidth: 120,
    ellipsis: { tooltip: true },
    render: (row) => row.planDescription || '-'
  },
  {
    key: 'isActive',
    title: '状态',
    align: 'center',
    width: 80,
    render: (row) => (
      <NTag type={row.isActive ? 'success' : 'error'} size="small" bordered={false}>
        {row.isActive ? '激活' : '停用'}
      </NTag>
    )
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 140,
    fixed: 'right',
    render: (row) => (
      <div class="flex-center gap-8px">
        <NButton type="primary" ghost size="small" onClick={() => handleEdit(row.planId)}>编辑</NButton>
        <NPopconfirm onPositiveClick={() => handleDelete(row)}>
          {{
            default: () => `确认删除套餐 ${row.planName}？`,
            trigger: () => <NButton type="error" ghost size="small">删除</NButton>
          }}
        </NPopconfirm>
      </div>
    )
  }
]);

onMounted(() => {
  getData();
});
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <PlanSearch v-model:model="searchParams" @search="handleSearch" @reset="handleReset" />
    <NCard title="会员套餐" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <NSpace align="center" wrap justify="end" class="lt-sm:w-200px">
          <NButton size="small" type="primary" @click="handleAdd">
            <template #icon><SvgIcon icon="mdi:plus" /></template>
            新增
          </NButton>
          <NButton size="small" :loading="loading" @click="getData">
            <template #icon><SvgIcon icon="mdi:refresh" :class="{ 'animate-spin': loading }" /></template>
            刷新
          </NButton>
        </NSpace>
      </template>
      <NDataTable
        :columns="columns"
        :data="filteredData"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1000"
        :loading="loading"
        :row-key="row => row.planId"
        class="sm:h-full"
      />
      <PlanOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="handleSubmitted"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
