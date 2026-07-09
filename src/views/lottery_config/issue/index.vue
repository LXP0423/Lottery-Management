<script setup lang="ts">
import { h, onMounted, ref, watch } from 'vue';
import { NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchLotteryIssues, type IssueItemDTO } from '@/service/api/business';

defineOptions({
  name: 'lottery_config_issue'
});

// 加载状态
const loading = ref(false);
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

// 球基础样式
const ballBaseStyle: Record<string, string | number> = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '22px',
  height: '22px',
  borderRadius: '50%',
  color: '#fff',
  fontSize: '11px',
  fontWeight: 600,
  marginRight: '4px'
};

// 解析开奖号码：格式 "01,02,03,04,05,06+07"
function parseDrawNumber(drawNumber: string): { reds: string[]; blues: string[] } {
  if (!drawNumber) return { reds: [], blues: [] };
  const [redPart, bluePart] = drawNumber.split('+');
  const reds = redPart ? redPart.split(',').map(s => s.trim()).filter(Boolean) : [];
  const blues = bluePart ? bluePart.split(',').map(s => s.trim()).filter(Boolean) : [];
  return { reds, blues };
}

// 渲染开奖号码
function renderDrawNumber(drawNumber: string | null) {
  if (!drawNumber) {
    return h('span', { style: { color: '#999' } }, '-');
  }
  const { reds, blues } = parseDrawNumber(drawNumber);
  const children: any[] = [];
  reds.forEach(ball => {
    children.push(h('span', { style: { ...ballBaseStyle, background: '#e23636' } }, ball));
  });
  blues.forEach(ball => {
    children.push(h('span', { style: { ...ballBaseStyle, background: '#1890ff' } }, ball));
  });
  return h('div', { style: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' } }, children);
}

// 格式化时间
function formatTime(time: string): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

// 加载期号数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchLotteryIssues(lotteryTypeId.value);
    if (!error && data) {
      issueList.value = data || [];
    } else {
      issueList.value = [];
    }
  } finally {
    loading.value = false;
  }
}

// 彩种变化时重新加载
watch(lotteryTypeId, () => {
  loadData();
});

// 表格列定义
const columns: DataTableColumns<IssueItemDTO> = [
  { key: 'issueNo', title: '期号', align: 'center', width: 140 },
  {
    key: 'drawNumber',
    title: '开奖号码',
    align: 'center',
    minWidth: 260,
    render: row => renderDrawNumber(row.drawNumber)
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
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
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
      <NCard title="期号管理" :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="issueList"
          :loading="loading"
          size="small"
          :row-key="row => row.issueNo"
          :scroll-x="700"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
