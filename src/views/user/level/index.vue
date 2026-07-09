<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchUserLevelSearch,
  fetchCreateUserLevel,
  fetchUpdateUserLevel,
  fetchDeleteUserLevel,
  type UserLevelDTO,
  type UserLevelFormData
} from '@/service/api/business';

defineOptions({
  name: 'UserLevel'
});

// 加载状态
const loading = ref(false);
const levelList = ref<UserLevelDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  levelName: '',
  levelType: null as number | null,
  isActive: null as number | null
});

// 等级类型映射
const levelTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '投注等级', type: 'info' },
  2: { label: '中奖等级', type: 'success' },
  3: { label: '发帖等级', type: 'warning' },
  4: { label: '综合等级', type: 'error' }
};

// 等级类型选项
const levelTypeOptions = [
  { label: '投注等级', value: 1 },
  { label: '中奖等级', value: 2 },
  { label: '发帖等级', value: 3 },
  { label: '综合等级', value: 4 }
];

// 状态选项
const isActiveOptions = [
  { label: '激活', value: 1 },
  { label: '停用', value: 0 }
];

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchUserLevelSearch({
      page: page.value,
      pageSize: pageSize.value,
      levelName: searchForm.value.levelName || undefined,
      levelType: searchForm.value.levelType ?? undefined,
      isActive: searchForm.value.isActive === null ? undefined : searchForm.value.isActive === 1
    });
    if (!error && data) {
      levelList.value = data.items || [];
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
  searchForm.value = { levelName: '', levelType: null, isActive: null };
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

// ===== 新增/编辑弹窗 =====
const modalVisible = ref(false);
const modalLoading = ref(false);
const modalMode = ref<'create' | 'edit'>('create');
const editTarget = ref<UserLevelDTO | null>(null);

// 表单默认值
function defaultForm(): UserLevelFormData {
  return {
    levelCode: '',
    levelName: '',
    levelType: 1,
    levelNumber: 0,
    minPoints: 0,
    maxPoints: null,
    benefits: '',
    isActive: true,
    sortOrder: 0
  };
}

const formModel = ref<UserLevelFormData>(defaultForm());

function openCreateModal() {
  modalMode.value = 'create';
  editTarget.value = null;
  formModel.value = defaultForm();
  modalVisible.value = true;
}

function openEditModal(row: UserLevelDTO) {
  modalMode.value = 'edit';
  editTarget.value = row;
  formModel.value = {
    levelCode: row.levelCode,
    levelName: row.levelName,
    levelType: row.levelType,
    levelNumber: row.levelNumber,
    minPoints: row.minPoints,
    maxPoints: row.maxPoints,
    benefits: row.benefits,
    isActive: row.isActive,
    sortOrder: row.sortOrder
  };
  modalVisible.value = true;
}

// 提交表单
async function handleSubmit() {
  if (!formModel.value.levelCode) {
    window.$message?.warning('请输入等级编码');
    return;
  }
  if (!formModel.value.levelName) {
    window.$message?.warning('请输入等级名称');
    return;
  }
  modalLoading.value = true;
  try {
    if (modalMode.value === 'create') {
      const { data, error } = await fetchCreateUserLevel(formModel.value);
      if (!error && data) {
        window.$message?.success('等级创建成功');
        modalVisible.value = false;
        loadData();
      }
    } else if (modalMode.value === 'edit' && editTarget.value) {
      const { data, error } = await fetchUpdateUserLevel(editTarget.value.levelId, formModel.value);
      if (!error && data) {
        window.$message?.success('等级更新成功');
        modalVisible.value = false;
        loadData();
      }
    }
  } finally {
    modalLoading.value = false;
  }
}

// 删除等级
async function handleDelete(row: UserLevelDTO) {
  const { data, error } = await fetchDeleteUserLevel(row.levelId);
  if (!error && data) {
    window.$message?.success('等级删除成功');
    loadData();
  }
}

const columns: DataTableColumns<UserLevelDTO> = [
  { key: 'levelCode', title: '等级编码', align: 'center', width: 120 },
  { key: 'levelName', title: '等级名称', align: 'center', minWidth: 120 },
  {
    key: 'levelType',
    title: '等级类型',
    align: 'center',
    width: 110,
    render: row => {
      const level = levelTypeMap[row.levelType] || { label: row.levelTypeName || '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: level.type, size: 'small', bordered: false }, { default: () => level.label });
    }
  },
  { key: 'levelNumber', title: '等级序号', align: 'center', width: 100, sorter: (a, b) => a.levelNumber - b.levelNumber },
  {
    key: 'minPoints',
    title: '最小积分',
    align: 'right',
    width: 110,
    sorter: (a, b) => a.minPoints - b.minPoints,
    render: row => row.minPoints.toLocaleString()
  },
  {
    key: 'maxPoints',
    title: '最大积分',
    align: 'right',
    width: 110,
    sorter: (a, b) => (a.maxPoints ?? 0) - (b.maxPoints ?? 0),
    render: row => (row.maxPoints === null ? '不限' : row.maxPoints.toLocaleString())
  },
  { key: 'benefits', title: '权益说明', align: 'left', minWidth: 200, ellipsis: { tooltip: true }, render: row => row.benefits || '-' },
  {
    key: 'isActive',
    title: '状态',
    align: 'center',
    width: 90,
    render: row =>
      h(
        NTag,
        { type: row.isActive ? 'success' : 'default', size: 'small', bordered: false },
        { default: () => (row.isActive ? '激活' : '停用') }
      )
  },
  { key: 'sortOrder', title: '排序', align: 'center', width: 80, sorter: (a, b) => a.sortOrder - b.sortOrder },
  {
    key: 'createdTime',
    title: '创建时间',
    align: 'center',
    width: 170,
    sorter: 'default',
    render: row => (row.createdTime ? new Date(row.createdTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 160,
    fixed: 'right',
    render: row =>
      h(NSpace, { justify: 'center', size: 'small' }, {
        default: () => [
          h(
            NButton,
            { size: 'small', type: 'primary', ghost: true, onClick: () => openEditModal(row) },
            { default: () => '编辑' }
          ),
          h(
            NPopconfirm,
            { onPositiveClick: () => handleDelete(row) },
            {
              trigger: () =>
                h(NButton, { size: 'small', type: 'error', ghost: true }, { default: () => '删除' }),
              default: () => `确认删除等级 ${row.levelName}？`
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
          <NFormItem label="等级名称">
            <NInput v-model:value="searchForm.levelName" placeholder="输入等级名称" clearable style="width: 180px" />
          </NFormItem>
          <NFormItem label="等级类型">
            <NSelect
              v-model:value="searchForm.levelType"
              placeholder="全部"
              clearable
              :options="levelTypeOptions"
              style="width: 140px"
            />
          </NFormItem>
          <NFormItem label="状态">
            <NSelect
              v-model:value="searchForm.isActive"
              placeholder="全部"
              clearable
              :options="isActiveOptions"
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
          <NButton type="primary" @click="openCreateModal">
            <template #icon><SvgIcon icon="mdi:plus" /></template>
            新增等级
          </NButton>
        </template>
        <NDataTable
          :columns="columns"
          :data="levelList"
          :loading="loading"
          size="small"
          :row-key="row => row.levelId"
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

    <!-- 新增/编辑弹窗 -->
    <NModal
      v-model:show="modalVisible"
      preset="card"
      :title="modalMode === 'create' ? '新增等级' : '编辑等级'"
      style="width: 560px"
      :bordered="false"
    >
      <NForm label-placement="left" label-width="90" :show-feedback="false">
        <NFormItem label="等级编码">
          <NInput v-model:value="formModel.levelCode" placeholder="请输入等级编码" :disabled="modalMode === 'edit'" style="width: 100%" />
        </NFormItem>
        <NFormItem label="等级名称">
          <NInput v-model:value="formModel.levelName" placeholder="请输入等级名称" style="width: 100%" />
        </NFormItem>
        <NFormItem label="等级类型">
          <NSelect
            v-model:value="formModel.levelType"
            placeholder="请选择等级类型"
            :options="levelTypeOptions"
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="等级序号">
          <NInputNumber v-model:value="formModel.levelNumber" placeholder="请输入等级序号" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="最小积分">
          <NInputNumber v-model:value="formModel.minPoints" placeholder="请输入最小积分" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="最大积分">
          <NInputNumber v-model:value="formModel.maxPoints" placeholder="留空表示不限" :min="0" :clearable="true" style="width: 100%" />
        </NFormItem>
        <NFormItem label="权益说明">
          <NInput
            v-model:value="formModel.benefits"
            type="textarea"
            placeholder="请输入权益说明"
            :rows="3"
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="是否激活">
          <NSwitch v-model:value="formModel.isActive" />
        </NFormItem>
        <NFormItem label="排序">
          <NInputNumber v-model:value="formModel.sortOrder" placeholder="请输入排序值" :min="0" style="width: 100%" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="modalVisible = false">取消</NButton>
          <NButton type="primary" :loading="modalLoading" @click="handleSubmit">
            {{ modalMode === 'create' ? '确认新增' : '确认修改' }}
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
