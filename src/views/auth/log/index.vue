<script setup lang="tsx">
import { ref } from 'vue';
import { NTag } from 'naive-ui';
import { fetchSystemLogs } from '@/service/api/business';
import type { OperationLogDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable } from '@/hooks/common/table';
import LogSearch from './modules/log-search.vue';

defineOptions({
  name: 'AuthLog'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type LogSearchParams = {
  page: number;
  pageSize: number;
  module?: string;
  operatorName?: string;
  isSuccess?: number | null;
  dateRange: [number, number] | null;
};

const searchParams = ref<LogSearchParams>({
  page: 1,
  pageSize: 10,
  module: undefined,
  operatorName: undefined,
  isSuccess: null,
  dateRange: null
});

// ===================== 工具函数 =====================

/** 时间戳转 yyyy-MM-ddTHH:mm:ss.sssZ（ISO 字符串） */
function toISO(timestamp: number): string {
  return new Date(timestamp).toISOString();
}

/** 格式化时间 */
function formatTime(time: string | null) {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

/** 根据搜索条件构造日志搜索参数 */
function buildSearchParams() {
  const { module, operatorName, isSuccess, dateRange } = searchParams.value;
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    module: module || undefined,
    // 操作日志接口未提供 operatorName 筛选参数，使用 module 字段间接过滤；这里保留 operatorName 备用
    isSuccess: isSuccess === null ? undefined : isSuccess === 1,
    startTime: dateRange ? toISO(dateRange[0]) : undefined,
    endTime: dateRange ? toISO(dateRange[1]) : undefined
  };
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchSystemLogs(buildSearchParams()),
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
      title: '操作时间',
      align: 'center',
      width: 170,
      render: (row: OperationLogDTO) => formatTime(row.createTime)
    },
    {
      key: 'operatorName',
      title: '用户名',
      align: 'center',
      minWidth: 120,
      render: (row: OperationLogDTO) => row.operatorName || '-'
    },
    {
      key: 'action',
      title: '操作类型',
      align: 'center',
      width: 120,
      render: (row: OperationLogDTO) =>
        row.action ? <NTag type="info" size="small" bordered={false}>{row.action}</NTag> : '-'
    },
    {
      key: 'operationDetail',
      title: '操作内容',
      align: 'left',
      minWidth: 220,
      ellipsis: { tooltip: true },
      render: (row: OperationLogDTO) => row.operationDetail || row.target || '-'
    },
    {
      key: 'ipAddress',
      title: 'IP地址',
      align: 'center',
      width: 140,
      render: (row: OperationLogDTO) => row.ipAddress || '-'
    },
    {
      key: 'isSuccess',
      title: '操作结果',
      align: 'center',
      width: 100,
      render: (row: OperationLogDTO) => (
        <NTag type={row.isSuccess ? 'success' : 'error'} size="small" bordered={false}>
          {row.isSuccess ? '成功' : '失败'}
        </NTag>
      )
    }
  ]
});
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <LogSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="操作日志" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
        :row-key="row => row.logId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
