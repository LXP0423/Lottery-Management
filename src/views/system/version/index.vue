<script setup lang="tsx">
import { computed, ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import type { PlatformDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import {
  loadPlatformInfo,
  platformToEditForm,
  platformToVersionRows,
  type VersionEditForm,
  type VersionRow
} from './modules/shared';
import VersionOperateDrawer from './modules/version-operate-drawer.vue';

defineOptions({
  name: 'SystemVersion'
});

const appStore = useAppStore();

// ===================== 数据状态 =====================

const loading = ref(false);
const platform = ref<PlatformDTO | null>(null);
const drawerVisible = ref(false);
const editForm = ref<VersionEditForm | null>(null);

/** 加载平台信息 */
async function getData() {
  loading.value = true;
  try {
    const { data, error } = await loadPlatformInfo();
    if (!error && data) {
      platform.value = data;
    } else {
      platform.value = null;
    }
  } finally {
    loading.value = false;
  }
}

/** 派生的版本信息行（按客户端类型展示） */
const tableData = computed<VersionRow[]>(() => (platform.value ? platformToVersionRows(platform.value) : []));

/** 打开编辑抽屉 */
function openEdit() {
  if (!platform.value) return;
  editForm.value = platformToEditForm(platform.value);
  drawerVisible.value = true;
}

/** 编辑提交：暂无后端更新接口，本地同步预览 */
function handleSubmitted(form: VersionEditForm) {
  if (platform.value) {
    platform.value = {
      ...platform.value,
      platformVersion: form.platformVersion,
      webVersion: form.webVersion,
      h5Version: form.h5Version,
      androidVersion: form.androidVersion,
      iosVersion: form.iosVersion,
      miniProgramVersion: form.miniProgramVersion,
      androidDownloadUrl: form.androidDownloadUrl,
      iosDownloadUrl: form.iosDownloadUrl,
      forceUpgrade: form.forceUpgrade,
      upgradeDescription: form.upgradeDescription
    };
  }
}

// ===================== 列定义 =====================

const columns = computed<NaiveUI.TableColumn<VersionRow>[]>(() => [
  {
    key: 'clientTypeName',
    title: '客户端类型',
    align: 'center',
    width: 120,
    render: (row: VersionRow) => (
      <NTag type="info" size="small" bordered={false}>
        {row.clientTypeName}
      </NTag>
    )
  },
  {
    key: 'currentVersion',
    title: '当前版本号',
    align: 'center',
    minWidth: 120,
    render: (row: VersionRow) => row.currentVersion || '-'
  },
  {
    key: 'minVersion',
    title: '最低版本号',
    align: 'center',
    minWidth: 120,
    render: (row: VersionRow) => row.minVersion || '-'
  },
  {
    key: 'downloadUrl',
    title: '下载地址',
    align: 'left',
    minWidth: 220,
    ellipsis: { tooltip: true },
    render: (row: VersionRow) =>
      row.downloadUrl ? (
        <a href={row.downloadUrl} target="_blank" rel="noopener noreferrer" class="text-primary">
          {row.downloadUrl}
        </a>
      ) : (
        '-'
      )
  },
  {
    key: 'forceUpgrade',
    title: '是否强制升级',
    align: 'center',
    width: 120,
    render: (row: VersionRow) => (
      <NTag type={row.forceUpgrade ? 'error' : 'success'} size="small" bordered={false}>
        {row.forceUpgrade ? '强制升级' : '不强制'}
      </NTag>
    )
  },
  {
    key: 'upgradeDescription',
    title: '更新说明',
    align: 'left',
    minWidth: 200,
    ellipsis: { tooltip: true },
    render: (row: VersionRow) => row.upgradeDescription || '-'
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 100,
    fixed: 'right',
    render: () => (
      <NButton size="small" type="primary" ghost onClick={openEdit}>
        编辑
      </NButton>
    )
  }
]);

// 初始化加载
getData();
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <NCard title="版本管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <NButton size="small" type="primary" ghost :disabled="loading || !platform" @click="openEdit">
          编辑版本
        </NButton>
      </template>
      <NDataTable
        :columns="columns"
        :data="tableData"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1000"
        :loading="loading"
        :row-key="row => row.clientType"
        :pagination="false"
        class="sm:h-full"
      />
      <VersionOperateDrawer v-model:visible="drawerVisible" :row-data="editForm" @submitted="handleSubmitted" />
    </NCard>
  </div>
</template>

<style scoped></style>
