<script setup lang="tsx">
import { ref, onMounted } from 'vue';
import { NCard, NDataTable, NTag, NButton, NSpace } from 'naive-ui';
import { fetchLotteryTypeList, type LotteryTypeDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import LotteryTypeOperateDrawer from './modules/lottery-type-operate-drawer.vue';

defineOptions({ name: 'LotteryTypeList' });

const appStore = useAppStore();

// 彩种分类映射
const categoryMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '数字彩', type: 'error' },
  2: { label: '竞技彩', type: 'warning' },
  3: { label: '高频彩', type: 'info' }
};

const list = ref<LotteryTypeDTO[]>([]);
const loading = ref(false);

// 抽屉状态
const drawerVisible = ref(false);
const operateType = ref<NaiveUI.TableOperateType>('add');
const editingData = ref<LotteryTypeDTO | null>(null);

const columns = () => [
  {
    key: 'lotteryId',
    title: 'ID',
    align: 'center' as const,
    width: 60
  },
  {
    key: 'lotteryCode',
    title: '彩种代码',
    align: 'center' as const,
    width: 100
  },
  {
    key: 'lotteryName',
    title: '彩种名称',
    align: 'center' as const,
    width: 120
  },
  {
    key: 'lotteryCategory',
    title: '分类',
    align: 'center' as const,
    width: 100,
    render: (row: LotteryTypeDTO) => {
      const c = categoryMap[row.lotteryCategory] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return <NTag type={c.type} size="small" bordered={false}>{c.label}</NTag>;
    }
  },
  {
    key: 'saleStartTime',
    title: '销售时段',
    align: 'center' as const,
    width: 150,
    render: (row: LotteryTypeDTO) => `${row.saleStartTime || '--'} ~ ${row.saleEndTime || '--'}`
  },
  {
    key: 'drawTime',
    title: '开奖时间',
    align: 'center' as const,
    minWidth: 160,
    render: (row: LotteryTypeDTO) => row.drawTime || '--'
  },
  {
    key: 'drawFrequencyName',
    title: '开奖频率',
    align: 'center' as const,
    width: 100
  },
  {
    key: 'sortOrder',
    title: '排序',
    align: 'center' as const,
    width: 70
  },
  {
    key: 'isActive',
    title: '启用',
    align: 'center' as const,
    width: 80,
    render: (row: LotteryTypeDTO) => (
      <NTag type={row.isActive ? 'success' : 'default'} size="small" bordered={false}>
        {row.isActive ? '启用' : '停用'}
      </NTag>
    )
  },
  {
    key: 'isHot',
    title: '热门',
    align: 'center' as const,
    width: 80,
    render: (row: LotteryTypeDTO) => (row.isHot ? <NTag type="error" size="small" bordered={false}>热门</NTag> : '--')
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center' as const,
    width: 100,
    fixed: 'right' as const,
    render: (row: LotteryTypeDTO) => (
      <div class="flex-center gap-8px">
        <NButton type="primary" ghost size="small" onClick={() => handleEdit(row)}>编辑</NButton>
      </div>
    )
  }
];

async function getData() {
  loading.value = true;
  try {
    const { data, error } = await fetchLotteryTypeList();
    if (!error && data) {
      list.value = data;
    }
  } finally {
    loading.value = false;
  }
}

function handleAdd() {
  operateType.value = 'add';
  editingData.value = null;
  drawerVisible.value = true;
}

function handleEdit(row: LotteryTypeDTO) {
  operateType.value = 'edit';
  editingData.value = row;
  drawerVisible.value = true;
}

function handleRefresh() {
  getData();
}

onMounted(getData);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <NCard title="彩种管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <NSpace :size="12">
          <NButton type="primary" @click="handleAdd">新增彩种</NButton>
          <NButton @click="handleRefresh">刷新</NButton>
        </NSpace>
      </template>
      <NDataTable
        :columns="columns()"
        :data="list"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1320"
        :loading="loading"
        :row-key="(row: LotteryTypeDTO) => row.lotteryId"
        class="sm:h-full"
      />
      <LotteryTypeOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getData"
      />
    </NCard>
  </div>
</template>
