<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchUserSearch,
  fetchUserDetail,
  fetchAccountDetails,
  fetchBlockUser,
  fetchUnblockUser,
  fetchAdjustBalance,
  type UserDTO,
  type UserDetailDTO,
  type AccountDetailDTO
} from '@/service/api/business';

defineOptions({
  name: 'UserList'
});

// 加载状态
const loading = ref(false);
const userList = ref<UserDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  userName: '',
  mobile: '',
  email: '',
  status: null as number | null,
  permissionLevel: null as number | null
});

// 等级映射
const levelMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '普通用户', type: 'default' },
  2: { label: 'VIP', type: 'info' },
  3: { label: '店长', type: 'success' },
  4: { label: '代理', type: 'warning' },
  5: { label: '管理员', type: 'error' },
  6: { label: '超级管理员', type: 'error' }
};

const statusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '正常', type: 'success' },
  2: { label: '冻结', type: 'warning' },
  3: { label: '禁用', type: 'error' }
};

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchUserSearch({
      page: page.value,
      pageSize: pageSize.value,
      userName: searchForm.value.userName || undefined,
      mobile: searchForm.value.mobile || undefined,
      email: searchForm.value.email || undefined,
      status: searchForm.value.status ?? undefined,
      permissionLevel: searchForm.value.permissionLevel ?? undefined
    });
    if (!error && data) {
      userList.value = data.items || [];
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
  searchForm.value = { userName: '', mobile: '', email: '', status: null, permissionLevel: null };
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

// ===== 用户详情抽屉 =====
const detailVisible = ref(false);
const detailLoading = ref(false);
const userDetails = ref<UserDetailDTO | null>(null);
const accountDetails = ref<AccountDetailDTO[]>([]);
const accountPage = ref(1);
const accountTotal = ref(0);

async function handleView(row: UserDTO) {
  detailVisible.value = true;
  detailLoading.value = true;
  try {
    const { data, error } = await fetchUserDetail(row.userGuid);
    if (!error && data) {
      userDetails.value = data;
    }
    // 同时加载账户明细
    const { data: acctData, error: acctErr } = await fetchAccountDetails(
      row.userId,
      { page: 1, pageSize: 10 }
    );
    if (!acctErr && acctData) {
      accountDetails.value = acctData.items || [];
      accountTotal.value = acctData.totalCount || 0;
    }
  } finally {
    detailLoading.value = false;
  }
}

// ===== 封禁弹窗 =====
const blockVisible = ref(false);
const blockLoading = ref(false);
const blockTarget = ref<UserDTO | null>(null);
const blockForm = ref({
  blockUntil: null as number | null,
  reason: ''
});

function openBlockModal(row: UserDTO) {
  blockTarget.value = row;
  blockForm.value = { blockUntil: null, reason: '' };
  blockVisible.value = true;
}

async function confirmBlock() {
  if (!blockTarget.value) return;
  if (!blockForm.value.reason) {
    window.$message?.warning('请输入封禁原因');
    return;
  }
  blockLoading.value = true;
  try {
    const { data, error } = await fetchBlockUser(blockTarget.value.userId, {
      blockUntil: blockForm.value.blockUntil ? new Date(blockForm.value.blockUntil).toISOString() : null,
      reason: blockForm.value.reason
    });
    if (!error && data) {
      window.$message?.success('用户已封禁');
      blockVisible.value = false;
      loadData();
    }
  } finally {
    blockLoading.value = false;
  }
}

// ===== 解封 =====
async function handleUnblock(row: UserDTO) {
  const { data, error } = await fetchUnblockUser(row.userId);
  if (!error && data) {
    window.$message?.success('用户已解封');
    loadData();
  }
}

// ===== 余额调整弹窗 =====
const balanceVisible = ref(false);
const balanceLoading = ref(false);
const balanceTarget = ref<UserDTO | null>(null);
const balanceForm = ref({
  amount: null as number | null,
  reason: ''
});

function openBalanceModal(row: UserDTO) {
  balanceTarget.value = row;
  balanceForm.value = { amount: null, reason: '' };
  balanceVisible.value = true;
}

async function confirmAdjustBalance() {
  if (!balanceTarget.value) return;
  if (!balanceForm.value.amount || balanceForm.value.amount === 0) {
    window.$message?.warning('请输入调整金额（正数充值，负数扣减）');
    return;
  }
  balanceLoading.value = true;
  try {
    const { data, error } = await fetchAdjustBalance(balanceTarget.value.userId, {
      amount: balanceForm.value.amount,
      reason: balanceForm.value.reason || '管理员调整'
    });
    if (!error && data) {
      window.$message?.success('余额调整成功');
      balanceVisible.value = false;
      loadData();
    }
  } finally {
    balanceLoading.value = false;
  }
}

const columns: DataTableColumns<UserDTO> = [
  { key: 'userName', title: '用户名', align: 'center', minWidth: 100, sorter: 'default' },
  { key: 'nickName', title: '昵称', align: 'center', minWidth: 90 },
  { key: 'mobile', title: '手机号', align: 'center', width: 130 },
  { key: 'email', title: '邮箱', align: 'center', minWidth: 160, ellipsis: { tooltip: true } },
  {
    key: 'permissionLevel',
    title: '等级',
    align: 'center',
    width: 100,
    sorter: (a, b) => a.permissionLevel - b.permissionLevel,
    render: row => {
      const level = levelMap[row.permissionLevel] || levelMap[1];
      return h(NTag, { type: level.type, size: 'small', bordered: false }, { default: () => level.label });
    }
  },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 80,
    render: row => {
      const status = statusMap[row.status] || statusMap[1];
      return h(NTag, { type: status.type, size: 'small', bordered: false }, { default: () => status.label });
    }
  },
  {
    key: 'serviceBalance',
    title: '智币余额',
    align: 'right',
    width: 110,
    sorter: (a, b) => a.serviceBalance - b.serviceBalance,
    render: row => `${row.serviceBalance.toLocaleString()} 币`
  },
  {
    key: 'createdTime',
    title: '注册时间',
    align: 'center',
    width: 170,
    sorter: 'default',
    render: row => row.createdTime ? new Date(row.createdTime).toLocaleString('zh-CN') : '-'
  },
  {
    key: 'lastLoginTime',
    title: '最后登录',
    align: 'center',
    width: 170,
    render: row => row.lastLoginTime ? new Date(row.lastLoginTime).toLocaleString('zh-CN') : '-'
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 200,
    fixed: 'right',
    render: row =>
      h(NSpace, { justify: 'center', size: 'small' }, {
        default: () => [
          h(NButton, { size: 'small', type: 'primary', ghost: true, onClick: () => handleView(row) }, { default: () => '查看' }),
          h(NButton, { size: 'small', type: 'warning', ghost: true, onClick: () => openBalanceModal(row) }, { default: () => '余额' }),
          row.status === 2
            ? h(NButton, { size: 'small', type: 'success', ghost: true, onClick: () => handleUnblock(row) }, { default: () => '解封' })
            : h(
                NPopconfirm,
                { onPositiveClick: () => openBlockModal(row) },
                {
                  trigger: () => h(NButton, { size: 'small', type: 'error', ghost: true }, { default: () => '冻结' }),
                  default: () => `确认冻结用户 ${row.userName}？`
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
          <NFormItem label="用户名">
            <NInput v-model:value="searchForm.userName" placeholder="输入用户名" clearable style="width: 160px" />
          </NFormItem>
          <NFormItem label="手机号">
            <NInput v-model:value="searchForm.mobile" placeholder="输入手机号" clearable style="width: 160px" />
          </NFormItem>
          <NFormItem label="邮箱">
            <NInput v-model:value="searchForm.email" placeholder="输入邮箱" clearable style="width: 180px" />
          </NFormItem>
          <NFormItem label="等级">
            <NSelect
              v-model:value="searchForm.permissionLevel"
              placeholder="全部"
              clearable
              :options="[
                { label: '普通用户', value: 1 },
                { label: 'VIP', value: 2 },
                { label: '店长', value: 3 },
                { label: '代理', value: 4 },
                { label: '管理员', value: 5 },
                { label: '超级管理员', value: 6 }
              ]"
              style="width: 140px"
            />
          </NFormItem>
          <NFormItem label="状态">
            <NSelect
              v-model:value="searchForm.status"
              placeholder="全部"
              clearable
              :options="[
                { label: '正常', value: 1 },
                { label: '冻结', value: 2 },
                { label: '禁用', value: 3 }
              ]"
              style="width: 120px"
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
        <template #header-extra>
          <NSpace>
            <NButton type="primary">
              <template #icon><SvgIcon icon="mdi:plus" /></template>
              新增用户
            </NButton>
            <NButton>
              <template #icon><SvgIcon icon="mdi:download" /></template>
              导出
            </NButton>
          </NSpace>
        </template>
        <NDataTable
          :columns="columns"
          :data="userList"
          :loading="loading"
          size="small"
          :row-key="row => row.userGuid"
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

    <!-- 用户详情抽屉 -->
    <NDrawer v-model:show="detailVisible" :width="600" placement="right">
      <NDrawerContent title="用户详情" closable>
        <NSpin :show="detailLoading">
          <NDescriptions v-if="userDetails" label-placement="left" bordered :column="2">
            <NDescriptionsItem label="用户名">{{ userDetails.userName }}</NDescriptionsItem>
            <NDescriptionsItem label="昵称">{{ userDetails.nickName }}</NDescriptionsItem>
            <NDescriptionsItem label="真实姓名">{{ userDetails.realName || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="性别">{{ userDetails.genderName }}</NDescriptionsItem>
            <NDescriptionsItem label="手机号">{{ userDetails.mobile || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="邮箱">{{ userDetails.email || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="等级">
              <NTag :type="levelMap[userDetails.permissionLevel]?.type || 'default'" size="small" :bordered="false">
                {{ levelMap[userDetails.permissionLevel]?.label || '未知' }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="状态">
              <NTag :type="statusMap[userDetails.status]?.type || 'default'" size="small" :bordered="false">
                {{ statusMap[userDetails.status]?.label || '未知' }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="智币余额">{{ userDetails.serviceBalance.toLocaleString() }} 币</NDescriptionsItem>
            <NDescriptionsItem label="冻结余额">{{ userDetails.frozenBalance.toLocaleString() }} 币</NDescriptionsItem>
            <NDescriptionsItem label="佣金余额">{{ userDetails.commissionBalance.toLocaleString() }} 币</NDescriptionsItem>
            <NDescriptionsItem label="角色">{{ userDetails.rolesName || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="注册时间">{{ userDetails.createdTime ? new Date(userDetails.createdTime).toLocaleString('zh-CN') : '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="最后登录">{{ userDetails.lastLoginTime ? new Date(userDetails.lastLoginTime).toLocaleString('zh-CN') : '-' }}</NDescriptionsItem>
          </NDescriptions>
          <NEmpty v-else description="暂无数据" />
        </NSpin>
      </NDrawerContent>
    </NDrawer>

    <!-- 封禁弹窗 -->
    <NModal v-model:show="blockVisible" preset="card" title="封禁用户" style="width: 480px" :bordered="false">
      <NForm label-placement="top">
        <NFormItem label="封禁截止时间（留空=永久封禁）">
          <NDatePicker v-model:value="blockForm.blockUntil" type="datetime" clearable style="width: 100%" />
        </NFormItem>
        <NFormItem label="封禁原因">
          <NInput v-model:value="blockForm.reason" type="textarea" placeholder="请输入封禁原因" :rows="3" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="blockVisible = false">取消</NButton>
          <NButton type="error" :loading="blockLoading" @click="confirmBlock">确认封禁</NButton>
        </NSpace>
      </template>
    </NModal>

    <!-- 余额调整弹窗 -->
    <NModal v-model:show="balanceVisible" preset="card" title="余额调整" style="width: 480px" :bordered="false">
      <NForm label-placement="top">
        <NFormItem v-if="balanceTarget" label="当前余额">
          <NTag type="info" size="small" :bordered="false">{{ balanceTarget.serviceBalance.toLocaleString() }} 币</NTag>
        </NFormItem>
        <NFormItem label="调整金额（正数充值，负数扣减）">
          <NInputNumber v-model:value="balanceForm.amount" placeholder="如: 100 或 -50" style="width: 100%" />
        </NFormItem>
        <NFormItem label="调整原因">
          <NInput v-model:value="balanceForm.reason" type="textarea" placeholder="请输入调整原因" :rows="3" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="balanceVisible = false">取消</NButton>
          <NButton type="warning" :loading="balanceLoading" @click="confirmAdjustBalance">确认调整</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
