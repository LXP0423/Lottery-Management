<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchActivitySearch,
  fetchCreateActivity,
  fetchUpdateActivity,
  fetchDeleteActivity,
  type ActivityDTO
} from '@/service/api/business';

defineOptions({
  name: 'ContentActivity'
});

// 加载状态
const loading = ref(false);
const activityList = ref<ActivityDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  activityName: '',
  activityType: null as number | null,
  status: null as number | null,
  isActive: null as number | null
});

// 活动类型映射
const activityTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '充值返利', type: 'success' },
  2: { label: '签到活动', type: 'info' },
  3: { label: '邀请奖励', type: 'warning' },
  4: { label: '限时折扣', type: 'error' }
};

// 活动状态映射
const statusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '待上线', type: 'default' },
  1: { label: '进行中', type: 'success' },
  2: { label: '已结束', type: 'info' },
  3: { label: '已暂停', type: 'warning' }
};

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchActivitySearch({
      page: page.value,
      pageSize: pageSize.value,
      activityName: searchForm.value.activityName || undefined,
      activityType: searchForm.value.activityType ?? undefined,
      status: searchForm.value.status ?? undefined,
      isActive:
        searchForm.value.isActive === null
          ? undefined
          : searchForm.value.isActive === 1
            ? true
            : false
    });
    if (!error && data) {
      activityList.value = data.items || [];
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
  searchForm.value = { activityName: '', activityType: null, status: null, isActive: null };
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
const modalTitle = ref('新增活动');
const editingId = ref<number | null>(null);
const editForm = ref({
  activityCode: '',
  activityName: '',
  activityType: 1,
  activityCategory: '',
  title: '',
  description: '',
  coverImage: '',
  detailContent: '',
  startTime: null as number | null,
  endTime: null as number | null,
  status: 0,
  isActive: true,
  isHot: false,
  sortOrder: 0
});

function resetEditForm() {
  editForm.value = {
    activityCode: '',
    activityName: '',
    activityType: 1,
    activityCategory: '',
    title: '',
    description: '',
    coverImage: '',
    detailContent: '',
    startTime: null,
    endTime: null,
    status: 0,
    isActive: true,
    isHot: false,
    sortOrder: 0
  };
}

function openCreateModal() {
  editingId.value = null;
  modalTitle.value = '新增活动';
  resetEditForm();
  modalVisible.value = true;
}

function openEditModal(row: ActivityDTO) {
  editingId.value = row.activityId;
  modalTitle.value = '编辑活动';
  editForm.value = {
    activityCode: row.activityCode || '',
    activityName: row.activityName || '',
    activityType: row.activityType,
    activityCategory: row.activityCategory || '',
    title: row.title || '',
    description: row.description || '',
    coverImage: row.coverImage || '',
    detailContent: row.detailContent || '',
    startTime: row.startTime ? new Date(row.startTime).getTime() : null,
    endTime: row.endTime ? new Date(row.endTime).getTime() : null,
    status: row.status,
    isActive: row.isActive,
    isHot: row.isHot,
    sortOrder: row.sortOrder
  };
  modalVisible.value = true;
}

async function handleSave() {
  if (!editForm.value.activityName) {
    window.$message?.warning('请输入活动名称');
    return;
  }
  if (!editForm.value.title) {
    window.$message?.warning('请输入活动标题');
    return;
  }
  modalLoading.value = true;
  try {
    const payload: Partial<ActivityDTO> = {
      activityCode: editForm.value.activityCode || undefined,
      activityName: editForm.value.activityName,
      activityType: editForm.value.activityType,
      activityCategory: editForm.value.activityCategory || null,
      title: editForm.value.title,
      description: editForm.value.description || null,
      coverImage: editForm.value.coverImage || null,
      detailContent: editForm.value.detailContent || null,
      startTime: editForm.value.startTime ? new Date(editForm.value.startTime).toISOString() : null,
      endTime: editForm.value.endTime ? new Date(editForm.value.endTime).toISOString() : null,
      status: editForm.value.status,
      isActive: editForm.value.isActive,
      isHot: editForm.value.isHot,
      sortOrder: editForm.value.sortOrder
    };
    if (editingId.value === null) {
      const { data, error } = await fetchCreateActivity(payload);
      if (!error && data) {
        window.$message?.success('活动创建成功');
        modalVisible.value = false;
        loadData();
      }
    } else {
      const { data, error } = await fetchUpdateActivity(editingId.value, payload);
      if (!error && data) {
        window.$message?.success('活动更新成功');
        modalVisible.value = false;
        loadData();
      }
    }
  } finally {
    modalLoading.value = false;
  }
}

// ===== 删除 =====
async function handleDelete(row: ActivityDTO) {
  const { error } = await fetchDeleteActivity(row.activityId);
  if (!error) {
    window.$message?.success('活动已删除');
    loadData();
  }
}

const columns: DataTableColumns<ActivityDTO> = [
  { key: 'activityCode', title: '活动编码', align: 'center', width: 120, ellipsis: { tooltip: true } },
  { key: 'activityName', title: '活动名称', align: 'center', minWidth: 160, ellipsis: { tooltip: true } },
  {
    key: 'activityType',
    title: '类型',
    align: 'center',
    width: 110,
    render: row => {
      const t = activityTypeMap[row.activityType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: t.type, size: 'small', bordered: false }, { default: () => t.label });
    }
  },
  { key: 'title', title: '标题', align: 'center', minWidth: 160, ellipsis: { tooltip: true } },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => {
      const s = statusMap[row.status] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: s.type, size: 'small', bordered: false }, { default: () => s.label });
    }
  },
  {
    key: 'isActive',
    title: '启用',
    align: 'center',
    width: 80,
    render: row =>
      h(
        NTag,
        { type: row.isActive ? 'success' : 'default', size: 'small', bordered: false },
        { default: () => (row.isActive ? '是' : '否') }
      )
  },
  {
    key: 'isHot',
    title: '热门',
    align: 'center',
    width: 80,
    render: row =>
      h(
        NTag,
        { type: row.isHot ? 'error' : 'default', size: 'small', bordered: false },
        { default: () => (row.isHot ? '是' : '否') }
      )
  },
  {
    key: 'totalParticipants',
    title: '参与人数',
    align: 'right',
    width: 100,
    sorter: (a, b) => a.totalParticipants - b.totalParticipants,
    render: row => row.totalParticipants.toLocaleString()
  },
  {
    key: 'totalRewards',
    title: '奖励总额',
    align: 'right',
    width: 100,
    sorter: (a, b) => a.totalRewards - b.totalRewards,
    render: row => row.totalRewards.toLocaleString()
  },
  {
    key: 'viewCount',
    title: '浏览量',
    align: 'right',
    width: 90,
    sorter: (a, b) => a.viewCount - b.viewCount,
    render: row => row.viewCount.toLocaleString()
  },
  {
    key: 'startTime',
    title: '开始时间',
    align: 'center',
    width: 170,
    render: row => (row.startTime ? new Date(row.startTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'endTime',
    title: '结束时间',
    align: 'center',
    width: 170,
    render: row => (row.endTime ? new Date(row.endTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'createTime',
    title: '创建时间',
    align: 'center',
    width: 170,
    sorter: 'default',
    render: row => (row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 140,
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
              trigger: () => h(NButton, { size: 'small', type: 'error', ghost: true }, { default: () => '删除' }),
              default: () => `确认删除活动「${row.activityName}」？`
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
          <NFormItem label="活动名称">
            <NInput v-model:value="searchForm.activityName" placeholder="输入活动名称" clearable style="width: 200px" />
          </NFormItem>
          <NFormItem label="类型">
            <NSelect
              v-model:value="searchForm.activityType"
              placeholder="全部"
              clearable
              :options="[
                { label: '充值返利', value: 1 },
                { label: '签到活动', value: 2 },
                { label: '邀请奖励', value: 3 },
                { label: '限时折扣', value: 4 }
              ]"
              style="width: 150px"
            />
          </NFormItem>
          <NFormItem label="状态">
            <NSelect
              v-model:value="searchForm.status"
              placeholder="全部"
              clearable
              :options="[
                { label: '待上线', value: 0 },
                { label: '进行中', value: 1 },
                { label: '已结束', value: 2 },
                { label: '已暂停', value: 3 }
              ]"
              style="width: 130px"
            />
          </NFormItem>
          <NFormItem label="启用">
            <NSelect
              v-model:value="searchForm.isActive"
              placeholder="全部"
              clearable
              :options="[
                { label: '启用', value: 1 },
                { label: '停用', value: 0 }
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
            <NButton type="primary" @click="openCreateModal">
              <template #icon><SvgIcon icon="mdi:plus" /></template>
              新增活动
            </NButton>
          </NSpace>
        </template>
        <NDataTable
          :columns="columns"
          :data="activityList"
          :loading="loading"
          size="small"
          :row-key="row => row.activityId"
          :scroll-x="1800"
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

    <!-- 新增/编辑活动弹窗 -->
    <NModal v-model:show="modalVisible" preset="card" :title="modalTitle" style="width: 720px" :bordered="false">
      <NForm label-placement="left" :show-feedback="false">
        <NFormItem label="活动编码">
          <NInput v-model:value="editForm.activityCode" placeholder="请输入活动编码" style="width: 100%" />
        </NFormItem>
        <NFormItem label="活动名称" required>
          <NInput v-model:value="editForm.activityName" placeholder="请输入活动名称" style="width: 100%" />
        </NFormItem>
        <NFormItem label="类型">
          <NSelect
            v-model:value="editForm.activityType"
            :options="[
              { label: '充值返利', value: 1 },
              { label: '签到活动', value: 2 },
              { label: '邀请奖励', value: 3 },
              { label: '限时折扣', value: 4 }
            ]"
            style="width: 200px"
          />
        </NFormItem>
        <NFormItem label="分类">
          <NInput v-model:value="editForm.activityCategory" placeholder="请输入活动分类" style="width: 200px" />
        </NFormItem>
        <NFormItem label="标题" required>
          <NInput v-model:value="editForm.title" placeholder="请输入活动标题" style="width: 100%" />
        </NFormItem>
        <NFormItem label="描述" label-placement="top">
          <NInput
            v-model:value="editForm.description"
            type="textarea"
            placeholder="请输入活动描述"
            :rows="3"
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="封面图片">
          <NInput v-model:value="editForm.coverImage" placeholder="请输入封面图片URL" style="width: 100%" />
        </NFormItem>
        <NFormItem label="详情内容" label-placement="top">
          <NInput
            v-model:value="editForm.detailContent"
            type="textarea"
            placeholder="请输入活动详情内容"
            :rows="6"
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="开始时间">
          <NDatePicker v-model:value="editForm.startTime" type="datetime" clearable style="width: 100%" />
        </NFormItem>
        <NFormItem label="结束时间">
          <NDatePicker v-model:value="editForm.endTime" type="datetime" clearable style="width: 100%" />
        </NFormItem>
        <NFormItem label="状态">
          <NSelect
            v-model:value="editForm.status"
            :options="[
              { label: '待上线', value: 0 },
              { label: '进行中', value: 1 },
              { label: '已结束', value: 2 },
              { label: '已暂停', value: 3 }
            ]"
            style="width: 200px"
          />
        </NFormItem>
        <NFormItem label="启用">
          <NSwitch v-model:value="editForm.isActive" />
        </NFormItem>
        <NFormItem label="热门">
          <NSwitch v-model:value="editForm.isHot" />
        </NFormItem>
        <NFormItem label="排序">
          <NInputNumber v-model:value="editForm.sortOrder" :min="0" style="width: 200px" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="modalVisible = false">取消</NButton>
          <NButton type="primary" :loading="modalLoading" @click="handleSave">确认</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
