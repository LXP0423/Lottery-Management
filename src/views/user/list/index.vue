<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchUserSearch, type UserDTO } from '@/service/api/business';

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

function handleView(row: UserDTO) {
  window.$message?.info(`查看用户：${row.nickName || row.userName}`);
}

function handleFreeze(row: UserDTO) {
  window.$message?.info(`冻结用户：${row.userName}（接口待对接）`);
}

function handleAdjustBalance(row: UserDTO) {
  window.$message?.info(`调整余额：${row.userName} 当前 ${row.serviceBalance} 币（接口待对接）`);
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
          h(NButton, { size: 'small', type: 'warning', ghost: true, onClick: () => handleAdjustBalance(row) }, { default: () => '余额' }),
          h(
            NPopconfirm,
            { onPositiveClick: () => handleFreeze(row) },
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
  </div>
</template>

<style scoped></style>
