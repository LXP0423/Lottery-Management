<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import {
  fetchSystemLogs,
  fetchLoginLogs,
  fetchBehaviorLogs,
  type OperationLogDTO,
  type LoginLogDTO,
  type BehaviorLogDTO
} from '@/service/api/business';

defineOptions({
  name: 'AuthLog'
});

// 当前激活的标签页
const activeTab = ref<'system' | 'login' | 'behavior'>('system');

// ===================== 系统操作日志 =====================
const systemLoading = ref(false);
const systemList = ref<OperationLogDTO[]>([]);
const systemPage = ref(1);
const systemPageSize = ref(20);
const systemTotal = ref(0);
const systemSearch = ref({
  module: '',
  isSuccess: null as number | null,
  dateRange: null as [number, number] | null
});

// 是否成功下拉选项
const successOptions = [
  { label: '成功', value: 1 },
  { label: '失败', value: 0 }
];

async function loadSystemLogs() {
  systemLoading.value = true;
  try {
    const { data, error } = await fetchSystemLogs({
      page: systemPage.value,
      pageSize: systemPageSize.value,
      module: systemSearch.value.module || undefined,
      isSuccess: systemSearch.value.isSuccess === null ? undefined : systemSearch.value.isSuccess === 1,
      startTime: systemSearch.value.dateRange ? new Date(systemSearch.value.dateRange[0]).toISOString() : undefined,
      endTime: systemSearch.value.dateRange ? new Date(systemSearch.value.dateRange[1]).toISOString() : undefined
    });
    if (!error && data) {
      systemList.value = data.items || [];
      systemTotal.value = data.totalCount || 0;
    }
  } finally {
    systemLoading.value = false;
  }
}

function handleSystemSearch() {
  systemPage.value = 1;
  loadSystemLogs();
}

function handleSystemReset() {
  systemSearch.value = { module: '', isSuccess: null, dateRange: null };
  systemPage.value = 1;
  loadSystemLogs();
}

function handleSystemPageChange(p: number) {
  systemPage.value = p;
  loadSystemLogs();
}

function handleSystemPageSizeChange(ps: number) {
  systemPageSize.value = ps;
  systemPage.value = 1;
  loadSystemLogs();
}

const systemColumns: DataTableColumns<OperationLogDTO> = [
  { key: 'operatorName', title: '操作人', align: 'center', minWidth: 120, render: row => row.operatorName || '-' },
  { key: 'module', title: '模块', align: 'center', minWidth: 120, render: row => row.module || '-' },
  { key: 'action', title: '操作', align: 'center', minWidth: 120, ellipsis: { tooltip: true }, render: row => row.action || '-' },
  { key: 'target', title: '目标', align: 'center', minWidth: 120, ellipsis: { tooltip: true }, render: row => row.target || '-' },
  { key: 'targetId', title: '目标ID', align: 'center', minWidth: 120, render: row => row.targetId || '-' },
  {
    key: 'isSuccess',
    title: '结果',
    align: 'center',
    width: 90,
    render: row =>
      h(
        NTag,
        { type: row.isSuccess ? 'success' : 'error', size: 'small', bordered: false },
        { default: () => (row.isSuccess ? '成功' : '失败') }
      )
  },
  { key: 'ipAddress', title: 'IP地址', align: 'center', minWidth: 140, render: row => row.ipAddress || '-' },
  {
    key: 'createTime',
    title: '操作时间',
    align: 'center',
    width: 170,
    render: row => (row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-')
  }
];

// ===================== 登录日志 =====================
const loginLoading = ref(false);
const loginList = ref<LoginLogDTO[]>([]);
const loginPage = ref(1);
const loginPageSize = ref(20);
const loginTotal = ref(0);
const loginSearch = ref({
  userId: null as number | null,
  loginResult: '',
  dateRange: null as [number, number] | null
});

async function loadLoginLogs() {
  loginLoading.value = true;
  try {
    const { data, error } = await fetchLoginLogs({
      page: loginPage.value,
      pageSize: loginPageSize.value,
      userId: loginSearch.value.userId || undefined,
      loginResult: loginSearch.value.loginResult || undefined,
      startTime: loginSearch.value.dateRange ? new Date(loginSearch.value.dateRange[0]).toISOString() : undefined,
      endTime: loginSearch.value.dateRange ? new Date(loginSearch.value.dateRange[1]).toISOString() : undefined
    });
    if (!error && data) {
      loginList.value = data.items || [];
      loginTotal.value = data.totalCount || 0;
    }
  } finally {
    loginLoading.value = false;
  }
}

function handleLoginSearch() {
  loginPage.value = 1;
  loadLoginLogs();
}

function handleLoginReset() {
  loginSearch.value = { userId: null, loginResult: '', dateRange: null };
  loginPage.value = 1;
  loadLoginLogs();
}

function handleLoginPageChange(p: number) {
  loginPage.value = p;
  loadLoginLogs();
}

function handleLoginPageSizeChange(ps: number) {
  loginPageSize.value = ps;
  loginPage.value = 1;
  loadLoginLogs();
}

const loginColumns: DataTableColumns<LoginLogDTO> = [
  { key: 'userId', title: '用户ID', align: 'center', width: 100 },
  { key: 'loginType', title: '登录方式', align: 'center', minWidth: 110, render: row => row.loginType || '-' },
  {
    key: 'loginResult',
    title: '登录结果',
    align: 'center',
    width: 100,
    render: row => {
      const result = row.loginResult || '';
      const isSuccess = result.includes('成功');
      return h(
        NTag,
        { type: isSuccess ? 'success' : 'error', size: 'small', bordered: false },
        { default: () => result || '-' }
      );
    }
  },
  { key: 'deviceType', title: '设备类型', align: 'center', minWidth: 110, render: row => row.deviceType || '-' },
  { key: 'ipAddress', title: 'IP地址', align: 'center', minWidth: 140, render: row => row.ipAddress || '-' },
  { key: 'city', title: '城市', align: 'center', minWidth: 120, render: row => row.city || row.province || row.country || '-' },
  {
    key: 'loginTime',
    title: '登录时间',
    align: 'center',
    width: 170,
    render: row => (row.loginTime ? new Date(row.loginTime).toLocaleString('zh-CN') : '-')
  },
  {
    key: 'isSuspicious',
    title: '可疑',
    align: 'center',
    width: 90,
    render: row =>
      h(
        NTag,
        { type: row.isSuspicious ? 'error' : 'success', size: 'small', bordered: false },
        { default: () => (row.isSuspicious ? '可疑' : '正常') }
      )
  },
  {
    key: 'riskLevel',
    title: '风险等级',
    align: 'center',
    width: 110,
    render: row => row.riskLevel || '-'
  }
];

// ===================== 用户行为日志 =====================
const behaviorLoading = ref(false);
const behaviorList = ref<BehaviorLogDTO[]>([]);
const behaviorPage = ref(1);
const behaviorPageSize = ref(20);
const behaviorTotal = ref(0);
const behaviorSearch = ref({
  userId: null as number | null,
  behaviorType: null as number | null,
  dateRange: null as [number, number] | null
});

// 行为类型映射：1=投注, 2=跟单, 3=充值, 4=积分兑换, 5=登录, 6=设置修改, 7=发帖, 8=关注用户
const behaviorTypeMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '投注', type: 'primary' },
  2: { label: '跟单', type: 'info' },
  3: { label: '充值', type: 'success' },
  4: { label: '积分兑换', type: 'warning' },
  5: { label: '登录', type: 'default' },
  6: { label: '设置修改', type: 'info' },
  7: { label: '发帖', type: 'success' },
  8: { label: '关注用户', type: 'default' }
};

const behaviorTypeOptions = Object.entries(behaviorTypeMap).map(([value, item]) => ({
  label: item.label,
  value: Number(value)
}));

async function loadBehaviorLogs() {
  behaviorLoading.value = true;
  try {
    const { data, error } = await fetchBehaviorLogs({
      page: behaviorPage.value,
      pageSize: behaviorPageSize.value,
      userId: behaviorSearch.value.userId || undefined,
      behaviorType: behaviorSearch.value.behaviorType === null ? undefined : behaviorSearch.value.behaviorType,
      startTime: behaviorSearch.value.dateRange ? new Date(behaviorSearch.value.dateRange[0]).toISOString() : undefined,
      endTime: behaviorSearch.value.dateRange ? new Date(behaviorSearch.value.dateRange[1]).toISOString() : undefined
    });
    if (!error && data) {
      behaviorList.value = data.items || [];
      behaviorTotal.value = data.totalCount || 0;
    }
  } finally {
    behaviorLoading.value = false;
  }
}

function handleBehaviorSearch() {
  behaviorPage.value = 1;
  loadBehaviorLogs();
}

function handleBehaviorReset() {
  behaviorSearch.value = { userId: null, behaviorType: null, dateRange: null };
  behaviorPage.value = 1;
  loadBehaviorLogs();
}

function handleBehaviorPageChange(p: number) {
  behaviorPage.value = p;
  loadBehaviorLogs();
}

function handleBehaviorPageSizeChange(ps: number) {
  behaviorPageSize.value = ps;
  behaviorPage.value = 1;
  loadBehaviorLogs();
}

const behaviorColumns: DataTableColumns<BehaviorLogDTO> = [
  { key: 'userId', title: '用户ID', align: 'center', width: 100 },
  {
    key: 'behaviorType',
    title: '行为类型',
    align: 'center',
    width: 110,
    render: row => {
      const item = behaviorTypeMap[row.behaviorType];
      return h(
        NTag,
        { type: item?.type || 'default', size: 'small', bordered: false },
        { default: () => item?.label || `类型${row.behaviorType}` }
      );
    }
  },
  { key: 'actionCode', title: '行为编码', align: 'center', minWidth: 120, ellipsis: { tooltip: true }, render: row => row.actionCode || '-' },
  { key: 'pageUrl', title: '页面地址', align: 'center', minWidth: 160, ellipsis: { tooltip: true }, render: row => row.pageUrl || '-' },
  {
    key: 'isSuccess',
    title: '结果',
    align: 'center',
    width: 90,
    render: row =>
      h(
        NTag,
        { type: row.isSuccess ? 'success' : 'error', size: 'small', bordered: false },
        { default: () => (row.isSuccess ? '成功' : '失败') }
      )
  },
  { key: 'ipAddress', title: 'IP地址', align: 'center', minWidth: 140, render: row => row.ipAddress || '-' },
  {
    key: 'responseTime',
    title: '响应耗时(ms)',
    align: 'right',
    width: 120,
    render: row => (row.responseTime !== null && row.responseTime !== undefined ? `${row.responseTime}ms` : '-')
  },
  {
    key: 'createTime',
    title: '记录时间',
    align: 'center',
    width: 170,
    render: row => (row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-')
  }
];

// ===================== 标签页切换 =====================
function handleTabChange(value: string | number) {
  activeTab.value = value as 'system' | 'login' | 'behavior';
  // 切换时按需加载对应标签页数据（首次切换才加载，避免重复请求）
  if (value === 'system' && systemList.value.length === 0 && !systemLoading.value) {
    loadSystemLogs();
  } else if (value === 'login' && loginList.value.length === 0 && !loginLoading.value) {
    loadLoginLogs();
  } else if (value === 'behavior' && behaviorList.value.length === 0 && !behaviorLoading.value) {
    loadBehaviorLogs();
  }
}

onMounted(() => {
  // 初始加载系统操作日志（标签页 1）
  loadSystemLogs();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 标签页 -->
      <NCard :bordered="false" class="card-wrapper">
        <NTabs v-model:value="activeTab" type="line" @update:value="handleTabChange">
          <!-- ===================== 系统操作日志 ===================== -->
          <NTabPane name="system" tab="系统操作日志">
            <NSpace vertical :size="12">
              <!-- 搜索区 -->
              <NForm label-placement="left" :show-feedback="false" inline>
                <NFormItem label="模块">
                  <NInput
                    v-model:value="systemSearch.module"
                    placeholder="输入模块名"
                    clearable
                    style="width: 160px"
                  />
                </NFormItem>
                <NFormItem label="结果">
                  <NSelect
                    v-model:value="systemSearch.isSuccess"
                    placeholder="选择结果"
                    :options="successOptions"
                    clearable
                    style="width: 120px"
                  />
                </NFormItem>
                <NFormItem label="日期范围">
                  <NDatePicker
                    v-model:value="systemSearch.dateRange"
                    type="daterange"
                    clearable
                    style="width: 280px"
                  />
                </NFormItem>
                <NFormItem>
                  <NSpace>
                    <NButton type="primary" @click="handleSystemSearch">
                      <template #icon><SvgIcon icon="mdi:magnify" /></template>
                      搜索
                    </NButton>
                    <NButton @click="handleSystemReset">
                      <template #icon><SvgIcon icon="mdi:refresh" /></template>
                      重置
                    </NButton>
                  </NSpace>
                </NFormItem>
              </NForm>

              <!-- 表格 -->
              <NDataTable
                :columns="systemColumns"
                :data="systemList"
                :loading="systemLoading"
                size="small"
                :row-key="row => row.logId"
                :scroll-x="1200"
                remote
                :pagination="{
                  page: systemPage,
                  pageSize: systemPageSize,
                  itemCount: systemTotal,
                  showSizePicker: true,
                  pageSizes: [20, 50, 100],
                  onChange: handleSystemPageChange,
                  onUpdatePageSize: handleSystemPageSizeChange
                }"
              />
            </NSpace>
          </NTabPane>

          <!-- ===================== 登录日志 ===================== -->
          <NTabPane name="login" tab="登录日志">
            <NSpace vertical :size="12">
              <!-- 搜索区 -->
              <NForm label-placement="left" :show-feedback="false" inline>
                <NFormItem label="用户ID">
                  <NInputNumber
                    v-model:value="loginSearch.userId"
                    placeholder="输入用户ID"
                    clearable
                    :show-button="false"
                    style="width: 140px"
                  />
                </NFormItem>
                <NFormItem label="登录结果">
                  <NInput
                    v-model:value="loginSearch.loginResult"
                    placeholder="输入登录结果"
                    clearable
                    style="width: 160px"
                  />
                </NFormItem>
                <NFormItem label="日期范围">
                  <NDatePicker
                    v-model:value="loginSearch.dateRange"
                    type="daterange"
                    clearable
                    style="width: 280px"
                  />
                </NFormItem>
                <NFormItem>
                  <NSpace>
                    <NButton type="primary" @click="handleLoginSearch">
                      <template #icon><SvgIcon icon="mdi:magnify" /></template>
                      搜索
                    </NButton>
                    <NButton @click="handleLoginReset">
                      <template #icon><SvgIcon icon="mdi:refresh" /></template>
                      重置
                    </NButton>
                  </NSpace>
                </NFormItem>
              </NForm>

              <!-- 表格 -->
              <NDataTable
                :columns="loginColumns"
                :data="loginList"
                :loading="loginLoading"
                size="small"
                :row-key="row => row.logId"
                :scroll-x="1200"
                remote
                :pagination="{
                  page: loginPage,
                  pageSize: loginPageSize,
                  itemCount: loginTotal,
                  showSizePicker: true,
                  pageSizes: [20, 50, 100],
                  onChange: handleLoginPageChange,
                  onUpdatePageSize: handleLoginPageSizeChange
                }"
              />
            </NSpace>
          </NTabPane>

          <!-- ===================== 用户行为日志 ===================== -->
          <NTabPane name="behavior" tab="用户行为日志">
            <NSpace vertical :size="12">
              <!-- 搜索区 -->
              <NForm label-placement="left" :show-feedback="false" inline>
                <NFormItem label="用户ID">
                  <NInputNumber
                    v-model:value="behaviorSearch.userId"
                    placeholder="输入用户ID"
                    clearable
                    :show-button="false"
                    style="width: 140px"
                  />
                </NFormItem>
                <NFormItem label="行为类型">
                  <NSelect
                    v-model:value="behaviorSearch.behaviorType"
                    placeholder="选择行为类型"
                    :options="behaviorTypeOptions"
                    clearable
                    style="width: 160px"
                  />
                </NFormItem>
                <NFormItem label="日期范围">
                  <NDatePicker
                    v-model:value="behaviorSearch.dateRange"
                    type="daterange"
                    clearable
                    style="width: 280px"
                  />
                </NFormItem>
                <NFormItem>
                  <NSpace>
                    <NButton type="primary" @click="handleBehaviorSearch">
                      <template #icon><SvgIcon icon="mdi:magnify" /></template>
                      搜索
                    </NButton>
                    <NButton @click="handleBehaviorReset">
                      <template #icon><SvgIcon icon="mdi:refresh" /></template>
                      重置
                    </NButton>
                  </NSpace>
                </NFormItem>
              </NForm>

              <!-- 表格 -->
              <NDataTable
                :columns="behaviorColumns"
                :data="behaviorList"
                :loading="behaviorLoading"
                size="small"
                :row-key="row => row.logId"
                :scroll-x="1200"
                remote
                :pagination="{
                  page: behaviorPage,
                  pageSize: behaviorPageSize,
                  itemCount: behaviorTotal,
                  showSizePicker: true,
                  pageSizes: [20, 50, 100],
                  onChange: handleBehaviorPageChange,
                  onUpdatePageSize: handleBehaviorPageSizeChange
                }"
              />
            </NSpace>
          </NTabPane>
        </NTabs>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
