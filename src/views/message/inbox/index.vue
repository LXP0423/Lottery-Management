<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchMessageSearch, fetchSendSystemNotification, type MessageDTO } from '@/service/api/business';

defineOptions({
  name: 'MessageInbox'
});

// 加载状态
const loading = ref(false);
const messageList = ref<MessageDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  title: '',
  messageType: null as number | null,
  sendStatus: null as number | null
});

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

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchMessageSearch({
      page: page.value,
      pageSize: pageSize.value,
      title: searchForm.value.title || undefined,
      messageType: searchForm.value.messageType ?? undefined,
      sendStatus: searchForm.value.sendStatus ?? undefined
    });
    if (!error && data) {
      messageList.value = data.items || [];
      totalCount.value = data.totalCount || 0;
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
  searchForm.value = { title: '', messageType: null, sendStatus: null };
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

// ===== 发送通知弹窗 =====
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
    const { data, error } = await fetchSendSystemNotification({
      title: sendForm.value.title,
      content: sendForm.value.content
    });
    if (!error && data) {
      window.$message?.success('系统通知发送成功');
      sendVisible.value = false;
      loadData();
    }
  } finally {
    sendLoading.value = false;
  }
}

const columns: DataTableColumns<MessageDTO> = [
  { key: 'messageNo', title: '消息编号', align: 'center', width: 130 },
  { key: 'title', title: '标题', align: 'center', minWidth: 200, ellipsis: { tooltip: true } },
  {
    key: 'messageType',
    title: '消息类型',
    align: 'center',
    width: 100,
    render: row => {
      const t = messageTypeMap[row.messageType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: t.type, size: 'small', bordered: false }, { default: () => t.label });
    }
  },
  { key: 'senderName', title: '发送人', align: 'center', width: 120 },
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
  { key: 'receiverCount', title: '接收人数', align: 'center', width: 100 },
  { key: 'readCount', title: '已读人数', align: 'center', width: 100 },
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
      <!-- 搜索区 -->
      <NCard :bordered="false" class="card-wrapper">
        <NForm label-placement="left" :show-feedback="false" inline>
          <NFormItem label="标题">
            <NInput v-model:value="searchForm.title" placeholder="输入消息标题" clearable style="width: 200px" />
          </NFormItem>
          <NFormItem label="消息类型">
            <NSelect
              v-model:value="searchForm.messageType"
              placeholder="全部"
              clearable
              :options="[
                { label: '系统', value: 1 },
                { label: '业务', value: 2 },
                { label: '通知', value: 3 }
              ]"
              style="width: 140px"
            />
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
                { label: '部分失败', value: 3 },
                { label: '发送失败', value: 4 }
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
        <template #header-extra>
          <NButton type="primary" @click="openSendModal">
            <template #icon><SvgIcon icon="mdi:bell-plus" /></template>
            发送通知
          </NButton>
        </template>
        <NDataTable
          :columns="columns"
          :data="messageList"
          :loading="loading"
          size="small"
          :row-key="row => row.messageId"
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
            <template #icon><SvgIcon icon="mdi:send" /></template>
            发送
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
