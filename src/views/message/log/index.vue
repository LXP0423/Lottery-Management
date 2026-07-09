<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchSendRecordSearch,
  fetchSendRecordOverview,
  type MessageSendRecordDTO,
  type SendRecordOverviewDTO
} from '@/service/api/business';

defineOptions({
  name: 'MessageLog'
});

// 加载状态
const loading = ref(false);
const recordList = ref<MessageSendRecordDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 概览数据
const overview = ref<SendRecordOverviewDTO | null>(null);

// 搜索条件
const searchForm = ref({
  messageId: null as number | null,
  userId: null as number | null,
  sendStatus: null as number | null
});

// 发送状态映射
const sendStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '待发送', type: 'default' },
  1: { label: '发送中', type: 'info' },
  2: { label: '已发送', type: 'success' },
  3: { label: '失败', type: 'error' }
};

// 读取状态映射
const readStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '未读', type: 'default' },
  1: { label: '已读', type: 'success' }
};

// 加载数据（并行加载列表与概览）
async function loadData() {
  loading.value = true;
  try {
    const [searchRes, overviewRes] = await Promise.all([
      fetchSendRecordSearch({
        page: page.value,
        pageSize: pageSize.value,
        messageId: searchForm.value.messageId ?? undefined,
        userId: searchForm.value.userId ?? undefined,
        sendStatus: searchForm.value.sendStatus ?? undefined
      }),
      fetchSendRecordOverview()
    ]);
    if (!searchRes.error && searchRes.data) {
      recordList.value = searchRes.data.items || [];
      totalCount.value = searchRes.data.totalCount || 0;
    }
    if (!overviewRes.error && overviewRes.data) {
      overview.value = overviewRes.data;
    }
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  page.value = 1;
  loadData();
}

function handleReset() {
  searchForm.value = { messageId: null, userId: null, sendStatus: null };
  page.value = 1;
  loadData();
}

function handlePageChange(p: number) {
  page.value = p;
  loadData();
}

function handlePageSizeChange(ps: number) {
  pageSize.value = ps;
  page.value = 1;
  loadData();
}

const columns: DataTableColumns<MessageSendRecordDTO> = [
  { key: 'recordId', title: '记录ID', align: 'center', width: 90 },
  { key: 'messageId', title: '消息ID', align: 'center', width: 100 },
  { key: 'userId', title: '用户ID', align: 'center', width: 100 },
  {
    key: 'sendStatus',
    title: '发送状态',
    align: 'center',
    width: 100,
    render: row => {
      const s = sendStatusMap[row.sendStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: s.type, size: 'small', bordered: false }, { default: () => s.label });
    }
  },
  {
    key: 'sendTime',
    title: '发送时间',
    align: 'center',
    width: 170,
    render: row => (row.sendTime ? new Date(row.sendTime).toLocaleString('zh-CN') : '-')
  },
  { key: 'retryCount', title: '重试次数', align: 'center', width: 100 },
  {
    key: 'readStatus',
    title: '读取状态',
    align: 'center',
    width: 100,
    render: row => {
      const r = readStatusMap[row.readStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: r.type, size: 'small', bordered: false }, { default: () => r.label });
    }
  },
  { key: 'channelType', title: '渠道类型', align: 'center', width: 100 },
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
      <!-- 概览统计卡片 -->
      <NGrid :cols="4" :x-gap="16" :y-gap="16">
        <NGridItem>
          <NCard :bordered="false" class="card-wrapper">
            <NStatistic label="发送总数" :value="overview?.totalRecords ?? 0">
              <template #prefix><SvgIcon icon="mdi:email-multiple" /></template>
            </NStatistic>
          </NCard>
        </NGridItem>
        <NGridItem>
          <NCard :bordered="false" class="card-wrapper">
            <NStatistic label="成功数量" :value="overview?.successCount ?? 0">
              <template #prefix><SvgIcon icon="mdi:check-circle" style="color: #18a058" /></template>
            </NStatistic>
          </NCard>
        </NGridItem>
        <NGridItem>
          <NCard :bordered="false" class="card-wrapper">
            <NStatistic label="失败数量" :value="overview?.failedCount ?? 0">
              <template #prefix><SvgIcon icon="mdi:alert-circle" style="color: #d03050" /></template>
            </NStatistic>
          </NCard>
        </NGridItem>
        <NGridItem>
          <NCard :bordered="false" class="card-wrapper">
            <NStatistic label="成功率" :value="overview ? (overview.successRate * 100).toFixed(2) : '0.00'">
              <template #prefix><SvgIcon icon="mdi:percent" style="color: #2080f0" /></template>
              <template #suffix>%</template>
            </NStatistic>
          </NCard>
        </NGridItem>
      </NGrid>

      <!-- 搜索区 -->
      <NCard :bordered="false" class="card-wrapper">
        <NForm label-placement="left" :show-feedback="false" inline>
          <NFormItem label="消息ID">
            <NInputNumber v-model:value="searchForm.messageId" placeholder="输入消息ID" clearable :show-button="false" style="width: 160px" />
          </NFormItem>
          <NFormItem label="用户ID">
            <NInputNumber v-model:value="searchForm.userId" placeholder="输入用户ID" clearable :show-button="false" style="width: 160px" />
          </NFormItem>
          <NFormItem label="发送状态">
            <NSelect
              v-model:value="searchForm.sendStatus"
              placeholder="全部"
              clearable
              :options="[
                { label: '待发送', value: 0 },
                { label: '发送中', value: 1 },
                { label: '已发送', value: 2 },
                { label: '失败', value: 3 }
              ]"
              style="width: 140px"
            />
          </NFormItem>
          <NFormItem>
            <NSpace>
              <NButton type="primary" @click="handleSearch">
                <template #icon><SvgIcon icon="mdi:magnify" /></template>
                搜索
              </NButton>
              <NButton @click="handleReset">
                <template #icon><SvgIcon icon="mdi:refresh" /></template>
                重置
              </NButton>
            </NSpace>
          </NFormItem>
        </NForm>
      </NCard>

      <!-- 表格 -->
      <NCard :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="recordList"
          :loading="loading"
          size="small"
          :row-key="row => row.recordGuid"
          :scroll-x="1200"
          remote
          :pagination="{
            page: page,
            pageSize: pageSize,
            itemCount: totalCount,
            showSizePicker: true,
            pageSizes: [20, 50, 100],
            onChange: handlePageChange,
            onUpdatePageSize: handlePageSizeChange
          }"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
