<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'content_activity'
});

interface ActivityRecord {
  id: number;
  name: string;
  type: 'recharge' | 'sign' | 'invite' | 'discount';
  startTime: string;
  endTime: string;
  participants: number;
  status: 'ongoing' | 'ended' | 'pending';
}

const typeTagMap: Record<string, NaiveUI.ThemeColor> = {
  recharge: 'success',
  sign: 'primary',
  invite: 'info',
  discount: 'warning'
};

const typeLabel: Record<string, string> = {
  recharge: '充值返利',
  sign: '签到活动',
  invite: '邀请奖励',
  discount: '限时折扣'
};

const statusTagMap: Record<string, NaiveUI.ThemeColor> = {
  ongoing: 'success',
  ended: 'default',
  pending: 'warning'
};

const statusLabel: Record<string, string> = {
  ongoing: '进行中',
  ended: '已结束',
  pending: '未开始'
};

const tableData = ref<ActivityRecord[]>([
  { id: 1, name: '端午充值返利活动', type: 'recharge', startTime: '2026-06-14 00:00:00', endTime: '2026-06-20 23:59:59', participants: 856, status: 'ongoing' },
  { id: 2, name: '每日签到送智币', type: 'sign', startTime: '2026-06-08 00:00:00', endTime: '2026-07-08 23:59:59', participants: 1234, status: 'ongoing' },
  { id: 3, name: '邀请好友赢大奖', type: 'invite', startTime: '2026-06-01 00:00:00', endTime: '2026-06-30 23:59:59', participants: 456, status: 'ongoing' },
  { id: 4, name: '会员方案限时5折', type: 'discount', startTime: '2026-06-05 00:00:00', endTime: '2026-06-12 23:59:59', participants: 678, status: 'ended' },
  { id: 5, name: '夏季狂欢节', type: 'recharge', startTime: '2026-07-01 00:00:00', endTime: '2026-07-31 23:59:59', participants: 0, status: 'pending' },
  { id: 6, name: '五一充值双倍返', type: 'recharge', startTime: '2026-05-01 00:00:00', endTime: '2026-05-07 23:59:59', participants: 2345, status: 'ended' }
]);

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<ActivityRecord> = [
  { key: 'id', title: '活动ID', align: 'center', width: 80 },
  { key: 'name', title: '活动名称', align: 'center', minWidth: 160 },
  {
    key: 'type',
    title: '类型',
    align: 'center',
    width: 110,
    render: row => <NTag type={typeTagMap[row.type]} size="small">{typeLabel[row.type]}</NTag>
  },
  { key: 'startTime', title: '开始时间', align: 'center', minWidth: 160 },
  { key: 'endTime', title: '结束时间', align: 'center', minWidth: 160 },
  {
    key: 'participants',
    title: '参与人数',
    align: 'center',
    width: 100,
    render: row => `${row.participants}`
  },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => <NTag type={statusTagMap[row.status]} size="small">{statusLabel[row.status]}</NTag>
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 140,
    render: () => (
      <div class="flex-center gap-8px">
        <NButton type="primary" text size="small">编辑</NButton>
        <NButton type="info" text size="small">数据</NButton>
        <NPopconfirm>
          {{
            default: () => '确认删除该活动？',
            trigger: () => <NButton type="error" text size="small">删除</NButton>
          }}
        </NPopconfirm>
      </div>
    )
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="活动管理" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary">
            <template #icon>
              <icon-ic-round-plus />
            </template>
            创建活动
          </NButton>
        </template>
      </NCard>

      <NCard :bordered="false" size="small">
        <NDataTable
          :columns="columns"
          :data="tableData"
          :pagination="pagination"
          :bordered="false"
          size="small"
          :scroll-x="1200"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
