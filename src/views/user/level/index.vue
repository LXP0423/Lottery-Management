<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NPopconfirm, NTag } from 'naive-ui';
import {
  fetchUserLevelSearch,
  fetchDeleteUserLevel,
  type UserLevelDTO
} from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import LevelOperateDrawer from './modules/level-operate-drawer.vue';
import LevelSearch from './modules/level-search.vue';

defineOptions({
  name: 'UserLevel'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type LevelSearchParams = {
  page: number;
  pageSize: number;
  levelName?: string;
  levelCode?: string;
  levelType?: number | null;
  isActive?: number | null;
};

const searchParams = ref<LevelSearchParams>({
  page: 1,
  pageSize: 10,
  levelName: undefined,
  levelCode: undefined,
  levelType: null,
  isActive: null
});

// ===================== 常量映射 =====================

// 等级类型颜色
const levelTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '投注', type: 'info' },
  2: { label: '中奖', type: 'success' },
  3: { label: '发单', type: 'warning' },
  4: { label: '综合', type: 'error' }
};

// ===================== 工具函数 =====================

/** 格式化数字 */
function formatNumber(amount: number) {
  return amount.toLocaleString();
}

/** 根据搜索条件构造等级搜索参数 */
function buildSearchParams() {
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    levelName: searchParams.value.levelName || undefined,
    levelCode: searchParams.value.levelCode || undefined,
    levelType: searchParams.value.levelType ?? undefined,
    isActive:
      searchParams.value.isActive === null || searchParams.value.isActive === undefined
        ? undefined
        : searchParams.value.isActive === 1
  };
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchUserLevelSearch(buildSearchParams()),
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
      key: 'levelCode',
      title: '等级代码',
      align: 'center',
      width: 120
    },
    {
      key: 'levelName',
      title: '等级名称',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'levelType',
      title: '等级类型',
      align: 'center',
      width: 100,
      render: (row: UserLevelDTO) => {
        const t = levelTypeMap[row.levelType] || { label: row.levelTypeName || '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'levelNumber',
      title: '等级序号',
      align: 'center',
      width: 100
    },
    {
      key: 'minPoints',
      title: '最低积分',
      align: 'right',
      width: 110,
      render: (row: UserLevelDTO) => formatNumber(row.minPoints)
    },
    {
      key: 'maxPoints',
      title: '最高积分',
      align: 'right',
      width: 110,
      render: (row: UserLevelDTO) => (row.maxPoints === null ? '不限' : formatNumber(row.maxPoints))
    },
    {
      key: 'isActive',
      title: '是否激活',
      align: 'center',
      width: 90,
      render: (row: UserLevelDTO) => (
        <NTag type={row.isActive ? 'success' : 'default'} size="small" bordered={false}>
          {row.isActive ? '激活' : '停用'}
        </NTag>
      )
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 140,
      fixed: 'right',
      render: (row: UserLevelDTO) => (
        <div class="flex-center gap-8px">
          <NButton type="primary" ghost size="small" onClick={() => handleEdit(row.levelId)}>
            编辑
          </NButton>
          <NPopconfirm onPositiveClick={() => handleDelete(row)}>
            {{
              default: () => `确认删除等级 ${row.levelName}？`,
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

// ===================== 操作（新增/编辑/删除） =====================

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, onDeleted } = useTableOperate<UserLevelDTO>(
  data,
  'levelId',
  getData
);

async function handleDelete(row: UserLevelDTO) {
  const { error } = await fetchDeleteUserLevel(row.levelId);
  if (!error) {
    await onDeleted();
  }
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <LevelSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="用户等级" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :loading="loading"
          @add="handleAdd"
          @refresh="getData"
        />
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="880"
        :loading="loading"
        remote
        :row-key="row => row.levelId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <LevelOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
