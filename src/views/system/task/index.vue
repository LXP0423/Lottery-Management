<script setup lang="ts">
import { h, ref } from 'vue';
import { NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'SystemTask'
});

interface TaskRecord {
  id: number;
  jobName: string;
  cronExpression: string;
  description: string;
  status: 'running' | 'paused';
  lastExecution: string;
  nextExecution: string;
}

// 已知定时任务列表（Hangfire 注册的后台任务）
const tableData = ref<TaskRecord[]>([
  {
    id: 1,
    jobName: '赛事数据拉取',
    cronExpression: '*/5 * * * *',
    description: '定时拉取竞彩足球/篮球赛事及赔率数据',
    status: 'running',
    lastExecution: '2026-07-09 10:25:00',
    nextExecution: '2026-07-09 10:30:00'
  },
  {
    id: 2,
    jobName: '数字彩结算',
    cronExpression: '*/30 * * * *',
    description: '对已开奖的数字彩方案进行自动结算并派发奖金',
    status: 'running',
    lastExecution: '2026-07-09 10:00:00',
    nextExecution: '2026-07-09 10:30:00'
  },
  {
    id: 3,
    jobName: '期号生成',
    cronExpression: '0 0 * * *',
    description: '每日凌晨自动生成各彩种下一期期号',
    status: 'running',
    lastExecution: '2026-07-09 00:00:00',
    nextExecution: '2026-07-10 00:00:00'
  },
  {
    id: 4,
    jobName: '开奖数据抓取',
    cronExpression: '0 */15 * * *',
    description: '抓取各数字彩种当期开奖号码并写入数据库',
    status: 'running',
    lastExecution: '2026-07-09 10:15:00',
    nextExecution: '2026-07-09 10:30:00'
  },
  {
    id: 5,
    jobName: '交叉验证',
    cronExpression: '0 */30 * * *',
    description: '对开奖数据进行多数据源交叉验证，确保结果准确',
    status: 'running',
    lastExecution: '2026-07-09 10:00:00',
    nextExecution: '2026-07-09 10:30:00'
  },
  {
    id: 6,
    jobName: '会员等级维护',
    cronExpression: '0 0 1 * *',
    description: '每月1日检查并处理过期会员的等级降级',
    status: 'paused',
    lastExecution: '2026-07-01 00:00:00',
    nextExecution: '2026-08-01 00:00:00'
  },
  {
    id: 7,
    jobName: '数据归档清理',
    cronExpression: '0 0 0 * * 0',
    description: '每周日凌晨归档并清理超过90天的历史日志数据',
    status: 'running',
    lastExecution: '2026-07-07 00:00:00',
    nextExecution: '2026-07-14 00:00:00'
  },
  {
    id: 8,
    jobName: '缓存预热',
    cronExpression: '0 0 4 * *',
    description: '每日凌晨4点预热热门赛事及方案缓存',
    status: 'running',
    lastExecution: '2026-07-09 04:00:00',
    nextExecution: '2026-07-10 04:00:00'
  }
]);

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<TaskRecord> = [
  { key: 'jobName', title: '任务名称', align: 'center', minWidth: 140 },
  { key: 'cronExpression', title: 'Cron表达式', align: 'center', width: 140 },
  { key: 'description', title: '描述', align: 'center', minWidth: 240, ellipsis: { tooltip: true } },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 100,
    render: row =>
      h(
        NTag,
        { type: row.status === 'running' ? 'success' : 'warning', size: 'small', bordered: false },
        { default: () => (row.status === 'running' ? '运行中' : '已暂停') }
      )
  },
  { key: 'lastExecution', title: '上次执行', align: 'center', width: 170 },
  { key: 'nextExecution', title: '下次执行', align: 'center', width: 170 }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 任务表格 -->
      <NCard title="定时任务" :bordered="false" class="card-wrapper">
        <template #header-extra>
          <NTag type="info" :bordered="false">共 {{ tableData.length }} 个任务</NTag>
        </template>
        <NDataTable
          :columns="columns"
          :data="tableData"
          :pagination="pagination"
          :bordered="false"
          size="small"
          :scroll-x="1000"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
