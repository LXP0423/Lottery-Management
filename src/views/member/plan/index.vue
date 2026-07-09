<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchMemberPlans, type MemberPlanDTO } from '@/service/api/business';

defineOptions({
  name: 'MemberPlan'
});

// 加载状态
const loading = ref(false);
const planList = ref<MemberPlanDTO[]>([]);

// 加载套餐数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchMemberPlans();
    if (!error && data) {
      planList.value = data || [];
    }
  } finally {
    loading.value = false;
  }
}

function handleAdd() {
  window.$message?.info('新增套餐功能开发中');
}

const columns: DataTableColumns<MemberPlanDTO> = [
  { key: 'planId', title: '套餐ID', align: 'center', width: 80 },
  { key: 'planName', title: '套餐名称', align: 'center', minWidth: 120 },
  { key: 'planTypeName', title: '类型', align: 'center', width: 100 },
  { key: 'memberTypeName', title: '会员类型', align: 'center', width: 100 },
  {
    key: 'durationDays',
    title: '有效天数',
    align: 'center',
    width: 90,
    render: row => `${row.durationDays}天`
  },
  {
    key: 'price',
    title: '价格',
    align: 'right',
    width: 110,
    sorter: (a, b) => a.price - b.price,
    render: row => `${row.price.toLocaleString()} 智币`
  },
  {
    key: 'discountRate',
    title: '折扣',
    align: 'center',
    width: 80,
    render: row => {
      if (row.discountRate === 0 || row.discountRate === 1) return '-';
      const pct = row.discountRate <= 1 ? row.discountRate * 100 : row.discountRate;
      return `${pct.toFixed(0)}%`;
    }
  },
  {
    key: 'soldCount',
    title: '已售',
    align: 'center',
    width: 80,
    sorter: (a, b) => a.soldCount - b.soldCount,
    render: row => row.soldCount.toLocaleString()
  },
  {
    key: 'isActive',
    title: '状态',
    align: 'center',
    width: 80,
    render: row =>
      h(
        NTag,
        { type: row.isActive ? 'success' : 'error', size: 'small', bordered: false },
        { default: () => (row.isActive ? '启用' : '停用') }
      )
  },
  {
    key: 'createTime',
    title: '创建时间',
    align: 'center',
    width: 170,
    render: row => (row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-')
  }
];

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="会员方案" :bordered="false" class="card-wrapper">
        <template #header-extra>
          <NButton type="primary" @click="handleAdd">
            <template #icon><SvgIcon icon="mdi:plus" /></template>
            新增套餐
          </NButton>
        </template>
        <NDataTable
          :columns="columns"
          :data="planList"
          :loading="loading"
          size="small"
          :row-key="row => row.planId"
          :scroll-x="1200"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
