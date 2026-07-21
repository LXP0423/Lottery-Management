<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NPopconfirm, NTag } from 'naive-ui';
import {
  fetchActivitySearch,
  fetchDeleteActivity,
  type ActivityDTO
} from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import ActivityOperateDrawer from './modules/activity-operate-drawer.vue';
import ActivitySearch from './modules/activity-search.vue';

defineOptions({
  name: 'ContentActivity'
});

const appStore = useAppStore();

// ===================== 常量映射 =====================

// 活动状态映射
const statusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '待上线', type: 'default' },
  1: { label: '进行中', type: 'success' },
  2: { label: '已结束', type: 'info' },
  3: { label: '已暂停', type: 'warning' }
};

// ===================== 工具函数 =====================

/** 格式化时间 */
function formatTime(time: string | null): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

// ===================== 搜索参数 =====================

type ActivitySearchParams = {
  page: number;
  pageSize: number;
  activityName: string | null;
  status: number | null;
  startDate: string | null;
  endDate: string | null;
};

const searchParams = ref<ActivitySearchParams>({
  page: 1,
  pageSize: 10,
  activityName: null,
  status: null,
  startDate: null,
  endDate: null
});

/** 将可空字段转为 undefined，适配后端 ActivitySearchParams */
function buildSearchParams(params: ActivitySearchParams) {
  return {
    page: params.page,
    pageSize: params.pageSize,
    activityName: params.activityName || undefined,
    status: params.status ?? undefined
  };
}

// ===================== 表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchActivitySearch(buildSearchParams(searchParams.value)),
  transform: response => {
    const { data: respData, error } = response;
    if (!error && respData) {
      return { data: respData.items || [], pageNum: respData.page, pageSize: respData.pageSize, total: respData.totalCount };
    }
    return { data: [], pageNum: 1, pageSize: 10, total: 0 };
  },
  onPaginationParamsChange: params => {
    searchParams.value.page = params.page ?? 1;
    searchParams.value.pageSize = params.pageSize ?? 10;
  },
  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48
    },
    {
      key: 'index',
      title: '序号',
      align: 'center',
      width: 64,
      render: (_, index) => index + 1
    },
    {
      key: 'activityName',
      title: '标题',
      align: 'center',
      minWidth: 180,
      ellipsis: { tooltip: true }
    },
    {
      key: 'status',
      title: '状态',
      align: 'center',
      width: 100,
      render: (row: ActivityDTO) => {
        const s = statusMap[row.status] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={s.type} size="small" bordered={false}>
            {s.label}
          </NTag>
        );
      }
    },
    {
      key: 'startTime',
      title: '开始时间',
      align: 'center',
      width: 170,
      render: (row: ActivityDTO) => formatTime(row.startTime)
    },
    {
      key: 'endTime',
      title: '结束时间',
      align: 'center',
      width: 170,
      render: (row: ActivityDTO) => formatTime(row.endTime)
    },
    {
      key: 'sortOrder',
      title: '排序',
      align: 'right',
      width: 80,
      render: (row: ActivityDTO) => row.sortOrder
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 140,
      fixed: 'right',
      render: (row: ActivityDTO) => (
        <div class="flex-center gap-8px">
          <NButton type="primary" ghost size="small" onClick={() => edit(row.activityId)}>
            编辑
          </NButton>
          <NPopconfirm onPositiveClick={() => handleDelete(row)}>
            {{
              default: () => `确认删除活动「${row.activityName}」？`,
              trigger: () => (
                <NButton type="error" ghost size="small">
                  删除
                </NButton>
              )
            }}
          </NPopconfirm>
        </div>
      )
    }
  ]
});

const {
  drawerVisible,
  operateType,
  editingData,
  handleAdd,
  handleEdit,
  checkedRowKeys,
  onBatchDeleted,
  onDeleted
} = useTableOperate(data, 'activityId', getData);

async function handleBatchDelete() {
  const ids = checkedRowKeys.value.map(k => Number(k)).filter(Boolean);
  if (ids.length === 0) return;
  for (const id of ids) {
    await fetchDeleteActivity(id);
  }
  onBatchDeleted();
}

async function handleDelete(row: ActivityDTO) {
  const { error } = await fetchDeleteActivity(row.activityId);
  if (!error) {
    onDeleted();
  }
}

function edit(id: number) {
  handleEdit(id);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <ActivitySearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="活动管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :disabled-delete="checkedRowKeys.length === 0"
          :loading="loading"
          @add="handleAdd"
          @delete="handleBatchDelete"
          @refresh="getData"
        />
      </template>
      <NDataTable
        v-model:checked-row-keys="checkedRowKeys"
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1000"
        :loading="loading"
        remote
        :row-key="row => row.activityId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <ActivityOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
