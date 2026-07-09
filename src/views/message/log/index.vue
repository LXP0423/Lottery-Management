<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'message_log'
});

interface LogRecord {
  id: number;
  title: string;
  receiver: string;
  readStatus: 'read' | 'unread';
  sendTime: string;
  readTime: string;
}

const statusOptions = [
  { label: '已读', value: 'read' },
  { label: '未读', value: 'unread' }
];

const searchForm = ref({
  receiver: '',
  status: null as null | string,
  dateRange: null as null | [number, number]
});

function generateMockData(): LogRecord[] {
  const titles = ['系统升级公告', '端午活动开启', '双色球开奖通知', '新版本发布通知', '会员专享活动', '签到活动上线', '账户安全提示', '充值成功通知', '会员开通通知', '方案中奖通知'];
  const users = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '郑明', '王芳', '刘强', '陈静', '杨光', '马丽', '胡涛'];
  const list: LogRecord[] = [];
  for (let i = 0; i < 15; i += 1) {
    const isRead = i % 3 !== 0;
    const sendTime = `2026-06-${String(15 - Math.floor(i / 2)).padStart(2, '0')} ${String(8 + (i % 12)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:00`;
    list.push({
      id: i + 1,
      title: titles[i % titles.length],
      receiver: users[i],
      readStatus: isRead ? 'read' : 'unread',
      sendTime,
      readTime: isRead ? `2026-06-${String(15 - Math.floor(i / 2)).padStart(2, '0')} ${String(9 + (i % 10)).padStart(2, '0')}:${String((i * 11) % 60).padStart(2, '0')}:30` : '-'
    });
  }
  return list;
}

const tableData = ref<LogRecord[]>(generateMockData());

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<LogRecord> = [
  { key: 'id', title: '记录ID', align: 'center', width: 80 },
  { key: 'title', title: '消息标题', align: 'center', minWidth: 160 },
  { key: 'receiver', title: '接收用户', align: 'center', minWidth: 100 },
  {
    key: 'readStatus',
    title: '读取状态',
    align: 'center',
    width: 100,
    render: row => (
      <NTag type={row.readStatus === 'read' ? 'success' : 'warning'} size="small">
        {row.readStatus === 'read' ? '已读' : '未读'}
      </NTag>
    )
  },
  { key: 'sendTime', title: '发送时间', align: 'center', minWidth: 160 },
  { key: 'readTime', title: '读取时间', align: 'center', minWidth: 160 }
];

function handleSearch() {
  pagination.value.page = 1;
}

function handleReset() {
  searchForm.value = { receiver: '', status: null, dateRange: null };
}
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="发送日志" :bordered="false" size="small">
        <NForm label-placement="left" :label-width="80" inline>
          <NFormItem label="接收用户">
            <NInput v-model:value="searchForm.receiver" placeholder="请输入用户名" clearable />
          </NFormItem>
          <NFormItem label="状态">
            <NSelect
              v-model:value="searchForm.status"
              placeholder="请选择"
              :options="statusOptions"
              clearable
              style="width: 160px"
            />
          </NFormItem>
          <NFormItem label="日期范围">
            <NDatePicker
              v-model:value="searchForm.dateRange"
              type="daterange"
              clearable
              style="width: 280px"
            />
          </NFormItem>
          <NFormItem>
            <NSpace>
              <NButton type="primary" ghost @click="handleSearch">查询</NButton>
              <NButton @click="handleReset">重置</NButton>
            </NSpace>
          </NFormItem>
        </NForm>
      </NCard>

      <NCard :bordered="false" size="small">
        <NDataTable
          :columns="columns"
          :data="tableData"
          :pagination="pagination"
          :bordered="false"
          size="small"
          :scroll-x="900"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
