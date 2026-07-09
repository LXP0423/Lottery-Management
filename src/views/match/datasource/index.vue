<script setup lang="tsx">
import { ref } from 'vue';
import { NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({ name: 'MatchDatasource' });

interface PullLog {
  id: string;
  time: string;
  type: '足球' | '篮球';
  result: '成功' | '失败';
  dataCount: number;
  duration: string;
}

const pulling = ref(false);

const logResultTagType: Record<PullLog['result'], NaiveUI.ThemeColor> = {
  成功: 'success',
  失败: 'error'
};

const logTypeTagType: Record<PullLog['type'], NaiveUI.ThemeColor> = {
  足球: 'primary',
  篮球: 'warning'
};

function handlePull() {
  pulling.value = true;
  setTimeout(() => {
    pulling.value = false;
  }, 2000);
}

const pullLogs: PullLog[] = [
  { id: '1', time: '2024-01-15 10:30:00', type: '足球', result: '成功', dataCount: 128, duration: '3.2s' },
  { id: '2', time: '2024-01-15 10:30:00', type: '篮球', result: '成功', dataCount: 56, duration: '2.1s' },
  { id: '3', time: '2024-01-15 10:25:00', type: '足球', result: '成功', dataCount: 125, duration: '3.5s' },
  { id: '4', time: '2024-01-15 10:25:00', type: '篮球', result: '失败', dataCount: 0, duration: '5.0s' },
  { id: '5', time: '2024-01-15 10:20:00', type: '足球', result: '成功', dataCount: 130, duration: '2.8s' },
  { id: '6', time: '2024-01-15 10:20:00', type: '篮球', result: '成功', dataCount: 54, duration: '1.9s' },
  { id: '7', time: '2024-01-15 10:15:00', type: '足球', result: '成功', dataCount: 127, duration: '3.0s' },
  { id: '8', time: '2024-01-15 10:15:00', type: '篮球', result: '成功', dataCount: 58, duration: '2.3s' },
  { id: '9', time: '2024-01-15 10:10:00', type: '足球', result: '成功', dataCount: 126, duration: '3.3s' },
  { id: '10', time: '2024-01-15 10:10:00', type: '篮球', result: '成功', dataCount: 55, duration: '2.0s' }
];

const columns: DataTableColumns<PullLog> = [
  { key: 'time', title: '时间', align: 'center', width: 180 },
  {
    key: 'type',
    title: '类型',
    align: 'center',
    width: 90,
    render: row => <NTag type={logTypeTagType[row.type]} size="small">{row.type}</NTag>
  },
  {
    key: 'result',
    title: '结果',
    align: 'center',
    width: 90,
    render: row => <NTag type={logResultTagType[row.result]} size="small">{row.result}</NTag>
  },
  { key: 'dataCount', title: '数据量', align: 'center', width: 100 },
  { key: 'duration', title: '耗时', align: 'center', width: 100 }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="数据源配置" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary" :loading="pulling" @click="handlePull">
            <template v-if="!pulling" #icon>
              <icon-ic-round-refresh />
            </template>
            手动触发拉取
          </NButton>
        </template>
        <NDescriptions label-placement="left" bordered :column="2">
          <NDescriptionsItem label="主数据源">sporttery.cn</NDescriptionsItem>
          <NDescriptionsItem label="备用数据源">500.com</NDescriptionsItem>
          <NDescriptionsItem label="最近拉取时间">2024-01-15 10:30:00</NDescriptionsItem>
          <NDescriptionsItem label="拉取状态">
            <NTag type="success" :bordered="false" size="small">正常</NTag>
          </NDescriptionsItem>
          <NDescriptionsItem label="拉取间隔">5 分钟</NDescriptionsItem>
          <NDescriptionsItem label="API密钥">******</NDescriptionsItem>
        </NDescriptions>
      </NCard>
      <NCard title="最近拉取日志" :bordered="false" size="small">
        <NDataTable :columns="columns" :data="pullLogs" size="small" />
      </NCard>
    </NSpace>
  </div>
</template>
