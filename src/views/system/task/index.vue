<script setup lang="tsx">
import { computed, reactive, ref } from 'vue';
import { NButton, NSpace, NTag } from 'naive-ui';
import { useAppStore } from '@/store/modules/app';

defineOptions({
  name: 'SystemTask'
});

const appStore = useAppStore();

/** 定时任务记录 */
interface TaskRecord {
  id: number;
  jobName: string;
  cronExpression: string;
  description: string;
  status: 'running' | 'paused';
  lastExecution: string;
  nextExecution: string;
}

// 已知定时任务列表（Hangfire 注册的后台任务，无管理 API，前端硬编码展示）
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

// 运行中的任务数
const runningCount = computed(() => tableData.value.filter(item => item.status === 'running').length);

// ===================== 前端分页 =====================

const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  itemCount: tableData.value.length,
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount ?? 0} 条`,
  onUpdatePage: (p: number) => {
    pagination.page = p;
  },
  onUpdatePageSize: (ps: number) => {
    pagination.pageSize = ps;
    pagination.page = 1;
  }
});

// ===================== 列定义 =====================

const columns = computed<NaiveUI.TableColumn<TaskRecord>[]>(() => [
  {
    key: 'jobName',
    title: '任务名称',
    align: 'center',
    minWidth: 140,
    render: (row: TaskRecord) => row.jobName
  },
  {
    key: 'cronExpression',
    title: 'Cron表达式',
    align: 'center',
    width: 140,
    render: (row: TaskRecord) => <code class="text-primary">{row.cronExpression}</code>
  },
  {
    key: 'nextExecution',
    title: '下次执行时间',
    align: 'center',
    width: 170,
    render: (row: TaskRecord) => row.nextExecution || '-'
  },
  {
    key: 'lastExecution',
    title: '上次执行时间',
    align: 'center',
    width: 170,
    render: (row: TaskRecord) => row.lastExecution || '-'
  },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 100,
    render: (row: TaskRecord) => (
      <NTag type={row.status === 'running' ? 'success' : 'warning'} size="small" bordered={false}>
        {row.status === 'running' ? '运行中' : '暂停'}
      </NTag>
    )
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 200,
    fixed: 'right',
    render: (row: TaskRecord) => (
      <NSpace justify="center" size="small">
        {row.status === 'running' ? (
          <NButton size="small" type="warning" ghost onClick={() => toggleStatus(row)}>
            暂停
          </NButton>
        ) : (
          <NButton size="small" type="primary" ghost onClick={() => toggleStatus(row)}>
            恢复
          </NButton>
        )}
        <NButton size="small" type="info" ghost onClick={() => executeNow(row)}>
          立即执行
        </NButton>
      </NSpace>
    )
  }
]);

// ===================== 操作 =====================

/** 切换任务状态（仅前端模拟，无后端 API） */
function toggleStatus(row: TaskRecord) {
  const target = tableData.value.find(item => item.id === row.id);
  if (target) {
    target.status = target.status === 'running' ? 'paused' : 'running';
    window.$message?.success(`${target.jobName} 已${target.status === 'running' ? '恢复' : '暂停'}`);
  }
}

/** 立即执行（仅前端提示，无后端 API） */
function executeNow(row: TaskRecord) {
  window.$message?.success(`已触发任务「${row.jobName}」立即执行`);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <NCard title="定时任务" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <NSpace align="center" size="small">
          <NTag type="success" :bordered="false">运行中 {{ runningCount }}</NTag>
          <NTag type="warning" :bordered="false">暂停 {{ tableData.length - runningCount }}</NTag>
        </NSpace>
      </template>
      <NDataTable
        :columns="columns"
        :data="tableData"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1000"
        :row-key="row => row.id"
        :pagination="pagination"
        class="sm:h-full"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
