<script setup lang="tsx">
import { onMounted, ref } from 'vue';
import { NTag } from 'naive-ui';
import {
  fetchSendRecordSearch,
  fetchSendRecordOverview,
  type MessageSendRecordDTO,
  type SendRecordOverviewDTO
} from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable } from '@/hooks/common/table';
import LogSearch from './modules/log-search.vue';

defineOptions({
  name: 'MessageLog'
});

const appStore = useAppStore();

// ===================== 常量映射 =====================

// 发送状态映射
const sendStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '待发送', type: 'default' },
  1: { label: '发送中', type: 'info' },
  2: { label: '已发送', type: 'success' },
  3: { label: '发送失败', type: 'error' }
};

// 发送渠道映射
const channelTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '站内信', type: 'info' },
  2: { label: '短信', type: 'success' },
  3: { label: '邮件', type: 'warning' },
  4: { label: '推送', type: 'primary' }
};

// ===================== 工具函数 =====================

function formatTime(time: string | null): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

// ===================== 概览统计 =====================

const overview = ref<SendRecordOverviewDTO | null>(null);

async function loadOverview() {
  const { data, error } = await fetchSendRecordOverview();
  if (!error && data) {
    overview.value = data;
  }
}

// ===================== 搜索参数 =====================

type LogSearchParams = {
  page: number;
  pageSize: number;
  sendStatus: number | null;
  sendTimeStart: string | null;
  sendTimeEnd: string | null;
  messageId: number | null;
  userId: number | null;
};

const searchParams = ref<LogSearchParams>({
  page: 1,
  pageSize: 10,
  sendStatus: null,
  sendTimeStart: null,
  sendTimeEnd: null,
  messageId: null,
  userId: null
});

/** 将可空字段转为 undefined，适配后端搜索参数 */
function buildSearchParams(params: LogSearchParams) {
  return {
    page: params.page,
    pageSize: params.pageSize,
    sendStatus: params.sendStatus ?? undefined,
    sendTimeStart: params.sendTimeStart || undefined,
    sendTimeEnd: params.sendTimeEnd || undefined,
    messageId: params.messageId ?? undefined,
    userId: params.userId ?? undefined
  };
}

// ===================== 表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchSendRecordSearch(buildSearchParams(searchParams.value)),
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
      key: 'index',
      title: '序号',
      align: 'center',
      width: 64,
      render: (_, index) => index + 1
    },
    {
      key: 'messageId',
      title: '消息标题',
      align: 'center',
      width: 110,
      render: (row: MessageSendRecordDTO) => `消息#${row.messageId}`
    },
    {
      key: 'userId',
      title: '接收人',
      align: 'center',
      width: 110,
      render: (row: MessageSendRecordDTO) => `用户#${row.userId}`
    },
    {
      key: 'channelType',
      title: '发送渠道',
      align: 'center',
      width: 100,
      render: (row: MessageSendRecordDTO) => {
        const c = channelTypeMap[row.channelType] || { label: String(row.channelType), type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={c.type} size="small" bordered={false}>
            {c.label}
          </NTag>
        );
      }
    },
    {
      key: 'sendStatus',
      title: '发送状态',
      align: 'center',
      width: 100,
      render: (row: MessageSendRecordDTO) => {
        const s = sendStatusMap[row.sendStatus] || {
          label: row.sendStatusDescription || '未知',
          type: 'default' as NaiveUI.ThemeColor
        };
        return (
          <NTag type={s.type} size="small" bordered={false}>
            {s.label}
          </NTag>
        );
      }
    },
    {
      key: 'sendTime',
      title: '发送时间',
      align: 'center',
      width: 170,
      render: (row: MessageSendRecordDTO) => formatTime(row.sendTime)
    },
    {
      key: 'failReason',
      title: '失败原因',
      align: 'center',
      minWidth: 200,
      ellipsis: { tooltip: true },
      render: (row: MessageSendRecordDTO) => row.failReason || '-'
    }
  ]
});

// 挂载时加载概览统计
onMounted(loadOverview);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <!-- 概览统计卡片 -->
    <NGrid :cols="4" :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
      <NGridItem span="12 m:6 l:3">
        <NCard :bordered="false" size="small" class="card-wrapper">
          <NStatistic label="发送总数" :value="overview?.totalRecords ?? 0">
            <template #prefix>
              <icon-mdi-email-multiple class="text-icon" />
            </template>
          </NStatistic>
        </NCard>
      </NGridItem>
      <NGridItem span="12 m:6 l:3">
        <NCard :bordered="false" size="small" class="card-wrapper">
          <NStatistic label="成功数量" :value="overview?.successCount ?? 0">
            <template #prefix>
              <icon-mdi-check-circle class="text-icon" style="color: #18a058" />
            </template>
          </NStatistic>
        </NCard>
      </NGridItem>
      <NGridItem span="12 m:6 l:3">
        <NCard :bordered="false" size="small" class="card-wrapper">
          <NStatistic label="失败数量" :value="overview?.failedCount ?? 0">
            <template #prefix>
              <icon-mdi-alert-circle class="text-icon" style="color: #d03050" />
            </template>
          </NStatistic>
        </NCard>
      </NGridItem>
      <NGridItem span="12 m:6 l:3">
        <NCard :bordered="false" size="small" class="card-wrapper">
          <NStatistic label="成功率" :value="overview ? (overview.successRate * 100).toFixed(2) : '0.00'">
            <template #prefix>
              <icon-mdi-percent class="text-icon" style="color: #2080f0" />
            </template>
            <template #suffix>%</template>
          </NStatistic>
        </NCard>
      </NGridItem>
    </NGrid>

    <LogSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="发送记录" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
        :scroll-x="954"
        :loading="loading"
        remote
        :row-key="row => row.recordGuid"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
