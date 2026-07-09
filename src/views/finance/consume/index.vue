<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'FinanceConsume'
});

interface ConsumeRecord {
  id: number;
  flowNo: string;
  userName: string;
  type: 'plan' | 'member' | 'other';
  description: string;
  amount: number;
  balance: number;
  time: string;
}

const typeOptions = [
  { label: '购买方案', value: 'plan' },
  { label: '开通会员', value: 'member' },
  { label: '其他', value: 'other' }
];

const searchForm = ref({
  userName: '',
  type: null as null | string,
  dateRange: null as null | [number, number]
});

const typeTagMap: Record<string, NaiveUI.ThemeColor> = {
  plan: 'primary',
  member: 'success',
  other: 'default'
};

const typeLabel: Record<string, string> = {
  plan: '购买方案',
  member: '开通会员',
  other: '其他'
};

function generateMockData(): ConsumeRecord[] {
  const users = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '郑明', '王芳', '刘强', '陈静', '杨光', '马丽', '胡涛'];
  const plans = ['双色球缩水方案', '大乐透精选方案', '快乐8胆拖方案', '排列三直选方案', '七乐彩复式方案', '会员月卡', '会员季卡', '会员年卡'];
  const types: Array<'plan' | 'member' | 'other'> = ['plan', 'plan', 'plan', 'member', 'other'];
  const list: ConsumeRecord[] = [];
  let balance = 5000;
  for (let i = 0; i < 15; i += 1) {
    const type = types[i % types.length];
    const amount = type === 'member' ? [300, 800, 2800][i % 3] : [5, 10, 20, 50, 99][i % 5];
    balance -= amount;
    list.push({
      id: i + 1,
      flowNo: `CS20260615${String(i + 1).padStart(6, '0')}`,
      userName: users[i],
      type,
      description: type === 'plan' ? plans[i % 5] : type === 'member' ? plans[5 + (i % 3)] : '其他消费',
      amount,
      balance,
      time: `2026-06-${String(15 - Math.floor(i / 2)).padStart(2, '0')} ${String(8 + (i % 12)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:45`
    });
  }
  return list;
}

const tableData = ref<ConsumeRecord[]>(generateMockData());

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<ConsumeRecord> = [
  { key: 'flowNo', title: '流水号', align: 'center', minWidth: 180 },
  { key: 'userName', title: '用户名', align: 'center', minWidth: 100 },
  {
    key: 'type',
    title: '类型',
    align: 'center',
    minWidth: 100,
    render: row => <NTag type={typeTagMap[row.type]} size="small">{typeLabel[row.type]}</NTag>
  },
  { key: 'description', title: '描述', align: 'center', minWidth: 160 },
  {
    key: 'amount',
    title: '变动数量',
    align: 'center',
    minWidth: 110,
    render: row => <span class="text-error">-{row.amount} 币</span>
  },
  {
    key: 'balance',
    title: '交易后余额',
    align: 'center',
    minWidth: 110,
    render: row => `${row.balance} 币`
  },
  { key: 'time', title: '时间', align: 'center', minWidth: 160 }
];

const summary = ref({
  total: 12680,
  today: 580,
  month: 4320
});

function handleSearch() {
  pagination.value.page = 1;
}

function handleReset() {
  searchForm.value = {
    userName: '',
    type: null,
    dateRange: null
  };
}
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NGrid :cols="3" :x-gap="16" :y-gap="16" responsive="screen">
        <NGridItem>
          <NCard :bordered="false" size="small">
            <NStatistic label="总消费智币" :value="summary.total" />
          </NCard>
        </NGridItem>
        <NGridItem>
          <NCard :bordered="false" size="small">
            <NStatistic label="今日消费" :value="summary.today" />
          </NCard>
        </NGridItem>
        <NGridItem>
          <NCard :bordered="false" size="small">
            <NStatistic label="本月消费" :value="summary.month" />
          </NCard>
        </NGridItem>
      </NGrid>

      <NCard title="消费流水" :bordered="false" size="small">
        <NForm label-placement="left" :label-width="80" inline>
          <NFormItem label="用户名">
            <NInput v-model:value="searchForm.userName" placeholder="请输入用户名" clearable />
          </NFormItem>
          <NFormItem label="类型">
            <NSelect
              v-model:value="searchForm.type"
              placeholder="请选择"
              :options="typeOptions"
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
