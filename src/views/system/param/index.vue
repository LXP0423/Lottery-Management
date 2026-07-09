<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchSystemSettingSearch,
  fetchCreateSystemSetting,
  fetchUpdateSystemSetting,
  fetchDeleteSystemSetting,
  type SystemSettingDTO
} from '@/service/api/business';

defineOptions({
  name: 'SystemParam'
});

// 加载状态
const loading = ref(false);
const settingList = ref<SystemSettingDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

// 搜索条件
const searchForm = ref({
  settingName: '',
  category: null as string | null
});

// 值类型映射：1=字符串, 2=数字, 3=布尔, 4=JSON
const valueTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '字符串', type: 'default' },
  2: { label: '数字', type: 'info' },
  3: { label: '布尔', type: 'primary' },
  4: { label: 'JSON', type: 'warning' }
};

// 分类映射
const categoryMap: Record<string, { label: string; type: NaiveUI.ThemeColor }> = {
  general: { label: '通用', type: 'default' },
  recharge: { label: '充值', type: 'success' },
  commission: { label: '佣金', type: 'info' },
  bet: { label: '投注', type: 'primary' },
  bonus: { label: '奖金', type: 'warning' },
  integration: { label: '集成', type: 'error' }
};

// 分类下拉选项
const categoryOptions = Object.entries(categoryMap).map(([value, item]) => ({
  label: item.label,
  value
}));

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchSystemSettingSearch({
      page: page.value,
      pageSize: pageSize.value,
      settingName: searchForm.value.settingName || undefined,
      category: searchForm.value.category ?? undefined
    });
    if (!error && data) {
      settingList.value = data.items || [];
      totalCount.value = data.totalCount || 0;
    } else {
      settingList.value = [];
      totalCount.value = 0;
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
  searchForm.value = { settingName: '', category: null };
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
  settingId: 0,
  settingKey: '',
  settingName: '',
  settingValue: '',
  valueType: 1 as number,
  category: 'general',
  description: '',
  isEncrypted: false,
  sortOrder: 0
});

function openCreateModal() {
  isEdit.value = false;
  editForm.value = {
    settingId: 0,
    settingKey: '',
    settingName: '',
    settingValue: '',
    valueType: 1,
    category: 'general',
    description: '',
    isEncrypted: false,
    sortOrder: 0
  };
  editVisible.value = true;
}

function openEditModal(row: SystemSettingDTO) {
  isEdit.value = true;
  editForm.value = {
    settingId: row.settingId,
    settingKey: row.settingKey,
    settingName: row.settingName,
    settingValue: row.settingValue,
    valueType: row.valueType,
    category: row.category,
    description: row.description ?? '',
    isEncrypted: row.isEncrypted,
    sortOrder: row.sortOrder
  };
  editVisible.value = true;
}

async function confirmSave() {
  if (!editForm.value.settingKey) {
    window.$message?.warning('请输入参数键名');
    return;
  }
  if (!editForm.value.settingName) {
    window.$message?.warning('请输入参数名称');
    return;
  }
  editLoading.value = true;
  try {
    const payload = {
      settingKey: editForm.value.settingKey,
      settingName: editForm.value.settingName,
      settingValue: editForm.value.settingValue,
      valueType: editForm.value.valueType,
      category: editForm.value.category,
      description: editForm.value.description,
      isEncrypted: editForm.value.isEncrypted,
      sortOrder: editForm.value.sortOrder
    };
    const { data, error } = isEdit.value
      ? await fetchUpdateSystemSetting(editForm.value.settingId, payload)
      : await fetchCreateSystemSetting(payload);
    if (!error && data) {
      window.$message?.success(isEdit.value ? '参数更新成功' : '参数创建成功');
      editVisible.value = false;
      loadData();
    }
  } finally {
    editLoading.value = false;
  }
}

// ===== 删除 =====
async function handleDelete(row: SystemSettingDTO) {
  const { data, error } = await fetchDeleteSystemSetting(row.settingId);
  if (!error && data) {
    window.$message?.success('参数已删除');
    loadData();
  }
}

// 列定义
const columns: DataTableColumns<SystemSettingDTO> = [
  { key: 'settingKey', title: '参数键名', align: 'center', width: 160, ellipsis: { tooltip: true } },
  { key: 'settingName', title: '参数名称', align: 'center', minWidth: 140 },
  {
    key: 'settingValue',
    title: '参数值',
    align: 'center',
    minWidth: 160,
    ellipsis: { tooltip: true },
    render: row => (row.isEncrypted ? '******' : row.settingValue || '-')
  },
  {
    key: 'valueType',
    title: '值类型',
    align: 'center',
    width: 100,
    render: row => {
      const item = valueTypeMap[row.valueType] || { label: '未知', type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: item.type, size: 'small', bordered: false }, { default: () => item.label });
    }
  },
  {
    key: 'category',
    title: '分类',
    align: 'center',
    width: 100,
    render: row => {
      const item = categoryMap[row.category] || { label: row.category, type: 'default' as NaiveUI.ThemeColor };
      return h(NTag, { type: item.type, size: 'small', bordered: false }, { default: () => item.label });
    }
  },
  {
    key: 'isSystem',
    title: '参数类型',
    align: 'center',
    width: 90,
    render: row =>
      h(
        NTag,
        { type: row.isSystem ? 'error' : 'default', size: 'small', bordered: false },
        { default: () => (row.isSystem ? '系统' : '普通') }
      )
  },
  {
    key: 'isEncrypted',
    title: '是否加密',
    align: 'center',
    width: 90,
    render: row =>
      h(
        NTag,
        { type: row.isEncrypted ? 'warning' : 'default', size: 'small', bordered: false },
        { default: () => (row.isEncrypted ? '加密' : '明文') }
      )
  },
  { key: 'sortOrder', title: '排序', align: 'center', width: 80 },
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
            { disabled: row.isSystem, onPositiveClick: () => handleDelete(row) },
            {
              trigger: () =>
                h(
                  NButton,
                  { size: 'small', type: 'error', ghost: true, disabled: row.isSystem },
                  { default: () => '删除' }
                ),
              default: () => (row.isSystem ? '系统参数不可删除' : `确认删除参数 ${row.settingName}？`)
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
          <NFormItem label="参数名称">
            <NInput
              v-model:value="searchForm.settingName"
              placeholder="输入参数名称"
              clearable
              style="width: 200px"
            />
          </NFormItem>
          <NFormItem label="分类">
            <NSelect
              v-model:value="searchForm.category"
              placeholder="全部"
              clearable
              :options="categoryOptions"
              style="width: 140px"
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

      <!-- 参数表格 -->
      <NCard title="系统参数" :bordered="false" class="card-wrapper">
        <template #header-extra>
          <NButton type="primary" @click="openCreateModal">
            <template #icon><SvgIcon icon="mdi:plus" /></template>
            新增参数
          </NButton>
        </template>
        <NDataTable
          :columns="columns"
          :data="settingList"
          :loading="loading"
          size="small"
          :row-key="row => row.settingId"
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
    <NModal
      v-model:show="editVisible"
      preset="card"
      :title="isEdit ? '编辑参数' : '新增参数'"
      style="width: 600px"
      :bordered="false"
    >
      <NForm label-placement="top">
        <NFormItem label="参数键名">
          <NInput v-model:value="editForm.settingKey" placeholder="请输入参数键名（唯一标识）" :disabled="isEdit" />
        </NFormItem>
        <NFormItem label="参数名称">
          <NInput v-model:value="editForm.settingName" placeholder="请输入参数名称" />
        </NFormItem>
        <NFormItem label="参数值">
          <NInput
            v-model:value="editForm.settingValue"
            type="textarea"
            placeholder="请输入参数值"
            :rows="4"
          />
        </NFormItem>
        <NFormItem label="值类型">
          <NSelect
            v-model:value="editForm.valueType"
            placeholder="请选择值类型"
            :options="[
              { label: '字符串', value: 1 },
              { label: '数字', value: 2 },
              { label: '布尔', value: 3 },
              { label: 'JSON', value: 4 }
            ]"
          />
        </NFormItem>
        <NFormItem label="分类">
          <NSelect
            v-model:value="editForm.category"
            placeholder="请选择分类"
            :options="categoryOptions"
          />
        </NFormItem>
        <NFormItem label="描述">
          <NInput v-model:value="editForm.description" placeholder="请输入参数描述" />
        </NFormItem>
        <NFormItem label="是否加密">
          <NSwitch v-model:value="editForm.isEncrypted">
            <template #checked>加密</template>
            <template #unchecked>明文</template>
          </NSwitch>
        </NFormItem>
        <NFormItem label="排序">
          <NInputNumber v-model:value="editForm.sortOrder" :min="0" placeholder="排序值" style="width: 100%" />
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
