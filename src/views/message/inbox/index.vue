<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchMessageSearch, fetchSendSystemNotification, type MessageDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable } from '@/hooks/common/table';
import InboxDetailDrawer from './modules/inbox-detail-drawer.vue';
import InboxSearch from './modules/inbox-search.vue';

defineOptions({
  name: 'MessageInbox'
});

const appStore = useAppStore();

// ===================== 常量映射 =====================

// 消息类型映射
const messageTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '系统', type: 'info' },
  2: { label: '业务', type: 'success' },
  3: { label: '通知', type: 'warning' }
};

// 发送状态映射
const sendStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '待发送', type: 'default' },
  1: { label: '发送中', type: 'info' },
  2: { label: '已发送', type: 'success' },
  3: { label: '部分失败', type: 'warning' },
  4: { label: '发送失败', type: 'error' }
};

// ===================== 工具函数 =====================

function formatTime(time: string | null): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

// ===================== 搜索参数 =====================

type InboxSearchParams = {
  page: number;
  pageSize: number;
  title: string | null;
  messageType: number | null;
  sendStatus: number | null;
  startDate: string | null;
  endDate: string | null;
};

const searchParams = ref<InboxSearchParams>({
  page: 1,
  pageSize: 10,
  title: null,
  messageType: null,
  sendStatus: null,
  startDate: null,
  endDate: null
});

/** 将可空字段转为 undefined，适配后端 MessageSearchParams */
function buildSearchParams(params: InboxSearchParams) {
  return {
    page: params.page,
    pageSize: params.pageSize,
    title: params.title || undefined,
    messageType: params.messageType ?? undefined,
    sendStatus: params.sendStatus ?? undefined,
    startDate: params.startDate || undefined,
    endDate: params.endDate || undefined
  };
}

// ===================== 表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchMessageSearch(buildSearchParams(searchParams.value)),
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
      key: 'title',
      title: '消息标题',
      align: 'center',
      minWidth: 200,
      ellipsis: { tooltip: true }
    },
    {
      key: 'messageType',
      title: '消息类型',
      align: 'center',
      width: 100,
      render: (row: MessageDTO) => {
        const t = messageTypeMap[row.messageType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'sendStatus',
      title: '发送状态',
      align: 'center',
      width: 100,
      render: (row: MessageDTO) => {
        const s = sendStatusMap[row.sendStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={s.type} size="small" bordered={false}>
            {s.label}
          </NTag>
        );
      }
    },
    {
      key: 'senderName',
      title: '发送人',
      align: 'center',
      width: 120
    },
    {
      key: 'createTime',
      title: '创建时间',
      align: 'center',
      width: 170,
      render: (row: MessageDTO) => formatTime(row.createTime)
    },
    {
      key: 'sendTime',
      title: '发送时间',
      align: 'center',
      width: 170,
      render: (row: MessageDTO) => formatTime(row.sendTime)
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 100,
      fixed: 'right',
      render: (row: MessageDTO) => (
        <div class="flex-center gap-8px">
          <NButton type="primary" ghost size="small" onClick={() => handleDetail(row)}>
            详情
          </NButton>
        </div>
      )
    }
  ]
});

// ===================== 详情抽屉 =====================

const detailVisible = ref(false);
const detailData = ref<MessageDTO | null>(null);

function handleDetail(row: MessageDTO) {
  detailData.value = row;
  detailVisible.value = true;
}

// ===================== 发送通知弹窗 =====================

const sendVisible = ref(false);
const sendLoading = ref(false);
const sendForm = ref({
  title: '',
  content: ''
});

function openSendModal() {
  sendForm.value = { title: '', content: '' };
  sendVisible.value = true;
}

async function confirmSend() {
  if (!sendForm.value.title) {
    window.$message?.warning('请输入通知标题');
    return;
  }
  if (!sendForm.value.content) {
    window.$message?.warning('请输入通知内容');
    return;
  }
  sendLoading.value = true;
  try {
    const { error } = await fetchSendSystemNotification({
      title: sendForm.value.title,
      content: sendForm.value.content
    });
    if (!error) {
      window.$message?.success('系统通知发送成功');
      sendVisible.value = false;
      getDataByPage();
    }
  } finally {
    sendLoading.value = false;
  }
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <InboxSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="站内信管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData">
          <template #default>
            <NButton size="small" type="primary" ghost @click="openSendModal">
              <template #icon>
                <icon-ic-round-notifications-active class="text-icon" />
              </template>
              发送通知
            </NButton>
          </template>
        </TableHeaderOperation>
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1042"
        :loading="loading"
        remote
        :row-key="row => row.messageId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <InboxDetailDrawer v-model:visible="detailVisible" :row-data="detailData" />
    </NCard>

    <!-- 发送通知弹窗 -->
    <NModal v-model:show="sendVisible" preset="card" title="发送系统通知" style="width: 560px" :bordered="false">
      <NForm label-placement="top">
        <NFormItem label="通知标题">
          <NInput v-model:value="sendForm.title" placeholder="请输入通知标题" />
        </NFormItem>
        <NFormItem label="通知内容">
          <NInput v-model:value="sendForm.content" type="textarea" placeholder="请输入通知内容" :rows="6" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="sendVisible = false">取消</NButton>
          <NButton type="primary" :loading="sendLoading" @click="confirmSend">
            <template #icon>
              <icon-ic-round-send class="text-icon" />
            </template>
            发送
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
