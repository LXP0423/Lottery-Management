<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchUserSearch, type UserDTO } from '@/service/api/business';

defineOptions({
  name: 'MemberUser'
});

// 加载状态
const loading = ref(false);
const userList = ref<UserDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  userName: ''
});

// 权限等级映射（数字越大等级越高）
const permissionLevelMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '普通用户', type: 'default' },
  1: { label: '普通会员', type: 'info' },
  2: { label: '高级会员', type: 'primary' },
  3: { label: 'VIP会员', type: 'warning' },
  9: { label: '管理员', type: 'error' }
};

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchUserSearch({
      page: page.value,
      pageSize: pageSize.value,
      userName: searchForm.value.userName || undefined
    });
    if (!error && data) {
      userList.value = data.items || [];
      totalCount.value = data.totalCount || 0;
    } else {
      userList.value = [];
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
  searchForm.value = { userName: '' };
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
const columns: DataTableColumns<UserDTO> = [
  { key: 'userName', title: '用户名', align: 'center', minWidth: 120 },
  { key: 'nickName', title: '昵称', align: 'center', minWidth: 110 },
  {
    key: 'mobile',
    title: '手机号',
    align: 'center',
    width: 130,
    render: row => row.mobile || '-'
  },
  {
    key: 'permissionLevel',
    title: '权限等级',
    align: 'center',
    width: 120,
    render: row => {
      const item = permissionLevelMap[row.permissionLevel] || { label: `等级${row.permissionLevel}`, type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: item.type, size: 'small', bordered: false }, { default: () => item.label });
    }
  },
  {
    key: 'serviceBalance',
    title: '服务余额',
    align: 'right',
    width: 120,
    sorter: (a, b) => a.serviceBalance - b.serviceBalance,
    render: row => `${row.serviceBalance.toLocaleString()} 币`
  },
  {
    key: 'createdTime',
    title: '注册时间',
    align: 'center',
    width: 170,
    render: row => (row.createdTime ? new Date(row.createdTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'lastLoginTime',
    title: '最后登录时间',
    align: 'center',
    width: 170,
    render: row => (row.lastLoginTime ? new Date(row.lastLoginTime).toLocaleString('zh-CN') : '-')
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
      <NCard title="会员用户" :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="userList"
          :loading="loading"
          size="small"
          :row-key="row => row.userId"
          :scroll-x="1000"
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
