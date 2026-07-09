<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchArticleSearch,
  fetchCreateArticle,
  fetchUpdateArticle,
  fetchDeleteArticle,
  type ArticleDTO
} from '@/service/api/business';

defineOptions({
  name: 'ContentNews'
});

// 加载状态
const loading = ref(false);
const articleList = ref<ArticleDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  title: '',
  articleType: null as number | null,
  isActive: null as number | null
});

// 文章类型映射
const articleTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '资讯', type: 'info' },
  2: { label: '公告', type: 'warning' },
  3: { label: '帮助', type: 'success' }
};

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchArticleSearch({
      page: page.value,
      pageSize: pageSize.value,
      title: searchForm.value.title || undefined,
      articleType: searchForm.value.articleType ?? undefined,
      isActive:
        searchForm.value.isActive === null
          ? undefined
          : searchForm.value.isActive === 1
            ? true
            : false
    });
    if (!error && data) {
      articleList.value = data.items || [];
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
  searchForm.value = { title: '', articleType: null, isActive: null };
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
const modalTitle = ref('新增文章');
const editingId = ref<number | null>(null);
const editForm = ref({
  title: '',
  subTitle: '',
  content: '',
  summary: '',
  coverImage: '',
  articleType: 1,
  category: '',
  tags: '',
  author: '',
  source: '',
  isActive: true,
  isHot: false,
  isTop: false,
  sortOrder: 0
});

function resetEditForm() {
  editForm.value = {
    title: '',
    subTitle: '',
    content: '',
    summary: '',
    coverImage: '',
    articleType: 1,
    category: '',
    tags: '',
    author: '',
    source: '',
    isActive: true,
    isHot: false,
    isTop: false,
    sortOrder: 0
  };
}

function openCreateModal() {
  editingId.value = null;
  modalTitle.value = '新增文章';
  resetEditForm();
  modalVisible.value = true;
}

function openEditModal(row: ArticleDTO) {
  editingId.value = row.articleId;
  modalTitle.value = '编辑文章';
  editForm.value = {
    title: row.title || '',
    subTitle: row.subTitle || '',
    content: row.content || '',
    summary: row.summary || '',
    coverImage: row.coverImage || '',
    articleType: row.articleType,
    category: row.category || '',
    tags: row.tags || '',
    author: row.author || '',
    source: row.source || '',
    isActive: row.isActive,
    isHot: row.isHot,
    isTop: row.isTop,
    sortOrder: row.sortOrder
  };
  modalVisible.value = true;
}

async function handleSave() {
  if (!editForm.value.title) {
    window.$message?.warning('请输入文章标题');
    return;
  }
  if (!editForm.value.content) {
    window.$message?.warning('请输入文章内容');
    return;
  }
  modalLoading.value = true;
  try {
    const payload: Partial<ArticleDTO> = {
      title: editForm.value.title,
      subTitle: editForm.value.subTitle || null,
      content: editForm.value.content,
      summary: editForm.value.summary || null,
      coverImage: editForm.value.coverImage || null,
      articleType: editForm.value.articleType,
      category: editForm.value.category || null,
      tags: editForm.value.tags || null,
      author: editForm.value.author || null,
      source: editForm.value.source || null,
      isActive: editForm.value.isActive,
      isHot: editForm.value.isHot,
      isTop: editForm.value.isTop,
      sortOrder: editForm.value.sortOrder
    };
    if (editingId.value === null) {
      const { data, error } = await fetchCreateArticle(payload);
      if (!error && data) {
        window.$message?.success('文章创建成功');
        modalVisible.value = false;
        loadData();
      }
    } else {
      const { data, error } = await fetchUpdateArticle(editingId.value, payload);
      if (!error && data) {
        window.$message?.success('文章更新成功');
        modalVisible.value = false;
        loadData();
      }
    }
  } finally {
    modalLoading.value = false;
  }
}

// ===== 删除 =====
async function handleDelete(row: ArticleDTO) {
  const { error } = await fetchDeleteArticle(row.articleId);
  if (!error) {
    window.$message?.success('文章已删除');
    loadData();
  }
}

const columns: DataTableColumns<ArticleDTO> = [
  { key: 'title', title: '标题', align: 'center', minWidth: 180, ellipsis: { tooltip: true } },
  {
    key: 'articleType',
    title: '类型',
    align: 'center',
    width: 90,
    render: row => {
      const t = articleTypeMap[row.articleType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: t.type, size: 'small', bordered: false }, { default: () => t.label });
    }
  },
  { key: 'category', title: '分类', align: 'center', width: 110, ellipsis: { tooltip: true } },
  { key: 'author', title: '作者', align: 'center', width: 100, ellipsis: { tooltip: true } },
  {
    key: 'viewCount',
    title: '浏览量',
    align: 'right',
    width: 90,
    sorter: (a, b) => a.viewCount - b.viewCount,
    render: row => row.viewCount.toLocaleString()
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
    key: 'isTop',
    title: '置顶',
    align: 'center',
    width: 80,
    render: row =>
      h(
        NTag,
        { type: row.isTop ? 'warning' : 'default', size: 'small', bordered: false },
        { default: () => (row.isTop ? '是' : '否') }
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
    key: 'publishTime',
    title: '发布时间',
    align: 'center',
    width: 170,
    render: row => (row.publishTime ? new Date(row.publishTime).toLocaleString('zh-CN') : '-')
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
              default: () => `确认删除文章「${row.title}」？`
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
            <NInput v-model:value="searchForm.title" placeholder="输入文章标题" clearable style="width: 200px" />
          </NFormItem>
          <NFormItem label="类型">
            <NSelect
              v-model:value="searchForm.articleType"
              placeholder="全部"
              clearable
              :options="[
                { label: '资讯', value: 1 },
                { label: '公告', value: 2 },
                { label: '帮助', value: 3 }
              ]"
              style="width: 140px"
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
              新增文章
            </NButton>
          </NSpace>
        </template>
        <NDataTable
          :columns="columns"
          :data="articleList"
          :loading="loading"
          size="small"
          :row-key="row => row.articleId"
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

    <!-- 新增/编辑文章弹窗 -->
    <NModal v-model:show="modalVisible" preset="card" :title="modalTitle" style="width: 720px" :bordered="false">
      <NForm label-placement="left" :show-feedback="false">
        <NFormItem label="标题" required>
          <NInput v-model:value="editForm.title" placeholder="请输入文章标题" style="width: 100%" />
        </NFormItem>
        <NFormItem label="副标题">
          <NInput v-model:value="editForm.subTitle" placeholder="请输入副标题" style="width: 100%" />
        </NFormItem>
        <NFormItem label="内容" required label-placement="top">
          <NInput
            v-model:value="editForm.content"
            type="textarea"
            placeholder="请输入文章内容"
            :rows="6"
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="摘要" label-placement="top">
          <NInput
            v-model:value="editForm.summary"
            type="textarea"
            placeholder="请输入文章摘要"
            :rows="3"
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="封面图片">
          <NInput v-model:value="editForm.coverImage" placeholder="请输入封面图片URL" style="width: 100%" />
        </NFormItem>
        <NFormItem label="类型">
          <NSelect
            v-model:value="editForm.articleType"
            :options="[
              { label: '资讯', value: 1 },
              { label: '公告', value: 2 },
              { label: '帮助', value: 3 }
            ]"
            style="width: 200px"
          />
        </NFormItem>
        <NFormItem label="分类">
          <NInput v-model:value="editForm.category" placeholder="请输入分类" style="width: 200px" />
        </NFormItem>
        <NFormItem label="标签">
          <NInput v-model:value="editForm.tags" placeholder="请输入标签，逗号分隔" style="width: 100%" />
        </NFormItem>
        <NFormItem label="作者">
          <NInput v-model:value="editForm.author" placeholder="请输入作者" style="width: 200px" />
        </NFormItem>
        <NFormItem label="来源">
          <NInput v-model:value="editForm.source" placeholder="请输入来源" style="width: 200px" />
        </NFormItem>
        <NFormItem label="上架">
          <NSwitch v-model:value="editForm.isActive" />
        </NFormItem>
        <NFormItem label="热门">
          <NSwitch v-model:value="editForm.isHot" />
        </NFormItem>
        <NFormItem label="置顶">
          <NSwitch v-model:value="editForm.isTop" />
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
