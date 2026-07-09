<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchSystemAlertSearch,
  fetchResolveAlert,
  fetchDeleteAlert,
  type SystemAlertDTO
} from '@/service/api/business';

defineOptions({
  name: 'SystemAlert'
});

// 加载状态
const loading = ref(false);
const alertList = ref<SystemAlertDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件（isResolved 用数字 1/0，调用 API 时转为布尔）
const searchForm = ref({
  alertLevel: null as number | null,
  alertType: '',
  isResolved: null as number | null
});

// 告警级别映射：1=info, 2=warning, 3=error, 4=critical
const alertLevelMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '提示', type: 'info' },
  2: { label: '警告', type: 'warning' },
  3: { label: '错误', type: 'error' },
  4: { label: '严重', type: 'error' }
};

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchSystemAlertSearch({
      page: page.value,
      pageSize: pageSize.value,
      alertLevel: searchForm.value.alertLevel ?? undefined,
      alertType: searchForm.value.alertType || undefined,
      isResolved: searchForm.value.isResolved === null ? undefined : searchForm.value.isResolved === 1
    });
    if (!error && data) {
      alertList.value = data.items || [];
      totalCount.value = data.totalCount || 0;
    } else {
      alertList.value = [];
      totalCount.value = 0;
    }
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  page.value = 1;
  loadData();
}

function handleReset() {
  searchForm.value = { alertLevel: null, alertType: '', isResolved: null };
  page.value = 1;
  loadData();
}

function handlePageChange(p: number) {
  page.value = p;
  loadData();
}

function handlePageSizeChange(ps: number) {
  pageSize.value = ps;
  page.value = 1;
  loadData();
}

// ===== 解决告警 =====
async function handleResolve(row: SystemAlertDTO) {
  const { data, error } = await fetchResolveAlert(row.alertId, {});
  if (!error && data) {
    window.$message?.success('告警已标记为解决');
    loadData();
  }
}

// ===== 删除告警 =====
async function handleDelete(row: SystemAlertDTO) {
  const { data, error } = await fetchDeleteAlert(row.alertId);
  if (!error && data) {
    window.$message?.success('告警已删除');
    loadData();
  }
}

// 列定义
const columns: DataTableColumns<SystemAlertDTO> = [
  {
    key: 'alertLevel',
    title: '告警级别',
    align: 'center',
    width: 100,
    render: row => {
      const item = alertLevelMap[row.alertLevel] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: item.type, size: 'small', bordered: false }, { default: () => item.label });
    }
  },
  { key: 'alertType', title: '告警类型', align: 'center', width: 120 },
  {
    key: 'title',
    title: '标题',
    align: 'center',
    minWidth: 160,
    ellipsis: { tooltip: true }
  },
  {
    key: 'message',
    title: '内容',
    align: 'center',
    minWidth: 200,
    ellipsis: { tooltip: true },
    render: row => row.message || '-'
  },
  {
    key: 'source',
    title: '来源',
    align: 'center',
    width: 120,
    render: row => row.source || '-'
  },
  {
    key: 'isResolved',
    title: '处理状态',
    align: 'center',
    width: 100,
    render: row =>
      h(
        NTag,
        { type: row.isResolved ? 'success' : 'error', size: 'small', bordered: false },
        { default: () => (row.isResolved ? '已解决' : '待处理') }
      )
  },
  {
    key: 'createTime',
    title: '创建时间',
    align: 'center',
    width: 170,
    render: row => (row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'resolvedTime',
    title: '解决时间',
    align: 'center',
    width: 170,
    render: row => (row.resolvedTime ? new Date(row.resolvedTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 150,
    fixed: 'right',
    render: row =>
      h(NSpace, { justify: 'center', size: 'small' }, {
        default: () => [
          h(
            NButton,
            {
              size: 'small',
              type: 'primary',
              ghost: true,
              disabled: row.isResolved,
              onClick: () => handleResolve(row)
            },
            { default: () => '解决' }
          ),
          h(
            NPopconfirm,
            { onPositiveClick: () => handleDelete(row) },
            {
              trigger: () =>
                h(NButton, { size: 'small', type: 'error', ghost: true }, { default: () => '删除' }),
              default: () => `确认删除告警 ${row.title}？`
            }
          )
        ]
      })
  }
];

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 搜索区 -->
      <NCard :bordered="false" class="card-wrapper">
        <NForm label-placement="left" :show-feedback="false" inline>
          <NFormItem label="告警级别">
            <NSelect
              v-model:value="searchForm.alertLevel"
              placeholder="全部"
              clearable
              :options="[
                { label: '提示', value: 1 },
                { label: '警告', value: 2 },
                { label: '错误', value: 3 },
                { label: '严重', value: 4 }
              ]"
              style="width: 140px"
            />
          </NFormItem>
          <NFormItem label="告警类型">
            <NInput
              v-model:value="searchForm.alertType"
              placeholder="输入告警类型"
              clearable
              style="width: 180px"
            />
          </NFormItem>
          <NFormItem label="处理状态">
            <NSelect
              v-model:value="searchForm.isResolved"
              placeholder="全部"
              clearable
              :options="[
                { label: '待解决', value: 1 },
                { label: '已解决', value: 0 }
              ]"
              style="width: 140px"
            />
          </NFormItem>
          <NFormItem>
            <NSpace>
              <NButton type="primary" @click="handleSearch">
                <template #icon><SvgIcon icon="mdi:magnify" /></template>
                搜索
              </NButton>
              <NButton @click="handleReset">
                <template #icon><SvgIcon icon="mdi:refresh" /></template>
                重置
              </NButton>
            </NSpace>
          </NFormItem>
        </NForm>
      </NCard>

      <!-- 告警表格 -->
      <NCard title="系统告警" :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="alertList"
          :loading="loading"
          size="small"
          :row-key="row => row.alertId"
          :scroll-x="1200"
          remote
          :pagination="{
            page: page,
            pageSize: pageSize,
            itemCount: totalCount,
            showSizePicker: true,
            pageSizes: [20, 50, 100],
            onChange: handlePageChange,
            onUpdatePageSize: handlePageSizeChange
          }"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
