<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NPopconfirm, NTag } from 'naive-ui';
import { fetchResolveAlert, fetchSystemAlertSearch } from '@/service/api/business';
import type { SystemAlertDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable } from '@/hooks/common/table';
import AlertSearch from './modules/alert-search.vue';

defineOptions({
  name: 'SystemAlert'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type AlertSearchParams = {
  page: number;
  pageSize: number;
  alertLevel?: number | null;
  alertType?: string;
  isResolved?: number | null;
  dateRange: [number, number] | null;
};

const searchParams = ref<AlertSearchParams>({
  page: 1,
  pageSize: 10,
  alertLevel: null,
  alertType: undefined,
  isResolved: null,
  dateRange: null
});

// ===================== 常量映射 =====================

// 告警级别：1=一般, 2=重要, 3=紧急, 4=严重
const alertLevelMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '一般', type: 'info' },
  2: { label: '重要', type: 'warning' },
  3: { label: '紧急', type: 'error' },
  4: { label: '严重', type: 'error' }
};

// ===================== 工具函数 =====================

/** 格式化时间 */
function formatTime(time: string | null) {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

/** 根据搜索条件构造告警搜索参数 */
function buildSearchParams() {
  const { alertLevel, alertType, isResolved } = searchParams.value;
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    alertLevel: alertLevel ?? undefined,
    alertType: alertType || undefined,
    // dateRange 暂未由后端支持，保留 UI 字段待接口扩展
    isResolved: isResolved === null ? undefined : isResolved === 1
  };
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchSystemAlertSearch(buildSearchParams()),
  transform: response => {
    const { data: respData, error } = response;
    if (!error && respData) {
      return {
        data: respData.items || [],
        pageNum: respData.page,
        pageSize: respData.pageSize,
        total: respData.totalCount
      };
    }
    return { data: [], pageNum: 1, pageSize: 10, total: 0 };
  },
  onPaginationParamsChange: params => {
    searchParams.value.page = params.page ?? 1;
    searchParams.value.pageSize = params.pageSize ?? 10;
  },
  columns: () => [
    {
      key: 'createTime',
      title: '告警时间',
      align: 'center',
      width: 170,
      render: (row: SystemAlertDTO) => formatTime(row.createTime)
    },
    {
      key: 'alertLevel',
      title: '告警级别',
      align: 'center',
      width: 100,
      render: (row: SystemAlertDTO) => {
        const item = alertLevelMap[row.alertLevel] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={item.type} size="small" bordered={false}>
            {item.label}
          </NTag>
        );
      }
    },
    {
      key: 'title',
      title: '告警标题',
      align: 'left',
      minWidth: 160,
      ellipsis: { tooltip: true }
    },
    {
      key: 'message',
      title: '告警内容',
      align: 'left',
      minWidth: 220,
      ellipsis: { tooltip: true },
      render: (row: SystemAlertDTO) => row.message || '-'
    },
    {
      key: 'isResolved',
      title: '状态',
      align: 'center',
      width: 100,
      render: (row: SystemAlertDTO) => (
        <NTag type={row.isResolved ? 'success' : 'warning'} size="small" bordered={false}>
          {row.isResolved ? '已处理' : '未处理'}
        </NTag>
      )
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 100,
      fixed: 'right',
      render: (row: SystemAlertDTO) =>
        row.isResolved ? (
          <NButton size="small" type="primary" ghost disabled>
            已处理
          </NButton>
        ) : (
          <NPopconfirm onPositiveClick={() => handleResolve(row)}>
            {{
              default: () => `确认将告警「${row.title}」标记为已处理？`,
              trigger: () => (
                <NButton size="small" type="primary" ghost>
                  处理
                </NButton>
              )
            }}
          </NPopconfirm>
        )
    }
  ]
});

// ===================== 操作（处理告警） =====================

async function handleResolve(row: SystemAlertDTO) {
  const { error } = await fetchResolveAlert(row.alertId, {});
  if (!error) {
    window.$message?.success('告警已标记为已处理');
    await getData();
  }
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <AlertSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="系统告警" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData">
          <template #default />
        </TableHeaderOperation>
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1000"
        :loading="loading"
        remote
        :row-key="row => row.alertId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
