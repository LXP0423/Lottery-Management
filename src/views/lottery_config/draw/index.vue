<script setup lang="tsx">
import { onMounted, ref, watch } from 'vue';
import { NTag } from 'naive-ui';
import { fetchAdminIssueSearch, fetchLatestDraw } from '@/service/api/business';
import type { AdminIssueDTO, LatestDrawDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable } from '@/hooks/common/table';
import DrawSearch from './modules/draw-search.vue';

defineOptions({
  name: 'LotteryConfigDraw'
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

// 球基础样式（大号，用于最新开奖卡片）
const bigBallStyle: Record<string, string | number> = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '36px',
  height: '36px',
  borderRadius: '50%',
  color: '#fff',
  fontSize: '15px',
  fontWeight: 600
};

// 球基础样式（小号，用于表格）
const smallBallStyle: Record<string, string | number> = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '22px',
  height: '22px',
  borderRadius: '50%',
  color: '#fff',
  fontSize: '11px',
  fontWeight: 600
};

// ===================== 工具函数 =====================

/** 彩种ID -> 名称（带兜底） */
function lotteryName(lotteryId: number): string {
  return lotteryTypeMap[lotteryId] || `彩种${lotteryId}`;
}

/** 格式化时间 */
function formatTime(time: string | null): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

/** 解析开奖号码：格式 "01,05,12,18,25,30+07" */
function parseDrawNumber(drawNumber: string): { reds: string[]; blues: string[] } {
  if (!drawNumber) return { reds: [], blues: [] };
  const [redPart, bluePart] = drawNumber.split('+');
  const reds = redPart ? redPart.split(',').map(s => s.trim()).filter(Boolean) : [];
  const blues = bluePart ? bluePart.split(',').map(s => s.trim()).filter(Boolean) : [];
  return { reds, blues };
}

/** 渲染表格中的开奖号码（字符串格式，小球） */
function renderTableDrawNumber(drawNumber: string | null) {
  if (!drawNumber) {
    return <span style={{ color: '#999' }}>-</span>;
  }
  const { reds, blues } = parseDrawNumber(drawNumber);
  const children: any[] = [];
  reds.forEach(ball => {
    children.push(
      <span style={{ ...smallBallStyle, background: '#e23636', marginRight: '4px' }}>{ball}</span>
    );
  });
  if (reds.length > 0 && blues.length > 0) {
    children.push(
      <span style={{ display: 'inline-block', width: '1px', height: '14px', background: '#ddd', margin: '0 6px' }} />
    );
  }
  blues.forEach(ball => {
    children.push(
      <span style={{ ...smallBallStyle, background: '#1890ff', marginRight: '4px' }}>{ball}</span>
    );
  });
  return <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>{children}</div>;
}

// ===================== 搜索参数 =====================

type DrawSearchParams = {
  page: number;
  pageSize: number;
  lotteryTypeId: number;
  startDate: string | null;
  endDate: string | null;
};

const searchParams = ref<DrawSearchParams>({
  page: 1,
  pageSize: 10,
  lotteryTypeId: 1,
  startDate: null,
  endDate: null
});

/** 将可空字段转为 undefined，适配后端 AdminIssueSearchParams */
function buildSearchParams(params: DrawSearchParams) {
  return {
    page: params.page,
    pageSize: params.pageSize,
    lotteryTypeId: params.lotteryTypeId,
    startDate: params.startDate || undefined,
    endDate: params.endDate || undefined
  };
}

// ===================== 历史开奖记录表格（只读） =====================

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
      minWidth: 280,
      render: (row: AdminIssueDTO) => renderTableDrawNumber(row.drawNumber)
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
      width: 180,
      render: (row: AdminIssueDTO) => formatTime(row.drawTime)
    }
  ]
});

// ===================== 最新开奖卡片 =====================

const loadingLatest = ref(false);
const latestDraw = ref<LatestDrawDTO | null>(null);

async function loadLatestDraw() {
  loadingLatest.value = true;
  try {
    const { data: respData, error } = await fetchLatestDraw(searchParams.value.lotteryTypeId);
    if (!error && respData) {
      latestDraw.value = respData;
    } else {
      latestDraw.value = null;
    }
  } finally {
    loadingLatest.value = false;
  }
}

/** 彩种变化时重新加载最新开奖 + 历史记录 */
watch(
  () => searchParams.value.lotteryTypeId,
  () => {
    loadLatestDraw();
    getDataByPage();
  }
);

onMounted(() => {
  loadLatestDraw();
});
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <DrawSearch v-model:model="searchParams" @search="getDataByPage" />

    <!-- 最新开奖信息 -->
    <NCard title="最新开奖" :bordered="false" size="small" class="card-wrapper">
      <div v-if="loadingLatest" style="padding: 24px; text-align: center; color: #999">加载中...</div>
      <div v-else-if="latestDraw" style="padding: 12px 8px">
        <NSpace align="center" :size="24">
          <div>
            <div style="font-size: 12px; color: #999; margin-bottom: 4px">期号</div>
            <div style="font-size: 18px; font-weight: 600">{{ latestDraw.issueNo }}</div>
          </div>
          <div style="width: 1px; height: 40px; background: #eee" />
          <div>
            <div style="font-size: 12px; color: #999; margin-bottom: 8px">开奖号码</div>
            <div style="display: flex; align-items: center; flex-wrap: wrap">
              <span
                v-for="(ball, i) in latestDraw.reds || []"
                :key="`r${i}`"
                :style="{ ...bigBallStyle, background: '#e23636', marginRight: '8px' }"
              >
                {{ ball }}
              </span>
              <span
                v-if="(latestDraw.reds || []).length > 0 && (latestDraw.blues || []).length > 0"
                style="display: inline-block; width: 1px; height: 24px; background: #ddd; margin: 0 8px"
              />
              <span
                v-for="(ball, i) in latestDraw.blues || []"
                :key="`b${i}`"
                :style="{ ...bigBallStyle, background: '#1890ff', marginRight: '8px' }"
              >
                {{ ball }}
              </span>
            </div>
          </div>
          <div style="width: 1px; height: 40px; background: #eee" />
          <div>
            <div style="font-size: 12px; color: #999; margin-bottom: 4px">开奖时间</div>
            <div style="font-size: 14px">{{ formatTime(latestDraw.drawTime) }}</div>
          </div>
        </NSpace>
      </div>
      <div v-else style="padding: 24px; text-align: center; color: #999">暂无开奖数据</div>
    </NCard>

    <!-- 历史开奖记录（只读） -->
    <NCard title="开奖记录" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData">
          <template #default />
        </TableHeaderOperation>
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="820"
        :loading="loading"
        remote
        :row-key="row => row.issueId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
