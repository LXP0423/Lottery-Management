<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'system_version'
});

interface VersionRecord {
  id: number;
  client: 'android' | 'h5';
  version: string;
  updateContent: string;
  downloadUrl: string;
  forceUpdate: boolean;
  publishTime: string;
  status: 'published' | 'disabled';
}

const tableData = ref<VersionRecord[]>([
  { id: 1, client: 'android', version: 'v2.1.0', updateContent: '新增缩水过滤功能；优化走势图显示；修复已知问题', downloadUrl: 'https://download.zxzs.com/android/v2.1.0.apk', forceUpdate: false, publishTime: '2026-06-15 10:00:00', status: 'published' },
  { id: 2, client: 'h5', version: 'v1.5.0', updateContent: '新增方案详情页；优化选号交互体验', downloadUrl: 'https://h5.zxzs.com', forceUpdate: false, publishTime: '2026-06-12 14:00:00', status: 'published' },
  { id: 3, client: 'android', version: 'v2.0.9', updateContent: '修复登录闪退问题；优化缩水性能', downloadUrl: 'https://download.zxzs.com/android/v2.0.9.apk', forceUpdate: true, publishTime: '2026-06-05 09:00:00', status: 'published' },
  { id: 4, client: 'android', version: 'v2.0.8', updateContent: '新增竞彩选号功能；优化会员体系', downloadUrl: 'https://download.zxzs.com/android/v2.0.8.apk', forceUpdate: true, publishTime: '2026-05-28 16:00:00', status: 'disabled' },
  { id: 5, client: 'h5', version: 'v1.4.0', updateContent: '新增用户系统；优化首页布局', downloadUrl: 'https://h5.zxzs.com', forceUpdate: false, publishTime: '2026-05-20 11:00:00', status: 'disabled' }
]);

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<VersionRecord> = [
  { key: 'id', title: '版本ID', align: 'center', width: 80 },
  {
    key: 'client',
    title: '客户端',
    align: 'center',
    width: 100,
    render: row => <NTag type={row.client === 'android' ? 'success' : 'primary'} size="small">{row.client === 'android' ? 'Android' : 'H5'}</NTag>
  },
  { key: 'version', title: '版本号', align: 'center', width: 100 },
  { key: 'updateContent', title: '更新内容', align: 'center', minWidth: 240, ellipsis: { tooltip: true } },
  { key: 'downloadUrl', title: '下载地址', align: 'center', minWidth: 220, ellipsis: { tooltip: true } },
  {
    key: 'forceUpdate',
    title: '强制更新',
    align: 'center',
    width: 100,
    render: row => (
      <NTag type={row.forceUpdate ? 'error' : 'default'} size="small">
        {row.forceUpdate ? '是' : '否'}
      </NTag>
    )
  },
  { key: 'publishTime', title: '发布时间', align: 'center', minWidth: 160 },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => (
      <NTag type={row.status === 'published' ? 'success' : 'default'} size="small">
        {row.status === 'published' ? '已发布' : '已下架'}
      </NTag>
    )
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="版本管理" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary">
            <template #icon>
              <icon-ic-round-plus />
            </template>
            发布新版本
          </NButton>
        </template>
      </NCard>

      <NCard :bordered="false" size="small">
        <NDataTable
          :columns="columns"
          :data="tableData"
          :pagination="pagination"
          :bordered="false"
          size="small"
          :scroll-x="1300"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
