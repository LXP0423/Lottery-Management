<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchAdminAccountRecords, type AdminAccountRecordDTO } from '@/service/api/business';

defineOptions({
  name: 'FinanceConsume'
});

// 加载状态
const loading = ref(false);
const recordList = ref<AdminAccountRecordDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  userName: '',
  dateRange: null as [number, number] | null
});

// 业务类型映射（1=充值, 2=缩水, 3=会员, 4=跟单 等）
const businessTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '充值', type: 'success' },
  2: { label: '缩水', type: 'info' },
  3: { label: '会员', type: 'warning' },
  4: { label: '跟单', type: 'primary' },
  5: { label: '提现', type: 'error' },
  6: { label: '佣金', type: 'default' }
};

// 交易状态映射（1=成功, 2=失败）
const tradeStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '成功', type: 'success' },
  2: { label: '失败', type: 'error' }
};

// 加载数据（固定筛选 tradeType=2 消费记录）
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchAdminAccountRecords({
      page: page.value,
      pageSize: pageSize.value,
      tradeType: 2,
      startTime: searchForm.value.dateRange ? new Date(searchForm.value.dateRange[0]).toISOString() : undefined,
      endTime: searchForm.value.dateRange ? new Date(searchForm.value.dateRange[1]).toISOString() : undefined
    });
    if (!error && data) {
      recordList.value = data.items || [];
      totalCount.value = data.totalCount || 0;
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
  searchForm.value = { userName: '', dateRange: null };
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

const columns: DataTableColumns<AdminAccountRecordDTO> = [
  { key: 'detailId', title: '记录ID', align: 'center', width: 90 },
  { key: 'userName', title: '用户名', align: 'center', minWidth: 100 },
  {
    key: 'tradeAmount',
    title: '交易金额',
    align: 'right',
    width: 120,
    sorter: (a, b) => a.tradeAmount - b.tradeAmount,
    render: row => `${row.tradeAmount.toLocaleString()} 币`
  },
  {
    key: 'beforeBalance',
    title: '交易前余额',
    align: 'right',
    width: 120,
    render: row => `${row.beforeBalance.toLocaleString()} 币`
  },
  {
    key: 'afterBalance',
    title: '交易后余额',
    align: 'right',
    width: 120,
    render: row => `${row.afterBalance.toLocaleString()} 币`
  },
  {
    key: 'businessType',
    title: '业务类型',
    align: 'center',
    width: 100,
    render: row => {
      const item = businessTypeMap[row.businessType] || { label: '其他', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: item.type, size: 'small', bordered: false }, { default: () => item.label });
    }
  },
  {
    key: 'businessNo',
    title: '业务单号',
    align: 'center',
    minWidth: 160,
    ellipsis: { tooltip: true },
    render: row => row.businessNo || '-'
  },
  {
    key: 'tradeStatus',
    title: '交易状态',
    align: 'center',
    width: 90,
    render: row => {
      const status = tradeStatusMap[row.tradeStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: status.type, size: 'small', bordered: false }, { default: () => status.label });
    }
  },
  {
    key: 'remark',
    title: '备注',
    align: 'center',
    minWidth: 160,
    ellipsis: { tooltip: true },
    render: row => row.remark || '-'
  },
  {
    key: 'createTime',
    title: '创建时间',
    align: 'center',
    width: 170,
    sorter: 'default',
    render: row => (row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-')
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
          <NFormItem label="用户名">
            <NInput v-model:value="searchForm.userName" placeholder="输入用户名" clearable style="width: 160px" />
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

      <!-- 表格 -->
      <NCard :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="recordList"
          :loading="loading"
          size="small"
          :row-key="row => row.detailId"
          :scroll-x="1400"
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
