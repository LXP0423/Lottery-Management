<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'system_task'
});

interface TaskRecord {
  id: number;
  name: string;
  description: string;
  cron: string;
  lastRun: string;
  nextRun: string;
  status: 'running' | 'paused';
}

const tableData = ref<TaskRecord[]>([
  { id: 1, name: '赛事数据拉取', description: '拉取竞彩足球/篮球赛事数据', cron: '0 */5 * * * ?', lastRun: '2026-06-15 10:25:00', nextRun: '2026-06-15 10:30:00', status: 'running' },
  { id: 2, name: '开奖数据同步', description: '同步数字彩开奖结果', cron: '0 */30 * * * ?', lastRun: '2026-06-15 10:00:00', nextRun: '2026-06-15 10:30:00', status: 'running' },
  { id: 3, name: '方案自动结算', description: '结算已开奖的方案奖金', cron: '0 0 * * * ?', lastRun: '2026-06-15 10:00:00', nextRun: '2026-06-15 11:00:00', status: 'running' },
  { id: 4, name: '期号自动生成', description: '生成各彩种下一期期号', cron: '0 0 0 * * ?', lastRun: '2026-06-15 00:00:00', nextRun: '2026-06-16 00:00:00', status: 'running' },
  { id: 5, name: '过期会员处理', description: '处理过期会员降级', cron: '0 0 1 * * ?', lastRun: '2026-06-01 00:00:00', nextRun: '2026-07-01 00:00:00', status: 'paused' }
]);

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

function toggleStatus(row: TaskRecord) {
  row.status = row.status === 'running' ? 'paused' : 'running';
  window.$message?.success(row.status === 'running' ? '任务已启动' : '任务已暂停');
}

function runNow(row: TaskRecord) {
  window.$message?.success(`任务「${row.name}」已触发执行`);
}

const columns: DataTableColumns<TaskRecord> = [
  { key: 'name', title: '任务名称', align: 'center', minWidth: 140 },
  { key: 'description', title: '描述', align: 'center', minWidth: 180 },
  { key: 'cron', title: 'Cron表达式', align: 'center', minWidth: 140 },
  { key: 'lastRun', title: '上次执行', align: 'center', minWidth: 160 },
  { key: 'nextRun', title: '下次执行', align: 'center', minWidth: 160 },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => (
      <NTag type={row.status === 'running' ? 'success' : 'warning'} size="small">
        {row.status === 'running' ? '运行中' : '暂停'}
      </NTag>
    )
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 160,
    render: row => (
      <div class="flex-center gap-8px">
        <NButton type={row.status === 'running' ? 'warning' : 'success'} text size="small" onClick={() => toggleStatus(row)}>
          {row.status === 'running' ? '暂停' : '启动'}
        </NButton>
        <NButton type="primary" text size="small" onClick={() => runNow(row)}>立即执行</NButton>
      </div>
    )
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="定时任务" :bordered="false" size="small">
        <template #header-extra>
          <NTag type="info" :bordered="false">共 {{ tableData.length }} 个任务</NTag>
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
  </div>
</template>

<style scoped></style>
