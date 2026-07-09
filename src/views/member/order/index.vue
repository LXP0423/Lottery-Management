<script setup lang="tsx">
import { computed, ref } from 'vue';
import { NButton, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({ name: 'MemberOrder' });

interface MemberOrder {
  id: string;
  orderNo: string;
  username: string;
  planName: string;
  amount: number;
  payMethod: '智币余额' | '微信' | '支付宝';
  status: 'pending' | 'paid' | 'cancelled' | 'refunded';
  createTime: string;
  payTime: string | null;
}

const statusOptions = [
  { label: '全部', value: '' },
  { label: '待支付', value: 'pending' },
  { label: '已支付', value: 'paid' },
  { label: '已取消', value: 'cancelled' },
  { label: '已退款', value: 'refunded' }
];

const statusConfig: Record<MemberOrder['status'], { label: string; type: NaiveUI.ThemeColor }> = {
  pending: { label: '待支付', type: 'warning' },
  paid: { label: '已支付', type: 'success' },
  cancelled: { label: '已取消', type: 'default' },
  refunded: { label: '已退款', type: 'error' }
};

const payMethodTagType: Record<MemberOrder['payMethod'], NaiveUI.ThemeColor> = {
  智币余额: 'primary',
  微信: 'success',
  支付宝: 'info'
};

const searchData = ref({
  orderNo: '',
  username: '',
  status: '',
  dateRange: null as [number, number] | null
});

const allData: MemberOrder[] = [
  { id: '1', orderNo: 'ORD20240115001', username: 'lottery_king', planName: '年卡VIP', amount: 2800, payMethod: '智币余额', status: 'paid', createTime: '2024-01-01 10:15:30', payTime: '2024-01-01 10:15:35' },
  { id: '2', orderNo: 'ORD20240115002', username: 'lucky_888', planName: '季卡VIP', amount: 800, payMethod: '微信', status: 'paid', createTime: '2024-01-05 14:20:10', payTime: '2024-01-05 14:20:25' },
  { id: '3', orderNo: 'ORD20240115003', username: 'ssq_master', planName: '月卡VIP', amount: 300, payMethod: '支付宝', status: 'paid', createTime: '2024-01-10 09:30:00', payTime: '2024-01-10 09:30:15' },
  { id: '4', orderNo: 'ORD20240115004', username: 'dlt_pro', planName: '月卡VIP', amount: 300, payMethod: '智币余额', status: 'refunded', createTime: '2023-12-01 11:00:00', payTime: '2023-12-01 11:00:10' },
  { id: '5', orderNo: 'ORD20240115005', username: 'football_fan', planName: '年卡VIP', amount: 2800, payMethod: '微信', status: 'paid', createTime: '2023-06-15 16:45:22', payTime: '2023-06-15 16:45:40' },
  { id: '6', orderNo: 'ORD20240115006', username: 'win_winner', planName: '季卡VIP', amount: 800, payMethod: '支付宝', status: 'refunded', createTime: '2023-10-01 13:10:05', payTime: '2023-10-01 13:10:20' },
  { id: '7', orderNo: 'ORD20240115007', username: 'rich_man', planName: '年卡VIP', amount: 2800, payMethod: '智币余额', status: 'paid', createTime: '2024-01-08 18:00:00', payTime: '2024-01-08 18:00:05' },
  { id: '8', orderNo: 'ORD20240115008', username: 'lottery_new', planName: '体验卡', amount: 50, payMethod: '微信', status: 'paid', createTime: '2024-01-12 10:30:15', payTime: '2024-01-12 10:30:30' },
  { id: '9', orderNo: 'ORD20240115009', username: 'qxc_expert', planName: '月卡VIP', amount: 300, payMethod: '智币余额', status: 'cancelled', createTime: '2023-12-15 08:20:00', payTime: null },
  { id: '10', orderNo: 'ORD20240115010', username: 'kl8_lover', planName: '季卡VIP', amount: 800, payMethod: '支付宝', status: 'paid', createTime: '2024-01-03 15:40:18', payTime: '2024-01-03 15:40:30' },
  { id: '11', orderNo: 'ORD20240115011', username: 'smart_pick', planName: '月卡VIP', amount: 300, payMethod: '微信', status: 'pending', createTime: '2024-01-14 20:00:00', payTime: null },
  { id: '12', orderNo: 'ORD20240115012', username: 'basketball_king', planName: '体验卡', amount: 50, payMethod: '智币余额', status: 'cancelled', createTime: '2023-12-20 12:15:00', payTime: null },
  { id: '13', orderNo: 'ORD20240115013', username: 'lottery_king', planName: '月卡VIP', amount: 300, payMethod: '微信', status: 'paid', createTime: '2023-12-01 09:00:00', payTime: '2023-12-01 09:00:10' },
  { id: '14', orderNo: 'ORD20240115014', username: 'lucky_888', planName: '体验卡', amount: 50, payMethod: '支付宝', status: 'refunded', createTime: '2023-11-15 14:30:00', payTime: '2023-11-15 14:30:15' },
  { id: '15', orderNo: 'ORD20240115015', username: 'ssq_master', planName: '年卡VIP', amount: 2800, payMethod: '智币余额', status: 'pending', createTime: '2024-01-14 22:30:00', payTime: null }
];

const filteredData = computed(() => {
  return allData.filter(item => {
    if (searchData.value.orderNo && !item.orderNo.includes(searchData.value.orderNo)) return false;
    if (searchData.value.username && !item.username.includes(searchData.value.username)) return false;
    if (searchData.value.status && item.status !== searchData.value.status) return false;
    return true;
  });
});

function handleReset() {
  searchData.value = { orderNo: '', username: '', status: '', dateRange: null };
}

const columns: DataTableColumns<MemberOrder> = [
  { key: 'orderNo', title: '订单号', align: 'center', width: 160 },
  { key: 'username', title: '用户名', align: 'center', minWidth: 120 },
  { key: 'planName', title: '方案名称', align: 'center', width: 110 },
  {
    key: 'amount',
    title: '金额(智币)',
    align: 'center',
    width: 110,
    render: row => `${row.amount} 币`
  },
  {
    key: 'payMethod',
    title: '支付方式',
    align: 'center',
    width: 100,
    render: row => <NTag type={payMethodTagType[row.payMethod]} size="small">{row.payMethod}</NTag>
  },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => {
      const config = statusConfig[row.status];
      return <NTag type={config.type} size="small">{config.label}</NTag>;
    }
  },
  { key: 'createTime', title: '创建时间', align: 'center', width: 170 },
  {
    key: 'payTime',
    title: '支付时间',
    align: 'center',
    width: 170,
    render: row => row.payTime ?? '-'
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 90,
    fixed: 'right',
    render: row => {
      if (row.status !== 'paid') {
        return <span style={{ color: '#c0c4cc' }}>-</span>;
      }
      return (
        <NButton size="small" type="error" ghost>
          退款
        </NButton>
      );
    }
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="搜索筛选" :bordered="false" size="small">
        <NForm label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="订单号">
              <NInput v-model:value="searchData.orderNo" placeholder="请输入订单号" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="用户名">
              <NInput v-model:value="searchData.username" placeholder="请输入用户名" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="状态">
              <NSelect v-model:value="searchData.status" :options="statusOptions" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="日期范围">
              <NDatePicker v-model:value="searchData.dateRange" type="daterange" clearable class="w-full" />
            </NFormItemGi>
            <NFormItemGi span="24">
              <NSpace justify="end">
                <NButton @click="handleReset">重置</NButton>
                <NButton type="primary" ghost>查询</NButton>
              </NSpace>
            </NFormItemGi>
          </NGrid>
        </NForm>
      </NCard>
      <NCard title="会员订单" :bordered="false" size="small">
        <NDataTable :columns="columns" :data="filteredData" size="small" :scroll-x="1300" />
      </NCard>
    </NSpace>
  </div>
</template>
