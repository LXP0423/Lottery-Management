<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'content_banner'
});

interface BannerRecord {
  id: number;
  title: string;
  imageUrl: string;
  linkUrl: string;
  sort: number;
  status: 'online' | 'offline';
  createTime: string;
}

const tableData = ref<BannerRecord[]>([
  { id: 1, title: '端午充值返利活动', imageUrl: 'https://picsum.photos/750/300?random=1', linkUrl: '/activity/dragon-boat', sort: 1, status: 'online', createTime: '2026-06-13 10:00:00' },
  { id: 2, title: '双色球缩水神器', imageUrl: 'https://picsum.photos/750/300?random=2', linkUrl: '/feature/shrink', sort: 2, status: 'online', createTime: '2026-06-12 14:00:00' },
  { id: 3, title: '竞彩足球火热进行中', imageUrl: 'https://picsum.photos/750/300?random=3', linkUrl: '/match/football', sort: 3, status: 'online', createTime: '2026-06-11 09:00:00' },
  { id: 4, title: '签到领智币', imageUrl: 'https://picsum.photos/750/300?random=4', linkUrl: '/activity/sign', sort: 4, status: 'online', createTime: '2026-06-10 08:00:00' },
  { id: 5, title: '夏季狂欢节', imageUrl: 'https://picsum.photos/750/300?random=5', linkUrl: '/activity/summer', sort: 5, status: 'offline', createTime: '2026-06-05 16:00:00' }
]);

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<BannerRecord> = [
  { key: 'id', title: 'ID', align: 'center', width: 60 },
  { key: 'title', title: '标题', align: 'center', minWidth: 160 },
  {
    key: 'imageUrl',
    title: '图片',
    align: 'center',
    width: 140,
    render: row => <img src={row.imageUrl} style="width: 120px; height: 48px; object-fit: cover; border-radius: 4px;" />
  },
  {
    key: 'linkUrl',
    title: '链接地址',
    align: 'center',
    minWidth: 180,
    ellipsis: { tooltip: true }
  },
  { key: 'sort', title: '排序值', align: 'center', width: 80 },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 80,
    render: row => (
      <NTag type={row.status === 'online' ? 'success' : 'default'} size="small">
        {row.status === 'online' ? '上架' : '下架'}
      </NTag>
    )
  },
  { key: 'createTime', title: '创建时间', align: 'center', minWidth: 160 },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 160,
    render: row => (
      <div class="flex-center gap-8px">
        <NButton type="primary" text size="small">编辑</NButton>
        <NButton type={row.status === 'online' ? 'warning' : 'success'} text size="small">
          {row.status === 'online' ? '下架' : '上架'}
        </NButton>
        <NPopconfirm>
          {{
            default: () => '确认删除该轮播？',
            trigger: () => <NButton type="error" text size="small">删除</NButton>
          }}
        </NPopconfirm>
      </div>
    )
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="轮播管理" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary">
            <template #icon>
              <icon-ic-round-plus />
            </template>
            新增轮播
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
          :scroll-x="1100"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
