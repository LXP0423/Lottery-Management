<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchUserSearch, type UserDTO } from '@/service/api/business';

defineOptions({
  name: 'AuthAdmin'
});

// 加载状态
const loading = ref(false);
const adminList = ref<UserDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  userName: ''
});

// 权限等级映射：5=管理员, 6=超级管理员
const permissionLevelMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  5: { label: '管理员', type: 'error' },
  6: { label: '超级管理员', type: 'error' }
};

// 用户状态映射：1=正常, 2=冻结, 3=禁用
const statusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '正常', type: 'success' },
  2: { label: '冻结', type: 'warning' },
  3: { label: '禁用', type: 'error' }
};

// 加载管理员数据（仅展示 permissionLevel >= 5 的用户）
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchUserSearch({
      page: page.value,
      pageSize: pageSize.value,
      userName: searchForm.value.userName || undefined
    });
    if (!error && data) {
      // 客户端过滤，仅保留管理员（permissionLevel >= 5）
      const filtered = (data.items || []).filter(item => item.permissionLevel >= 5);
      adminList.value = filtered;
      totalCount.value = filtered.length;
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

const columns: DataTableColumns<UserDTO> = [
  { key: 'userName', title: '用户名', align: 'center', minWidth: 120 },
  { key: 'nickName', title: '昵称', align: 'center', minWidth: 100 },
  { key: 'mobile', title: '手机号', align: 'center', minWidth: 120 },
  { key: 'email', title: '邮箱', align: 'center', minWidth: 180, ellipsis: { tooltip: true } },
  {
    key: 'permissionLevel',
    title: '权限等级',
    align: 'center',
    width: 110,
    render: row => {
      const item = permissionLevelMap[row.permissionLevel];
      return h(
        NTag,
        { type: item?.type || 'default', size: 'small', bordered: false },
        { default: () => item?.label || `等级${row.permissionLevel}` }
      );
    }
  },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => {
      const item = statusMap[row.status];
      return h(
        NTag,
        { type: item?.type || 'default', size: 'small', bordered: false },
        { default: () => item?.label || '未知' }
      );
    }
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
    title: '最后登录',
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
            <NInput
              v-model:value="searchForm.userName"
              placeholder="输入用户名"
              clearable
              style="width: 180px"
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

      <!-- 管理员列表表格 -->
      <NCard :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="adminList"
          :loading="loading"
          size="small"
          :row-key="row => row.userGuid"
          :scroll-x="1200"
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
