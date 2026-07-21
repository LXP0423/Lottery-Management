<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NPopconfirm, NTag } from 'naive-ui';
import {
  fetchMessageTemplateSearch,
  fetchDeleteMessageTemplate,
  type MessageTemplateDTO
} from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import TemplateOperateDrawer from './modules/template-operate-drawer.vue';
import TemplateSearch from './modules/template-search.vue';

defineOptions({
  name: 'MessageTemplate'
});

const appStore = useAppStore();

// ===================== 常量映射 =====================

// 消息类型映射
const templateTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '系统', type: 'info' },
  2: { label: '业务', type: 'success' },
  3: { label: '通知', type: 'warning' }
};

// ===================== 工具函数 =====================

function formatTime(time: string | null | undefined): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

// ===================== 搜索参数 =====================

type TemplateSearchParams = {
  page: number;
  pageSize: number;
  templateName: string | null;
  templateType: number | null;
  category: string | null;
  isActive: number | null;
};

const searchParams = ref<TemplateSearchParams>({
  page: 1,
  pageSize: 10,
  templateName: null,
  templateType: null,
  category: null,
  isActive: null
});

/** 将可空字段转为 undefined，适配后端搜索参数 */
function buildSearchParams(params: TemplateSearchParams) {
  return {
    page: params.page,
    pageSize: params.pageSize,
    templateName: params.templateName || undefined,
    templateType: params.templateType ?? undefined,
    category: params.category || undefined,
    isActive: params.isActive === null ? undefined : params.isActive === 1
  };
}

// ===================== 表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchMessageTemplateSearch(buildSearchParams(searchParams.value)),
  transform: response => {
    const { data: respData, error } = response;
    if (!error && respData) {
      return {
        data: respData.items || [],
        pageNum: respData.page,
        pageSize: respData.pageSize,
        total: respData.totalCount
      };
    }
    return { data: [], pageNum: 1, pageSize: 10, total: 0 };
  },
  onPaginationParamsChange: params => {
    searchParams.value.page = params.page ?? 1;
    searchParams.value.pageSize = params.pageSize ?? 10;
  },
  columns: () => [
    {
      key: 'index',
      title: '序号',
      align: 'center',
      width: 64,
      render: (_, index) => index + 1
    },
    {
      key: 'templateName',
      title: '模板名称',
      align: 'center',
      minWidth: 150
    },
    {
      key: 'templateType',
      title: '消息类型',
      align: 'center',
      width: 100,
      render: (row: MessageTemplateDTO) => {
        const t = templateTypeMap[row.templateType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'content',
      title: '模板内容',
      align: 'center',
      minWidth: 220,
      ellipsis: { tooltip: true }
    },
    {
      key: 'isActive',
      title: '是否激活',
      align: 'center',
      width: 100,
      render: (row: MessageTemplateDTO) => (
        <NTag type={row.isActive ? 'success' : 'default'} size="small" bordered={false}>
          {row.isActive ? '激活' : '停用'}
        </NTag>
      )
    },
    {
      key: 'createTime',
      title: '创建时间',
      align: 'center',
      width: 170,
      render: (row: MessageTemplateDTO) => formatTime(row.createTime)
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 150,
      fixed: 'right',
      render: (row: MessageTemplateDTO) => (
        <div class="flex-center gap-8px">
          <NButton type="primary" ghost size="small" onClick={() => edit(row.templateGuid)}>
            编辑
          </NButton>
          <NPopconfirm onPositiveClick={() => handleDelete(row)}>
            {{
              default: () => `确认删除模板「${row.templateName}」？`,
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
} = useTableOperate(data, 'templateGuid', getData);

async function handleBatchDelete() {
  const guids = checkedRowKeys.value.filter(Boolean);
  if (guids.length === 0) return;
  for (const guid of guids) {
    await fetchDeleteMessageTemplate(guid);
  }
  onBatchDeleted();
}

async function handleDelete(row: MessageTemplateDTO) {
  const { error } = await fetchDeleteMessageTemplate(row.templateGuid);
  if (!error) {
    onDeleted();
  }
}

function edit(guid: string) {
  handleEdit(guid);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <TemplateSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="消息模板管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
        :scroll-x="954"
        :loading="loading"
        remote
        :row-key="row => row.templateGuid"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <TemplateOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
