<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NImage, NPopconfirm, NTag } from 'naive-ui';
import {
  fetchBannerSearch,
  fetchDeleteBanner,
  type BannerDTO
} from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import BannerOperateDrawer from './modules/banner-operate-drawer.vue';
import BannerSearch from './modules/banner-search.vue';

defineOptions({
  name: 'ContentBanner'
});

const appStore = useAppStore();

// ===================== 搜索参数 =====================

type BannerSearchParams = {
  page: number;
  pageSize: number;
  title: string | null;
  position: string | null;
  isActive: number | null;
};

const searchParams = ref<BannerSearchParams>({
  page: 1,
  pageSize: 10,
  title: null,
  position: null,
  isActive: null
});

/** 将可空字段转为 undefined，适配后端 BannerSearchParams */
function buildSearchParams(params: BannerSearchParams) {
  return {
    page: params.page,
    pageSize: params.pageSize,
    title: params.title || undefined,
    isActive: params.isActive === null ? undefined : params.isActive === 1
  };
}

// ===================== 表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchBannerSearch(buildSearchParams(searchParams.value)),
  transform: response => {
    const { data: respData, error } = response;
    if (!error && respData) {
      return { data: respData.items || [], pageNum: respData.page, pageSize: respData.pageSize, total: respData.totalCount };
    }
    return { data: [], pageNum: 1, pageSize: 10, total: 0 };
  },
  onPaginationParamsChange: params => {
    searchParams.value.page = params.page ?? 1;
    searchParams.value.pageSize = params.pageSize ?? 10;
  },
  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48
    },
    {
      key: 'index',
      title: '序号',
      align: 'center',
      width: 64,
      render: (_, index) => index + 1
    },
    {
      key: 'imageUrl',
      title: '图片',
      align: 'center',
      width: 140,
      render: (row: BannerDTO) =>
        row.imageUrl ? (
          <NImage src={row.imageUrl} width={120} height={48} objectFit="cover" previewDisabled={false} />
        ) : (
          <span style={{ color: '#999' }}>-</span>
        )
    },
    {
      key: 'title',
      title: '标题',
      align: 'center',
      minWidth: 160,
      ellipsis: { tooltip: true }
    },
    {
      key: 'position',
      title: '位置',
      align: 'center',
      width: 120,
      render: (row: BannerDTO) =>
        row.position ? (
          <NTag size="small" bordered={false}>
            {row.position}
          </NTag>
        ) : (
          <span style={{ color: '#999' }}>-</span>
        )
    },
    {
      key: 'sortOrder',
      title: '排序',
      align: 'right',
      width: 80,
      render: (row: BannerDTO) => row.sortOrder
    },
    {
      key: 'isActive',
      title: '状态',
      align: 'center',
      width: 90,
      render: (row: BannerDTO) => (
        <NTag type={row.isActive ? 'success' : 'default'} size="small" bordered={false}>
          {row.isActive ? '上架' : '下架'}
        </NTag>
      )
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 140,
      fixed: 'right',
      render: (row: BannerDTO) => (
        <div class="flex-center gap-8px">
          <NButton type="primary" ghost size="small" onClick={() => edit(row.bannerId)}>
            编辑
          </NButton>
          <NPopconfirm onPositiveClick={() => handleDelete(row)}>
            {{
              default: () => `确认删除轮播图「${row.title}」？`,
              trigger: () => (
                <NButton type="error" ghost size="small">
                  删除
                </NButton>
              )
            }}
          </NPopconfirm>
        </div>
      )
    }
  ]
});

const {
  drawerVisible,
  operateType,
  editingData,
  handleAdd,
  handleEdit,
  checkedRowKeys,
  onBatchDeleted,
  onDeleted
} = useTableOperate(data, 'bannerId', getData);

async function handleBatchDelete() {
  const ids = checkedRowKeys.value.map(k => Number(k)).filter(Boolean);
  if (ids.length === 0) return;
  for (const id of ids) {
    await fetchDeleteBanner(id);
  }
  onBatchDeleted();
}

async function handleDelete(row: BannerDTO) {
  const { error } = await fetchDeleteBanner(row.bannerId);
  if (!error) {
    onDeleted();
  }
}

function edit(id: number) {
  handleEdit(id);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <BannerSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="轮播图管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :disabled-delete="checkedRowKeys.length === 0"
          :loading="loading"
          @add="handleAdd"
          @delete="handleBatchDelete"
          @refresh="getData"
        />
      </template>
      <NDataTable
        v-model:checked-row-keys="checkedRowKeys"
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="980"
        :loading="loading"
        remote
        :row-key="row => row.bannerId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <BannerOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
