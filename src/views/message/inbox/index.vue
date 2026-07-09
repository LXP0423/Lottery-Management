<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'MessageInbox'
});

interface MessageRecord {
  id: number;
  title: string;
  summary: string;
  receiver: string;
  type: 'system' | 'activity' | 'notice';
  readCount: number;
  totalCount: number;
  sendTime: string;
  status: 'sent' | 'draft';
}

const typeTagMap: Record<string, NaiveUI.ThemeColor> = {
  system: 'error',
  activity: 'success',
  notice: 'info'
};

const typeLabel: Record<string, string> = {
  system: '系统',
  activity: '活动',
  notice: '通知'
};

const sendVisible = ref(false);
const sendForm = ref({
  title: '',
  receiver: 'all',
  type: 'system',
  content: ''
});

function generateMockData(): MessageRecord[] {
  const data: Array<Partial<MessageRecord> & { type: MessageRecord['type'] }> = [
    { id: 1, title: '系统升级公告', summary: '平台将于2026年6月20日凌晨进行系统升级...', receiver: '全部用户', type: 'system', readCount: 856, totalCount: 1000, sendTime: '2026-06-15 10:00:00', status: 'sent' },
    { id: 2, title: '端午活动开启', summary: '端午充值返利活动正式开启，最高返利30%...', receiver: '全部用户', type: 'activity', readCount: 723, totalCount: 1000, sendTime: '2026-06-14 09:30:00', status: 'sent' },
    { id: 3, title: '双色球开奖通知', summary: '本期双色球开奖号码已公布，请查看走势图...', receiver: '指定用户', type: 'notice', readCount: 412, totalCount: 500, sendTime: '2026-06-13 21:30:00', status: 'sent' },
    { id: 4, title: '新版本发布通知', summary: 'Android客户端v2.1.0已发布，新增缩水功能...', receiver: '全部用户', type: 'system', readCount: 658, totalCount: 1000, sendTime: '2026-06-12 14:00:00', status: 'sent' },
    { id: 5, title: '会员专享活动', summary: '会员用户专享方案限时折扣，低至5折...', receiver: '会员用户', type: 'activity', readCount: 234, totalCount: 380, sendTime: '2026-06-11 16:00:00', status: 'sent' },
    { id: 6, title: '客服通知', summary: '感谢您的反馈，问题已处理完成...', receiver: '指定用户', type: 'notice', readCount: 1, totalCount: 1, sendTime: '2026-06-10 11:20:00', status: 'sent' },
    { id: 7, title: '安全提醒', summary: '检测到您的账户异地登录，请确认是否本人操作...', receiver: '指定用户', type: 'system', readCount: 45, totalCount: 80, sendTime: '2026-06-09 18:00:00', status: 'sent' },
    { id: 8, title: '签到活动上线', summary: '每日签到送智币，连续签到享双倍奖励...', receiver: '全部用户', type: 'activity', readCount: 678, totalCount: 1000, sendTime: '2026-06-08 08:00:00', status: 'sent' },
    { id: 9, title: '版本回滚通知', summary: '因发现兼容性问题，已回滚至v2.0.9...', receiver: '全部用户', type: 'system', readCount: 512, totalCount: 1000, sendTime: '2026-06-07 15:30:00', status: 'sent' },
    { id: 10, title: '大乐透开奖提醒', summary: '本期大乐透即将开奖，请及时查看方案...', receiver: '指定用户', type: 'notice', readCount: 89, totalCount: 200, sendTime: '2026-06-06 20:00:00', status: 'sent' },
    { id: 11, title: '端午活动结束通知', summary: '端午充值返利活动已圆满结束...', receiver: '全部用户', type: 'activity', readCount: 0, totalCount: 1000, sendTime: '', status: 'draft' },
    { id: 12, title: '账户安全提示', summary: '建议您定期修改密码以保障账户安全...', receiver: '全部用户', type: 'system', readCount: 345, totalCount: 1000, sendTime: '2026-06-04 10:00:00', status: 'sent' }
  ];
  return data as MessageRecord[];
}

const tableData = ref<MessageRecord[]>(generateMockData());

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<MessageRecord> = [
  { key: 'id', title: '消息ID', align: 'center', width: 80 },
  { key: 'title', title: '标题', align: 'center', minWidth: 160 },
  { key: 'summary', title: '内容摘要', align: 'center', minWidth: 220, ellipsis: { tooltip: true } },
  { key: 'receiver', title: '接收人', align: 'center', minWidth: 100 },
  {
    key: 'type',
    title: '类型',
    align: 'center',
    width: 90,
    render: row => <NTag type={typeTagMap[row.type]} size="small">{typeLabel[row.type]}</NTag>
  },
  {
    key: 'readCount',
    title: '已读数',
    align: 'center',
    width: 110,
    render: row => `${row.readCount}/${row.totalCount}`
  },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => (
      <NTag type={row.status === 'sent' ? 'success' : 'default'} size="small">
        {row.status === 'sent' ? '已发送' : '草稿'}
      </NTag>
    )
  },
  { key: 'sendTime', title: '发送时间', align: 'center', minWidth: 160 },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 150,
    render: () => (
      <div class="flex-center gap-8px">
        <NButton type="primary" text size="small">查看</NButton>
        <NButton type="warning" text size="small">撤回</NButton>
        <NPopconfirm>
          {{
            default: () => '确认删除该消息？',
            trigger: () => <NButton type="error" text size="small">删除</NButton>
          }}
        </NPopconfirm>
      </div>
    )
  }
];

function openSend() {
  sendForm.value = { title: '', receiver: 'all', type: 'system', content: '' };
  sendVisible.value = true;
}

function handleSend() {
  sendVisible.value = false;
}
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="站内信" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary" @click="openSend">
            <template #icon>
              <icon-ic-round-plus />
            </template>
            发送消息
          </NButton>
        </template>
      </NCard>

      <NCard :bordered="false" size="small">
        <NDataTable
          :columns="columns"
          :data="tableData"
          :pagination="pagination"
          :bordered="false"
          size="small"
          :scroll-x="1200"
        />
      </NCard>
    </NSpace>

    <NModal
      v-model:show="sendVisible"
      preset="card"
      title="发送消息"
      style="width: 560px"
      :bordered="false"
    >
      <NForm label-placement="left" :label-width="80">
        <NFormItem label="标题">
          <NInput v-model:value="sendForm.title" placeholder="请输入消息标题" />
        </NFormItem>
        <NFormItem label="接收人">
          <NSelect
            v-model:value="sendForm.receiver"
            :options="[
              { label: '全部用户', value: 'all' },
              { label: '指定用户', value: 'custom' },
              { label: '会员用户', value: 'member' }
            ]"
          />
        </NFormItem>
        <NFormItem label="类型">
          <NSelect
            v-model:value="sendForm.type"
            :options="[
              { label: '系统', value: 'system' },
              { label: '活动', value: 'activity' },
              { label: '通知', value: 'notice' }
            ]"
          />
        </NFormItem>
        <NFormItem label="内容">
          <NInput v-model:value="sendForm.content" type="textarea" placeholder="请输入消息内容" :rows="4" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="sendVisible = false">取消</NButton>
          <NButton type="primary" @click="handleSend">发送</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
