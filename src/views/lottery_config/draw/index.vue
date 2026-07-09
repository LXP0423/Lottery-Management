<script setup lang="ts">
import { h, onMounted, ref, watch } from 'vue';
import { NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchLotteryIssues, fetchLatestDraw, type IssueItemDTO, type LatestDrawDTO } from '@/service/api/business';

defineOptions({
  name: 'lottery_config_draw'
});

// 加载状态
const loadingLatest = ref(false);
const loadingList = ref(false);
const latestDraw = ref<LatestDrawDTO | null>(null);
const issueList = ref<IssueItemDTO[]>([]);

// 彩种选项
const lotteryOptions = [
  { label: '双色球', value: 1 },
  { label: '福彩3D', value: 2 },
  { label: '快乐8', value: 3 },
  { label: '七乐彩', value: 4 },
  { label: '大乐透', value: 5 },
  { label: '排列3', value: 6 },
  { label: '排列5', value: 7 },
  { label: '七星彩', value: 8 }
];

// 默认选中双色球
const lotteryTypeId = ref<number>(1);

// 开奖状态映射
const drawStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '未开奖', type: 'default' },
  1: { label: '待开奖', type: 'warning' },
  2: { label: '已开奖', type: 'success' }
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

// 解析开奖号码：格式 "01,02,03,04,05,06+07"
function parseDrawNumber(drawNumber: string): { reds: string[]; blues: string[] } {
  if (!drawNumber) return { reds: [], blues: [] };
  const [redPart, bluePart] = drawNumber.split('+');
  const reds = redPart ? redPart.split(',').map(s => s.trim()).filter(Boolean) : [];
  const blues = bluePart ? bluePart.split(',').map(s => s.trim()).filter(Boolean) : [];
  return { reds, blues };
}

// 格式化时间
function formatTime(time: string): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

// 渲染最新开奖的球（使用 LatestDrawDTO 的 reds / blues 数组）
function renderLatestBalls(reds: string[], blues: string[]) {
  const children: any[] = [];
  reds.forEach(ball => {
    children.push(h('span', { style: { ...bigBallStyle, background: '#e23636', marginRight: '8px' } }, ball));
  });
  if (blues.length > 0) {
    children.push(
      h('span', { style: { display: 'inline-block', width: '1px', height: '24px', background: '#ddd', margin: '0 8px' } })
    );
  }
  blues.forEach(ball => {
    children.push(h('span', { style: { ...bigBallStyle, background: '#1890ff', marginRight: '8px' } }, ball));
  });
  return h('div', { style: { display: 'flex', alignItems: 'center', flexWrap: 'wrap' } }, children);
}

// 渲染表格中的开奖号码（字符串格式）
function renderTableDrawNumber(drawNumber: string | null) {
  if (!drawNumber) {
    return h('span', { style: { color: '#999' } }, '-');
  }
  const { reds, blues } = parseDrawNumber(drawNumber);
  const children: any[] = [];
  reds.forEach(ball => {
    children.push(h('span', { style: { ...smallBallStyle, background: '#e23636', marginRight: '4px' } }, ball));
  });
  blues.forEach(ball => {
    children.push(h('span', { style: { ...smallBallStyle, background: '#1890ff', marginRight: '4px' } }, ball));
  });
  return h('div', { style: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' } }, children);
}

// 加载最新开奖
async function loadLatestDraw() {
  loadingLatest.value = true;
  try {
    const { data, error } = await fetchLatestDraw(lotteryTypeId.value);
    if (!error && data) {
      latestDraw.value = data;
    } else {
      latestDraw.value = null;
    }
  } finally {
    loadingLatest.value = false;
  }
}

// 加载历史期号
async function loadIssueList() {
  loadingList.value = true;
  try {
    const { data, error } = await fetchLotteryIssues(lotteryTypeId.value);
    if (!error && data) {
      issueList.value = data || [];
    } else {
      issueList.value = [];
    }
  } finally {
    loadingList.value = false;
  }
}

// 彩种变化时重新加载全部数据
watch(lotteryTypeId, () => {
  loadLatestDraw();
  loadIssueList();
});

// 表格列定义
const columns: DataTableColumns<IssueItemDTO> = [
  { key: 'issueNo', title: '期号', align: 'center', width: 140 },
  {
    key: 'drawNumber',
    title: '开奖号码',
    align: 'center',
    minWidth: 260,
    render: row => renderTableDrawNumber(row.drawNumber)
  },
  {
    key: 'drawStatus',
    title: '开奖状态',
    align: 'center',
    width: 110,
    render: row => {
      const s = drawStatusMap[row.drawStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: s.type, size: 'small', bordered: false }, { default: () => s.label });
    }
  },
  {
    key: 'drawTime',
    title: '开奖时间',
    align: 'center',
    width: 180,
    render: row => formatTime(row.drawTime)
  }
];

onMounted(() => {
  loadLatestDraw();
  loadIssueList();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 彩种选择 -->
      <NCard :bordered="false" class="card-wrapper">
        <NForm label-placement="left" :show-feedback="false" inline>
          <NFormItem label="彩种">
            <NSelect
              v-model:value="lotteryTypeId"
              :options="lotteryOptions"
              placeholder="请选择彩种"
              style="width: 180px;"
            />
          </NFormItem>
        </NForm>
      </NCard>

      <!-- 最新开奖信息 -->
      <NCard title="最新开奖" :bordered="false" class="card-wrapper">
        <div v-if="loadingLatest" style="padding: 24px; text-align: center; color: #999;">加载中...</div>
        <div v-else-if="latestDraw" style="padding: 12px 8px;">
          <NSpace align="center" :size="24">
            <div>
              <div style="font-size: 12px; color: #999; margin-bottom: 4px;">期号</div>
              <div style="font-size: 18px; font-weight: 600;">{{ latestDraw.issueNo }}</div>
            </div>
            <div style="width: 1px; height: 40px; background: #eee;" />
            <div>
              <div style="font-size: 12px; color: #999; margin-bottom: 8px;">开奖号码</div>
              <component :is="renderLatestBalls(latestDraw.reds || [], latestDraw.blues || [])" />
            </div>
            <div style="width: 1px; height: 40px; background: #eee;" />
            <div>
              <div style="font-size: 12px; color: #999; margin-bottom: 4px;">开奖时间</div>
              <div style="font-size: 14px;">{{ formatTime(latestDraw.drawTime) }}</div>
            </div>
          </NSpace>
        </div>
        <div v-else style="padding: 24px; text-align: center; color: #999;">暂无开奖数据</div>
      </NCard>

      <!-- 历史开奖记录 -->
      <NCard title="开奖记录" :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="issueList"
          :loading="loadingList"
          size="small"
          :row-key="row => row.issueNo"
          :scroll-x="700"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
