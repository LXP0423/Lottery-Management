<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NImage, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchBannerSearch,
  fetchCreateBanner,
  fetchUpdateBanner,
  fetchDeleteBanner,
  type BannerDTO
} from '@/service/api/business';

defineOptions({
  name: 'ContentBanner'
});

// 加载状态
const loading = ref(false);
const bannerList = ref<BannerDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  title: '',
  bannerType: null as number | null,
  isActive: null as number | null
});

// 轮播图类型映射
const bannerTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '首页轮播', type: 'info' },
  2: { label: '内页广告', type: 'warning' },
  3: { label: '启动页', type: 'error' }
};

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchBannerSearch({
      page: page.value,
      pageSize: pageSize.value,
      title: searchForm.value.title || undefined,
      bannerType: searchForm.value.bannerType ?? undefined,
      isActive:
        searchForm.value.isActive === null
          ? undefined
          : searchForm.value.isActive === 1
            ? true
            : false
    });
    if (!error && data) {
      bannerList.value = data.items || [];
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
  searchForm.value = { title: '', bannerType: null, isActive: null };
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
const modalTitle = ref('新增轮播图');
const editingId = ref<number | null>(null);
const editForm = ref({
  title: '',
  imageUrl: '',
  linkUrl: '',
  bannerType: 1,
  position: '',
  sortOrder: 0,
  width: null as number | null,
  height: null as number | null,
  startTime: null as number | null,
  endTime: null as number | null,
  isActive: true,
  description: ''
});

function resetEditForm() {
  editForm.value = {
    title: '',
    imageUrl: '',
    linkUrl: '',
    bannerType: 1,
    position: '',
    sortOrder: 0,
    width: null,
    height: null,
    startTime: null,
    endTime: null,
    isActive: true,
    description: ''
  };
}

function openCreateModal() {
  editingId.value = null;
  modalTitle.value = '新增轮播图';
  resetEditForm();
  modalVisible.value = true;
}

function openEditModal(row: BannerDTO) {
  editingId.value = row.bannerId;
  modalTitle.value = '编辑轮播图';
  editForm.value = {
    title: row.title || '',
    imageUrl: row.imageUrl || '',
    linkUrl: row.linkUrl || '',
    bannerType: row.bannerType,
    position: row.position || '',
    sortOrder: row.sortOrder,
    width: row.width,
    height: row.height,
    startTime: row.startTime ? new Date(row.startTime).getTime() : null,
    endTime: row.endTime ? new Date(row.endTime).getTime() : null,
    isActive: row.isActive,
    description: row.description || ''
  };
  modalVisible.value = true;
}

async function handleSave() {
  if (!editForm.value.title) {
    window.$message?.warning('请输入轮播图标题');
    return;
  }
  if (!editForm.value.imageUrl) {
    window.$message?.warning('请输入图片地址');
    return;
  }
  modalLoading.value = true;
  try {
    const payload: Partial<BannerDTO> = {
      title: editForm.value.title,
      imageUrl: editForm.value.imageUrl,
      linkUrl: editForm.value.linkUrl || null,
      bannerType: editForm.value.bannerType,
      position: editForm.value.position || null,
      sortOrder: editForm.value.sortOrder,
      width: editForm.value.width,
      height: editForm.value.height,
      startTime: editForm.value.startTime ? new Date(editForm.value.startTime).toISOString() : null,
      endTime: editForm.value.endTime ? new Date(editForm.value.endTime).toISOString() : null,
      isActive: editForm.value.isActive,
      description: editForm.value.description || null
    };
    if (editingId.value === null) {
      const { data, error } = await fetchCreateBanner(payload);
      if (!error && data) {
        window.$message?.success('轮播图创建成功');
        modalVisible.value = false;
        loadData();
      }
    } else {
      const { data, error } = await fetchUpdateBanner(editingId.value, payload);
      if (!error && data) {
        window.$message?.success('轮播图更新成功');
        modalVisible.value = false;
        loadData();
      }
    }
  } finally {
    modalLoading.value = false;
  }
}

// ===== 删除 =====
async function handleDelete(row: BannerDTO) {
  const { error } = await fetchDeleteBanner(row.bannerId);
  if (!error) {
    window.$message?.success('轮播图已删除');
    loadData();
  }
}

const columns: DataTableColumns<BannerDTO> = [
  { key: 'title', title: '标题', align: 'center', minWidth: 160, ellipsis: { tooltip: true } },
  {
    key: 'imageUrl',
    title: '图片',
    align: 'center',
    width: 140,
    render: row =>
      row.imageUrl
        ? h(NImage, {
            src: row.imageUrl,
            width: 120,
            height: 48,
            objectFit: 'cover',
            previewDisabled: false
          })
        : '-'
  },
  {
    key: 'bannerType',
    title: '类型',
    align: 'center',
    width: 110,
    render: row => {
      const t = bannerTypeMap[row.bannerType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: t.type, size: 'small', bordered: false }, { default: () => t.label });
    }
  },
  { key: 'position', title: '位置', align: 'center', width: 110, ellipsis: { tooltip: true } },
  {
    key: 'sortOrder',
    title: '排序',
    align: 'right',
    width: 80,
    sorter: (a, b) => a.sortOrder - b.sortOrder,
    render: row => row.sortOrder
  },
  {
    key: 'isActive',
    title: '状态',
    align: 'center',
    width: 80,
    render: row =>
      h(
        NTag,
        { type: row.isActive ? 'success' : 'default', size: 'small', bordered: false },
        { default: () => (row.isActive ? '上架' : '下架') }
      )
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
              default: () => `确认删除轮播图「${row.title}」？`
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
          <NFormItem label="标题">
            <NInput v-model:value="searchForm.title" placeholder="输入轮播图标题" clearable style="width: 200px" />
          </NFormItem>
          <NFormItem label="类型">
            <NSelect
              v-model:value="searchForm.bannerType"
              placeholder="全部"
              clearable
              :options="[
                { label: '首页轮播', value: 1 },
                { label: '内页广告', value: 2 },
                { label: '启动页', value: 3 }
              ]"
              style="width: 150px"
            />
          </NFormItem>
          <NFormItem label="状态">
            <NSelect
              v-model:value="searchForm.isActive"
              placeholder="全部"
              clearable
              :options="[
                { label: '上架', value: 1 },
                { label: '下架', value: 0 }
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
              新增轮播图
            </NButton>
          </NSpace>
        </template>
        <NDataTable
          :columns="columns"
          :data="bannerList"
          :loading="loading"
          size="small"
          :row-key="row => row.bannerId"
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

    <!-- 新增/编辑轮播图弹窗 -->
    <NModal v-model:show="modalVisible" preset="card" :title="modalTitle" style="width: 600px" :bordered="false">
      <NForm label-placement="left" :show-feedback="false">
        <NFormItem label="标题" required>
          <NInput v-model:value="editForm.title" placeholder="请输入轮播图标题" style="width: 100%" />
        </NFormItem>
        <NFormItem label="图片地址" required>
          <NInput v-model:value="editForm.imageUrl" placeholder="请输入图片URL" style="width: 100%" />
        </NFormItem>
        <NFormItem label="链接地址">
          <NInput v-model:value="editForm.linkUrl" placeholder="请输入跳转链接" style="width: 100%" />
        </NFormItem>
        <NFormItem label="类型">
          <NSelect
            v-model:value="editForm.bannerType"
            :options="[
              { label: '首页轮播', value: 1 },
              { label: '内页广告', value: 2 },
              { label: '启动页', value: 3 }
            ]"
            style="width: 200px"
          />
        </NFormItem>
        <NFormItem label="位置">
          <NInput v-model:value="editForm.position" placeholder="请输入位置标识" style="width: 200px" />
        </NFormItem>
        <NFormItem label="排序">
          <NInputNumber v-model:value="editForm.sortOrder" :min="0" style="width: 200px" />
        </NFormItem>
        <NFormItem label="宽度">
          <NInputNumber v-model:value="editForm.width" :min="0" placeholder="如 750" style="width: 200px" />
        </NFormItem>
        <NFormItem label="高度">
          <NInputNumber v-model:value="editForm.height" :min="0" placeholder="如 300" style="width: 200px" />
        </NFormItem>
        <NFormItem label="开始时间">
          <NDatePicker v-model:value="editForm.startTime" type="datetime" clearable style="width: 100%" />
        </NFormItem>
        <NFormItem label="结束时间">
          <NDatePicker v-model:value="editForm.endTime" type="datetime" clearable style="width: 100%" />
        </NFormItem>
        <NFormItem label="上架">
          <NSwitch v-model:value="editForm.isActive" />
        </NFormItem>
        <NFormItem label="描述" label-placement="top">
          <NInput
            v-model:value="editForm.description"
            type="textarea"
            placeholder="请输入描述"
            :rows="3"
            style="width: 100%"
          />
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
