<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchAdminMemberOrders, type MemberOrderDTO } from '@/service/api/business';

defineOptions({
  name: 'MemberOrder'
});

// 加载状态
const loading = ref(false);
const orderList = ref<MemberOrderDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  userName: '',
  payStatus: null as number | null
});

// 支付方式映射（1=微信, 2=支付宝）
const payTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '微信', type: 'success' },
  2: { label: '支付宝', type: 'info' }
};

// 支付状态映射（0=待支付, 1=已支付, 2=已取消）
const payStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '待支付', type: 'warning' },
  1: { label: '已支付', type: 'success' },
  2: { label: '已取消', type: 'default' }
};

// 支付状态下拉选项
const payStatusOptions = [
  { label: '待支付', value: 0 },
  { label: '已支付', value: 1 },
  { label: '已取消', value: 2 }
];

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchAdminMemberOrders({
      page: page.value,
      pageSize: pageSize.value,
      userName: searchForm.value.userName || undefined,
      payStatus: searchForm.value.payStatus ?? undefined
    });
    if (!error && data) {
      orderList.value = data.items || [];
      totalCount.value = data.totalCount || 0;
    } else {
      orderList.value = [];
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
  searchForm.value = { userName: '', payStatus: null };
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

// 列定义
const columns: DataTableColumns<MemberOrderDTO> = [
  {
    key: 'orderGuid',
    title: '订单号',
    align: 'center',
    minWidth: 180,
    ellipsis: { tooltip: true },
    render: row => row.orderGuid || '-'
  },
  { key: 'userName', title: '用户名', align: 'center', minWidth: 120 },
  { key: 'planName', title: '方案名称', align: 'center', width: 120 },
  { key: 'memberTypeName', title: '会员类型', align: 'center', width: 100 },
  {
    key: 'durationDays',
    title: '有效天数',
    align: 'center',
    width: 90,
    render: row => `${row.durationDays}天`
  },
  {
    key: 'orderAmount',
    title: '订单金额',
    align: 'right',
    width: 110,
    sorter: (a, b) => a.orderAmount - b.orderAmount,
    render: row => `${row.orderAmount.toLocaleString()} 币`
  },
  {
    key: 'payType',
    title: '支付方式',
    align: 'center',
    width: 100,
    render: row => {
      const item = payTypeMap[row.payType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: item.type, size: 'small', bordered: false }, { default: () => item.label });
    }
  },
  {
    key: 'payStatus',
    title: '支付状态',
    align: 'center',
    width: 100,
    render: row => {
      const item = payStatusMap[row.payStatus] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: item.type, size: 'small', bordered: false }, { default: () => item.label });
    }
  },
  {
    key: 'payTime',
    title: '支付时间',
    align: 'center',
    width: 170,
    render: row => (row.payTime ? new Date(row.payTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'expireTime',
    title: '到期时间',
    align: 'center',
    width: 170,
    render: row => (row.expireTime ? new Date(row.expireTime).toLocaleString('zh-CN') : '-')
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
            <NInput v-model:value="searchForm.userName" placeholder="输入用户名" clearable style="width: 180px" />
          </NFormItem>
          <NFormItem label="支付状态">
            <NSelect
              v-model:value="searchForm.payStatus"
              :options="payStatusOptions"
              placeholder="请选择"
              clearable
              style="width: 160px"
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
      <NCard title="会员订单" :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="orderList"
          :loading="loading"
          size="small"
          :row-key="row => row.orderId"
          :scroll-x="1700"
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
