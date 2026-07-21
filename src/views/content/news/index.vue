<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NPopconfirm, NTag } from 'naive-ui';
import {
  fetchArticleSearch,
  fetchDeleteArticle,
  type ArticleDTO
} from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import NewsOperateDrawer from './modules/news-operate-drawer.vue';
import NewsSearch from './modules/news-search.vue';

defineOptions({
  name: 'ContentNews'
});

const appStore = useAppStore();

// ===================== 常量映射 =====================

// 文章类型映射
const articleTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '资讯', type: 'info' },
  2: { label: '公告', type: 'warning' },
  3: { label: '帮助', type: 'success' }
};

// ===================== 工具函数 =====================

/** 格式化时间 */
function formatTime(time: string | null): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

// ===================== 搜索参数 =====================

type NewsSearchParams = {
  page: number;
  pageSize: number;
  title: string | null;
  category: string | null;
  isActive: number | null;
  startDate: string | null;
  endDate: string | null;
};

const searchParams = ref<NewsSearchParams>({
  page: 1,
  pageSize: 10,
  title: null,
  category: null,
  isActive: null,
  startDate: null,
  endDate: null
});

/** 将可空字段转为 undefined，适配后端 ArticleSearchParams */
function buildSearchParams(params: NewsSearchParams) {
  return {
    page: params.page,
    pageSize: params.pageSize,
    title: params.title || undefined,
    category: params.category || undefined,
    isActive: params.isActive === null ? undefined : params.isActive === 1
  };
}

// ===================== 表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchArticleSearch(buildSearchParams(searchParams.value)),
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
      key: 'title',
      title: '标题',
      align: 'center',
      minWidth: 180,
      ellipsis: { tooltip: true }
    },
    {
      key: 'articleType',
      title: '分类',
      align: 'center',
      width: 100,
      render: (row: ArticleDTO) => {
        const t = articleTypeMap[row.articleType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'isActive',
      title: '状态',
      align: 'center',
      width: 90,
      render: (row: ArticleDTO) => (
        <NTag type={row.isActive ? 'success' : 'default'} size="small" bordered={false}>
          {row.isActive ? '上架' : '下架'}
        </NTag>
      )
    },
    {
      key: 'author',
      title: '作者',
      align: 'center',
      width: 110,
      ellipsis: { tooltip: true },
      render: (row: ArticleDTO) => row.author || '-'
    },
    {
      key: 'sortOrder',
      title: '排序',
      align: 'right',
      width: 80,
      render: (row: ArticleDTO) => row.sortOrder
    },
    {
      key: 'publishTime',
      title: '发布时间',
      align: 'center',
      width: 170,
      render: (row: ArticleDTO) => formatTime(row.publishTime)
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 140,
      fixed: 'right',
      render: (row: ArticleDTO) => (
        <div class="flex-center gap-8px">
          <NButton type="primary" ghost size="small" onClick={() => edit(row.articleId)}>
            编辑
          </NButton>
          <NPopconfirm onPositiveClick={() => handleDelete(row)}>
            {{
              default: () => `确认删除文章「${row.title}」？`,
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
} = useTableOperate(data, 'articleId', getData);

async function handleBatchDelete() {
  const ids = checkedRowKeys.value.map(k => Number(k)).filter(Boolean);
  if (ids.length === 0) return;
  for (const id of ids) {
    await fetchDeleteArticle(id);
  }
  onBatchDeleted();
}

async function handleDelete(row: ArticleDTO) {
  const { error } = await fetchDeleteArticle(row.articleId);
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
    <NewsSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="资讯管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
        :scroll-x="1100"
        :loading="loading"
        remote
        :row-key="row => row.articleId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <NewsOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
