<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchMessageTemplateSearch,
  fetchCreateMessageTemplate,
  fetchUpdateMessageTemplate,
  fetchDeleteMessageTemplate,
  type MessageTemplateDTO
} from '@/service/api/business';

defineOptions({
  name: 'MessageTemplate'
});

// 加载状态
const loading = ref(false);
const templateList = ref<MessageTemplateDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  templateName: '',
  category: null as string | null,
  isActive: null as number | null
});

// 模板类型映射
const templateTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '系统', type: 'info' },
  2: { label: '业务', type: 'success' },
  3: { label: '通知', type: 'warning' }
};

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchMessageTemplateSearch({
      page: page.value,
      pageSize: pageSize.value,
      templateName: searchForm.value.templateName || undefined,
      category: searchForm.value.category ?? undefined,
      isActive: searchForm.value.isActive === null ? undefined : searchForm.value.isActive === 1
    });
    if (!error && data) {
      templateList.value = data.items || [];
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
  searchForm.value = { templateName: '', category: null, isActive: null };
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
const editVisible = ref(false);
const editLoading = ref(false);
const isEdit = ref(false);
const editForm = ref({
  templateGuid: '',
  templateCode: '',
  templateName: '',
  templateType: null as number | null,
  category: '',
  title: '',
  content: '',
  isActive: true
});

function openCreateModal() {
  isEdit.value = false;
  editForm.value = {
    templateGuid: '',
    templateCode: '',
    templateName: '',
    templateType: null,
    category: '',
    title: '',
    content: '',
    isActive: true
  };
  editVisible.value = true;
}

function openEditModal(row: MessageTemplateDTO) {
  isEdit.value = true;
  editForm.value = {
    templateGuid: row.templateGuid,
    templateCode: row.templateCode,
    templateName: row.templateName,
    templateType: row.templateType,
    category: row.category,
    title: row.title,
    content: row.content,
    isActive: row.isActive
  };
  editVisible.value = true;
}

async function confirmSave() {
  if (!editForm.value.templateCode) {
    window.$message?.warning('请输入模板编码');
    return;
  }
  if (!editForm.value.templateName) {
    window.$message?.warning('请输入模板名称');
    return;
  }
  if (editForm.value.templateType == null) {
    window.$message?.warning('请选择模板类型');
    return;
  }
  editLoading.value = true;
  try {
    const payload = {
      templateCode: editForm.value.templateCode,
      templateName: editForm.value.templateName,
      templateType: editForm.value.templateType,
      category: editForm.value.category,
      title: editForm.value.title,
      content: editForm.value.content,
      isActive: editForm.value.isActive
    };
    const { data, error } = isEdit.value
      ? await fetchUpdateMessageTemplate(editForm.value.templateGuid, payload)
      : await fetchCreateMessageTemplate(payload);
    if (!error && data) {
      window.$message?.success(isEdit.value ? '模板更新成功' : '模板创建成功');
      editVisible.value = false;
      loadData();
    }
  } finally {
    editLoading.value = false;
  }
}

// ===== 删除 =====
async function handleDelete(row: MessageTemplateDTO) {
  const { data, error } = await fetchDeleteMessageTemplate(row.templateGuid);
  if (!error && data) {
    window.$message?.success('模板已删除');
    loadData();
  }
}

const columns: DataTableColumns<MessageTemplateDTO> = [
  { key: 'templateCode', title: '模板编码', align: 'center', width: 140 },
  { key: 'templateName', title: '模板名称', align: 'center', minWidth: 150 },
  {
    key: 'templateType',
    title: '模板类型',
    align: 'center',
    width: 100,
    render: row => {
      const t = templateTypeMap[row.templateType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: t.type, size: 'small', bordered: false }, { default: () => t.label });
    }
  },
  { key: 'category', title: '分类', align: 'center', width: 120 },
  { key: 'title', title: '标题', align: 'center', minWidth: 180, ellipsis: { tooltip: true } },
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
  {
    key: 'createTime',
    title: '创建时间',
    align: 'center',
    width: 170,
    render: row => (row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 150,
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
              default: () => `确认删除模板 ${row.templateName}？`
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
          <NFormItem label="模板名称">
            <NInput v-model:value="searchForm.templateName" placeholder="输入模板名称" clearable style="width: 200px" />
          </NFormItem>
          <NFormItem label="分类">
            <NInput v-model:value="searchForm.category" placeholder="输入分类" clearable style="width: 160px" />
          </NFormItem>
          <NFormItem label="状态">
            <NSelect
              v-model:value="searchForm.isActive"
              placeholder="全部"
              clearable
              :options="[
                { label: '激活', value: 1 },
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
          <NButton type="primary" @click="openCreateModal">
            <template #icon><SvgIcon icon="mdi:plus" /></template>
            新增模板
          </NButton>
        </template>
        <NDataTable
          :columns="columns"
          :data="templateList"
          :loading="loading"
          size="small"
          :row-key="row => row.templateGuid"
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

    <!-- 新增/编辑弹窗 -->
    <NModal v-model:show="editVisible" preset="card" :title="isEdit ? '编辑模板' : '新增模板'" style="width: 640px" :bordered="false">
      <NForm label-placement="top">
        <NFormItem label="模板编码">
          <NInput v-model:value="editForm.templateCode" placeholder="请输入模板编码" :disabled="isEdit" />
        </NFormItem>
        <NFormItem label="模板名称">
          <NInput v-model:value="editForm.templateName" placeholder="请输入模板名称" />
        </NFormItem>
        <NFormItem label="模板类型">
          <NSelect
            v-model:value="editForm.templateType"
            placeholder="请选择模板类型"
            :options="[
              { label: '系统', value: 1 },
              { label: '业务', value: 2 },
              { label: '通知', value: 3 }
            ]"
          />
        </NFormItem>
        <NFormItem label="分类">
          <NInput v-model:value="editForm.category" placeholder="请输入分类" />
        </NFormItem>
        <NFormItem label="标题">
          <NInput v-model:value="editForm.title" placeholder="请输入模板标题" />
        </NFormItem>
        <NFormItem label="内容">
          <NInput v-model:value="editForm.content" type="textarea" placeholder="请输入模板内容" :rows="5" />
        </NFormItem>
        <NFormItem label="是否激活">
          <NSwitch v-model:value="editForm.isActive" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="editVisible = false">取消</NButton>
          <NButton type="primary" :loading="editLoading" @click="confirmSave">
            <template #icon><SvgIcon icon="mdi:content-save" /></template>
            保存
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
