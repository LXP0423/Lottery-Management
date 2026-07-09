<script setup lang="tsx">
import { computed, ref } from 'vue';
import { NButton, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({ name: 'MemberUser' });

interface MemberUser {
  id: string;
  username: string;
  nickname: string;
  memberType: '月卡VIP' | '季卡VIP' | '年卡VIP' | '体验卡';
  startTime: string;
  endTime: string;
  status: 'valid' | 'expired';
  amount: number;
}

const memberTypeOptions = [
  { label: '全部', value: '' },
  { label: '月卡VIP', value: '月卡VIP' },
  { label: '季卡VIP', value: '季卡VIP' },
  { label: '年卡VIP', value: '年卡VIP' },
  { label: '体验卡', value: '体验卡' }
];

const statusOptions = [
  { label: '全部', value: '' },
  { label: '有效', value: 'valid' },
  { label: '过期', value: 'expired' }
];

const memberTagType: Record<MemberUser['memberType'], NaiveUI.ThemeColor> = {
  月卡VIP: 'info',
  季卡VIP: 'primary',
  年卡VIP: 'error',
  体验卡: 'default'
};

const searchData = ref({
  username: '',
  memberType: '',
  status: ''
});

const allData: MemberUser[] = [
  { id: 'U001', username: 'lottery_king', nickname: '彩票之王', memberType: '年卡VIP', startTime: '2024-01-01', endTime: '2024-12-31', status: 'valid', amount: 2800 },
  { id: 'U002', username: 'lucky_888', nickname: '幸运888', memberType: '季卡VIP', startTime: '2024-01-05', endTime: '2024-04-05', status: 'valid', amount: 800 },
  { id: 'U003', username: 'ssq_master', nickname: '双色球大师', memberType: '月卡VIP', startTime: '2024-01-10', endTime: '2024-02-10', status: 'valid', amount: 300 },
  { id: 'U004', username: 'dlt_pro', nickname: '大乐透达人', memberType: '月卡VIP', startTime: '2023-12-01', endTime: '2023-12-31', status: 'expired', amount: 300 },
  { id: 'U005', username: 'football_fan', nickname: '足球迷', memberType: '年卡VIP', startTime: '2023-06-15', endTime: '2024-06-14', status: 'valid', amount: 2800 },
  { id: 'U006', username: 'win_winner', nickname: '常胜将军', memberType: '季卡VIP', startTime: '2023-10-01', endTime: '2023-12-31', status: 'expired', amount: 800 },
  { id: 'U007', username: 'rich_man', nickname: '财富密码', memberType: '年卡VIP', startTime: '2024-01-08', endTime: '2025-01-07', status: 'valid', amount: 2800 },
  { id: 'U008', username: 'lottery_new', nickname: '新手小白', memberType: '体验卡', startTime: '2024-01-12', endTime: '2024-01-19', status: 'valid', amount: 50 },
  { id: 'U009', username: 'qxc_expert', nickname: '七星彩专家', memberType: '月卡VIP', startTime: '2023-12-15', endTime: '2024-01-14', status: 'expired', amount: 300 },
  { id: 'U010', username: 'kl8_lover', nickname: '快乐8爱好者', memberType: '季卡VIP', startTime: '2024-01-03', endTime: '2024-04-03', status: 'valid', amount: 800 },
  { id: 'U011', username: 'smart_pick', nickname: '智选达人', memberType: '月卡VIP', startTime: '2024-01-14', endTime: '2024-02-14', status: 'valid', amount: 300 },
  { id: 'U012', username: 'basketball_king', nickname: '篮球之王', memberType: '体验卡', startTime: '2023-12-20', endTime: '2023-12-27', status: 'expired', amount: 50 }
];

const filteredData = computed(() => {
  return allData.filter(item => {
    if (searchData.value.username && !item.username.includes(searchData.value.username) && !item.nickname.includes(searchData.value.username)) return false;
    if (searchData.value.memberType && item.memberType !== searchData.value.memberType) return false;
    if (searchData.value.status && item.status !== searchData.value.status) return false;
    return true;
  });
});

function handleReset() {
  searchData.value = { username: '', memberType: '', status: '' };
}

const columns: DataTableColumns<MemberUser> = [
  { key: 'id', title: 'ID', align: 'center', width: 80 },
  { key: 'username', title: '用户名', align: 'center', minWidth: 120 },
  { key: 'nickname', title: '昵称', align: 'center', minWidth: 110 },
  {
    key: 'memberType',
    title: '会员类型',
    align: 'center',
    width: 110,
    render: row => <NTag type={memberTagType[row.memberType]} size="small">{row.memberType}</NTag>
  },
  { key: 'startTime', title: '开始时间', align: 'center', width: 120 },
  { key: 'endTime', title: '到期时间', align: 'center', width: 120 },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => (
      <NTag type={row.status === 'valid' ? 'success' : 'default'} size="small">
        {row.status === 'valid' ? '有效' : '过期'}
      </NTag>
    )
  },
  {
    key: 'amount',
    title: '支付金额',
    align: 'center',
    width: 110,
    render: row => `${row.amount} 币`
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 100,
    fixed: 'right',
    render: () => (
      <NButton size="small" type="primary" ghost>
        查看
      </NButton>
    )
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="搜索筛选" :bordered="false" size="small">
        <NForm label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:8" label="用户名">
              <NInput v-model:value="searchData.username" placeholder="请输入用户名或昵称" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:8" label="会员类型">
              <NSelect v-model:value="searchData.memberType" :options="memberTypeOptions" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:8" label="状态">
              <NSelect v-model:value="searchData.status" :options="statusOptions" />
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
      <NCard title="用户会员" :bordered="false" size="small">
        <NDataTable :columns="columns" :data="filteredData" size="small" :scroll-x="1050" />
      </NCard>
    </NSpace>
  </div>
</template>
