<script setup lang="tsx">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { NButton, NPopconfirm, NTag } from 'naive-ui';
import {
  fetchDeleteSystemSetting,
  fetchSystemSettingSearch
} from '@/service/api/business';
import type { SystemSettingDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import ParamOperateModal from './modules/param-operate-modal.vue';
import ParamSearch from './modules/param-search.vue';

defineOptions({
  name: 'SystemParam'
});

const route = useRoute();
const appStore = useAppStore();

// ===================== 分类（从路由名提取） =====================

// 从路由名提取分类（system_param_general → general）
const activeCategory = computed(() => {
  const name = route.name as string;
  if (!name?.startsWith('system_param_')) return '';
  return name.replace('system_param_', '');
});

// 分类映射9类
const categoryMap: Record<string, { label: string; type: NaiveUI.ThemeColor }> = {
  general: { label: '通用设置', type: 'default' },
  security: { label: '安全与验证', type: 'error' },
  bet: { label: '投注与缩水', type: 'primary' },
  sport: { label: '竞彩抓取', type: 'info' },
  sport_recommend: { label: '竞彩推荐', type: 'warning' },
  lottery_draw: { label: '开奖抓取', type: 'warning' },
  sign: { label: '签到配置', type: 'success' },
  integration: { label: '第三方集成', type: 'error' },
  recharge: { label: '充值与支付', type: 'success' },
  member: { label: '会员设置', type: 'primary' },
  app_config: { label: 'App端配置', type: 'info' }
};

// 参数值显示映射（英文值 → 中文显示）
const valueDisplayMap: Record<string, Record<string, string>> = {
  sign_reward_effective_mode: { immediate: '立即生效', next_month: '下月生效' },
  history_draw_source: { free: '免费源', paid: '收费源' }
};

// 特定参数的预设选项（settingKey → 下拉选项列表）
const valueSelectMap: Record<string, { label: string; value: string }[]> = {
  sign_reward_effective_mode: [
    { label: '立即生效', value: 'immediate' },
    { label: '下月生效', value: 'next_month' }
  ],
  history_draw_source: [
    { label: '免费源', value: 'free' },
    { label: '收费源', value: 'paid' }
  ]
};

// ===================== 值类型映射 =====================

const valueTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '字符串', type: 'default' },
  2: { label: '数字', type: 'info' },
  3: { label: '布尔', type: 'primary' },
  4: { label: 'JSON', type: 'warning' }
};

// ===================== 搜索条件 =====================

type ParamSearchParams = {
  page: number;
  pageSize: number;
  category?: string | null;
  settingName?: string;
  settingKey?: string;
};

const searchParams = ref<ParamSearchParams>({
  page: 1,
  pageSize: 10,
  category: null,
  settingName: undefined,
  settingKey: undefined
});

/** 根据搜索条件构造系统设置搜索参数 */
function buildSearchParams() {
  return {
    page: searchParams.value.page,
    pageSize: searchParams.value.pageSize,
    category: activeCategory.value || searchParams.value.category || undefined,
    settingName: searchParams.value.settingName || undefined,
    settingKey: searchParams.value.settingKey || undefined
  };
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchSystemSettingSearch(buildSearchParams()),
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
      key: 'settingKey',
      title: '参数键名',
      align: 'center',
      width: 220,
      ellipsis: { tooltip: true }
    },
    {
      key: 'settingName',
      title: '参数名称',
      align: 'center',
      minWidth: 140
    },
    {
      key: 'settingValue',
      title: '参数值',
      align: 'center',
      minWidth: 180,
      ellipsis: { tooltip: true },
      render: (row: SystemSettingDTO) => {
        if (row.isEncrypted) return '******';
        if (!row.settingValue) return '-';
        // 枚举类型：转中文
        const displayMap = valueDisplayMap[row.settingKey];
        if (displayMap) return displayMap[row.settingValue] || row.settingValue;
        // 布尔类型：true→是 false→否
        if (row.valueType === 3) return row.settingValue === 'true' ? '是' : '否';
        return row.settingValue;
      }
    },
    {
      key: 'valueType',
      title: '值类型',
      align: 'center',
      width: 90,
      render: (row: SystemSettingDTO) => {
        const item = valueTypeMap[row.valueType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={item.type} size="small" bordered={false}>
            {item.label}
          </NTag>
        );
      }
    },
    {
      key: 'category',
      title: '分类',
      align: 'center',
      width: 110,
      render: (row: SystemSettingDTO) => {
        const item = categoryMap[row.category] || { label: row.category || '-', type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={item.type} size="small" bordered={false}>
            {item.label}
          </NTag>
        );
      }
    },
    {
      key: 'isEncrypted',
      title: '加密',
      align: 'center',
      width: 70,
      render: (row: SystemSettingDTO) => (
        <NTag type={row.isEncrypted ? 'warning' : 'default'} size="small" bordered={false}>
          {row.isEncrypted ? '加密' : '明文'}
        </NTag>
      )
    },
    {
      key: 'sortOrder',
      title: '排序',
      align: 'center',
      width: 70
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 130,
      fixed: 'right',
      render: (row: SystemSettingDTO) => (
        <div class="flex-center gap-8px">
          <NButton type="primary" ghost size="small" onClick={() => handleEdit(row.settingId)}>
            编辑
          </NButton>
          <NPopconfirm disabled={row.isSystem} onPositiveClick={() => handleDelete(row)}>
            {{
              default: () => (row.isSystem ? '系统参数不可删除' : `确认删除参数 ${row.settingName}？`),
              trigger: () => (
                <NButton type="error" ghost size="small" disabled={row.isSystem}>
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

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, onDeleted } = useTableOperate<SystemSettingDTO>(
  data,
  'settingId',
  getData
);

async function handleDelete(row: SystemSettingDTO) {
  const { error } = await fetchDeleteSystemSetting(row.settingId);
  if (!error) {
    window.$message?.success('参数已删除');
    onDeleted();
  }
}

// 路由变化时（切换分类子菜单）重新加载
watch(activeCategory, () => {
  searchParams.value.settingName = undefined;
  searchParams.value.settingKey = undefined;
  getDataByPage();
});
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <ParamSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard :title="categoryMap[activeCategory]?.label || '系统参数'" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData">
          <template #default>
            <NButton size="small" ghost type="primary" @click="handleAdd">
              <template #icon>
                <icon-ic-round-plus class="text-icon" />
              </template>
              新增
            </NButton>
          </template>
        </TableHeaderOperation>
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1000"
        :loading="loading"
        remote
        :row-key="row => row.settingId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <ParamOperateModal
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
