<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'FinanceRecharge'
});

interface RechargeRecord {
  id: number;
  orderNo: string;
  userName: string;
  amount: number;
  coins: number;
  payMethod: 'wechat' | 'alipay';
  status: 'success' | 'fail' | 'pending';
  createTime: string;
}

const payMethodOptions = [
  { label: '微信', value: 'wechat' },
  { label: '支付宝', value: 'alipay' }
];

const statusOptions = [
  { label: '成功', value: 'success' },
  { label: '失败', value: 'fail' },
  { label: '待支付', value: 'pending' }
];

const searchForm = ref({
  userName: '',
  payMethod: null as null | string,
  status: null as null | string,
  dateRange: null as null | [number, number]
});

const payMethodTagMap: Record<string, NaiveUI.ThemeColor> = {
  wechat: 'success',
  alipay: 'primary'
};

const statusTagMap: Record<string, NaiveUI.ThemeColor> = {
  success: 'success',
  fail: 'error',
  pending: 'warning'
};

const payMethodLabel: Record<string, string> = {
  wechat: '微信',
  alipay: '支付宝'
};

const statusLabel: Record<string, string> = {
  success: '成功',
  fail: '失败',
  pending: '待支付'
};

function generateMockData(): RechargeRecord[] {
  const users = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '郑明', '王芳', '刘强', '陈静', '杨光', '马丽', '胡涛'];
  const amounts = [10, 20, 50, 100, 200, 500];
  const methods: Array<'wechat' | 'alipay'> = ['wechat', 'alipay'];
  const statuses: Array<'success' | 'fail' | 'pending'> = ['success', 'success', 'success', 'pending', 'fail'];
  const list: RechargeRecord[] = [];
  for (let i = 0; i < 15; i += 1) {
    const amount = amounts[i % amounts.length];
    list.push({
      id: i + 1,
      orderNo: `RC20260615${String(i + 1).padStart(6, '0')}`,
      userName: users[i],
      amount,
      coins: amount * 10,
      payMethod: methods[i % 2],
      status: statuses[i % statuses.length],
      createTime: `2026-06-${String(15 - Math.floor(i / 2)).padStart(2, '0')} ${String(8 + (i % 12)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:23`
    });
  }
  return list;
}

const tableData = ref<RechargeRecord[]>(generateMockData());

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<RechargeRecord> = [
  { key: 'orderNo', title: '订单号', align: 'center', minWidth: 180 },
  { key: 'userName', title: '用户名', align: 'center', minWidth: 100 },
  {
    key: 'amount',
    title: '充值金额(元)',
    align: 'center',
    minWidth: 120,
    render: row => `¥${row.amount.toFixed(2)}`
  },
  {
    key: 'coins',
    title: '获得智币',
    align: 'center',
    minWidth: 100,
    render: row => `${row.coins} 币`
  },
  {
    key: 'payMethod',
    title: '支付方式',
    align: 'center',
    minWidth: 100,
    render: row => <NTag type={payMethodTagMap[row.payMethod]} size="small">{payMethodLabel[row.payMethod]}</NTag>
  },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    minWidth: 90,
    render: row => <NTag type={statusTagMap[row.status]} size="small">{statusLabel[row.status]}</NTag>
  },
  { key: 'createTime', title: '充值时间', align: 'center', minWidth: 160 }
];

function handleSearch() {
  pagination.value.page = 1;
}

function handleReset() {
  searchForm.value = {
    userName: '',
    payMethod: null,
    status: null,
    dateRange: null
  };
}
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="充值记录" :bordered="false" size="small">
        <NForm label-placement="left" :label-width="80" inline>
          <NFormItem label="用户名">
            <NInput v-model:value="searchForm.userName" placeholder="请输入用户名" clearable />
          </NFormItem>
          <NFormItem label="支付方式">
            <NSelect
              v-model:value="searchForm.payMethod"
              placeholder="请选择"
              :options="payMethodOptions"
              clearable
              style="width: 160px"
            />
          </NFormItem>
          <NFormItem label="状态">
            <NSelect
              v-model:value="searchForm.status"
              placeholder="请选择"
              :options="statusOptions"
              clearable
              style="width: 160px"
            />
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
              <NButton type="primary" ghost @click="handleSearch">查询</NButton>
              <NButton @click="handleReset">重置</NButton>
            </NSpace>
          </NFormItem>
        </NForm>
      </NCard>

      <NCard :bordered="false" size="small">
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
