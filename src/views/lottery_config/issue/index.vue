<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NPopconfirm, NTag } from 'naive-ui';
import { fetchAdminIssueSearch, fetchAdminIssueDelete } from '@/service/api/business';
import type { AdminIssueDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import IssueOperateDrawer from './modules/issue-operate-drawer.vue';
import IssueDrawModal from './modules/issue-draw-modal.vue';
import IssueSearch from './modules/issue-search.vue';

defineOptions({
  name: 'LotteryConfigIssue'
});

const appStore = useAppStore();

// ===================== 常量映射 =====================

// 彩种映射（lotteryId -> 名称）
const lotteryTypeMap: Record<number, string> = {
  1: '双色球',
  2: '福彩3D',
  3: '七乐彩',
  4: '快乐8',
  5: '大乐透',
  6: '排列3',
  7: '排列5',
  8: '七星彩'
};

// 开奖状态映射
const drawStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '未开奖', type: 'default' },
  2: { label: '已开奖', type: 'success' },
  3: { label: '开奖中', type: 'warning' },
  4: { label: '开奖失败', type: 'error' }
};

// ===================== 工具函数 =====================

/** 彩种ID -> 名称（带兜底） */
function lotteryName(lotteryId: number): string {
  return lotteryTypeMap[lotteryId] || `彩种${lotteryId}`;
}

/** 解析开奖号码：格式 "01,05,12,18,25,30+07" */
function parseDrawNumber(drawNumber: string): { reds: string[]; blues: string[] } {
  if (!drawNumber) return { reds: [], blues: [] };
  const [redPart, bluePart] = drawNumber.split('+');
  const reds = redPart ? redPart.split(',').map(s => s.trim()).filter(Boolean) : [];
  const blues = bluePart ? bluePart.split(',').map(s => s.trim()).filter(Boolean) : [];
  return { reds, blues };
}

/** 渲染开奖号码为红/蓝小球 */
function renderDrawNumber(drawNumber: string | null) {
  if (!drawNumber) {
    return <span style={{ color: '#999' }}>-</span>;
  }
  const { reds, blues } = parseDrawNumber(drawNumber);
  const balls: any[] = [];
  reds.forEach(ball => {
    balls.push(
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', borderRadius: '50%', color: '#fff', fontSize: '11px', fontWeight: 600, marginRight: '4px', background: '#e23636' }}>
        {ball}
      </span>
    );
  });
  blues.forEach(ball => {
    balls.push(
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', borderRadius: '50%', color: '#fff', fontSize: '11px', fontWeight: 600, marginRight: '4px', background: '#1890ff' }}>
        {ball}
      </span>
    );
  });
  return <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>{balls}</div>;
}

/** 格式化时间 */
function formatTime(time: string | null): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

// ===================== 搜索参数 =====================

type IssueSearchParams = {
  page: number;
  pageSize: number;
  lotteryTypeId: number | null;
  issueNo: string | null;
  drawStatus: number | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: number | null;
};

const searchParams = ref<IssueSearchParams>({
  page: 1,
  pageSize: 10,
  lotteryTypeId: null,
  issueNo: null,
  drawStatus: null,
  startDate: null,
  endDate: null,
  isCurrent: null
});

// ===================== 表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchAdminIssueSearch(buildSearchParams(searchParams.value)),
  transform: response => {
    const { data: respData, error } = response;
    if (!error && respData) {
      return { data: respData.items || [], pageNum: respData.page, pageSize: respData.pageSize, total: respData.totalCount };
    }
    return { data: [], pageNum: 1, pageSize: 10, total: 0 };
  },
  onPaginationParamsChange: params => {
    searchParams.value.page = params.page ?? 1;
    searchParams.value.pageSize = params.pageSize ?? 10;
  },
  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48
    },
    {
      key: 'index',
      title: '序号',
      align: 'center',
      width: 64,
      render: (_, index) => index + 1
    },
    {
      key: 'issueNo',
      title: '期号',
      align: 'center',
      width: 140,
      fixed: 'left'
    },
    {
      key: 'lotteryId',
      title: '彩种',
      align: 'center',
      width: 100,
      render: (row: AdminIssueDTO) => lotteryName(row.lotteryId)
    },
    {
      key: 'drawNumber',
      title: '开奖号码',
      align: 'center',
      minWidth: 260,
      render: (row: AdminIssueDTO) => renderDrawNumber(row.drawNumber)
    },
    {
      key: 'drawStatus',
      title: '开奖状态',
      align: 'center',
      width: 110,
      render: (row: AdminIssueDTO) => {
        const s = drawStatusMap[row.drawStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={s.type} size="small" bordered={false}>
            {s.label}
          </NTag>
        );
      }
    },
    {
      key: 'drawTime',
      title: '开奖时间',
      align: 'center',
      width: 170,
      render: (row: AdminIssueDTO) => formatTime(row.drawTime)
    },
    {
      key: 'isCurrent',
      title: '当前期',
      align: 'center',
      width: 90,
      render: (row: AdminIssueDTO) => (
        <NTag type={row.isCurrent ? 'success' : 'default'} size="small" bordered={false}>
          {row.isCurrent ? '是' : '否'}
        </NTag>
      )
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 240,
      fixed: 'right',
      render: (row: AdminIssueDTO) => (
        <div class="flex-center gap-8px">
          <NButton type="warning" ghost size="small" onClick={() => handleDraw(row)}>
            开奖
          </NButton>
          <NButton type="primary" ghost size="small" onClick={() => edit(row.issueId)}>
            编辑
          </NButton>
          <NPopconfirm onPositiveClick={() => handleDelete(row)}>
            {{
              default: () => `确认删除期号「${row.issueNo}」？仅未开奖期号可删除。`,
              trigger: () => (
                <NButton type="error" ghost size="small" disabled={row.drawStatus === 2}>
                  删除
                </NButton>
              )
            }}
          </NPopconfirm>
        </div>
      )
    }
  ]
});

const {
  drawerVisible,
  operateType,
  editingData,
  handleAdd,
  handleEdit,
  checkedRowKeys,
  onBatchDeleted,
  onDeleted
} = useTableOperate(data, 'issueId', getData);

/** 将可空字段转为 undefined，适配后端 AdminIssueSearchParams */
function buildSearchParams(params: IssueSearchParams) {
  return {
    page: params.page,
    pageSize: params.pageSize,
    lotteryTypeId: params.lotteryTypeId ?? undefined,
    issueNo: params.issueNo || undefined,
    drawStatus: params.drawStatus ?? undefined,
    startDate: params.startDate || undefined,
    endDate: params.endDate || undefined,
    isCurrent: params.isCurrent === null ? undefined : params.isCurrent === 1
  };
}

async function handleBatchDelete() {
  // 批量删除（仅未开奖可删，按勾选项逐个调用）
  const ids = checkedRowKeys.value.map(k => Number(k)).filter(Boolean);
  if (ids.length === 0) return;
  for (const id of ids) {
    await fetchAdminIssueDelete(id);
  }
  onBatchDeleted();
}

async function handleDelete(row: AdminIssueDTO) {
  const { error } = await fetchAdminIssueDelete(row.issueId);
  if (!error) {
    onDeleted();
  }
}

function edit(id: number) {
  handleEdit(id);
}

// ===================== 手动开奖弹窗 =====================

// 用一个 ref 控制 visible + 一个 ref 存当前行
const drawModalVisible = ref(false);
const drawRowData = ref<AdminIssueDTO | null>(null);

function handleDraw(row: AdminIssueDTO) {
  drawRowData.value = row;
  drawModalVisible.value = true;
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <IssueSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="期号管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :disabled-delete="checkedRowKeys.length === 0"
          :loading="loading"
          @add="handleAdd"
          @delete="handleBatchDelete"
          @refresh="getData"
        />
      </template>
      <NDataTable
        v-model:checked-row-keys="checkedRowKeys"
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1320"
        :loading="loading"
        remote
        :row-key="row => row.issueId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <IssueOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
      <IssueDrawModal
        v-model:visible="drawModalVisible"
        :row-data="drawRowData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
