<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'content_news'
});

interface NewsRecord {
  id: number;
  title: string;
  category: 'announce' | 'news' | 'tutorial' | 'activity';
  author: string;
  views: number;
  status: 'published' | 'draft';
  publishTime: string;
}

const categoryTagMap: Record<string, NaiveUI.ThemeColor> = {
  announce: 'error',
  news: 'info',
  tutorial: 'success',
  activity: 'warning'
};

const categoryLabel: Record<string, string> = {
  announce: '公告',
  news: '新闻',
  tutorial: '教程',
  activity: '活动'
};

const tableData = ref<NewsRecord[]>([
  { id: 1, title: '双色球奖池累积突破10亿', category: 'news', author: '小编', views: 5628, status: 'published', publishTime: '2026-06-15 09:00:00' },
  { id: 2, title: '缩水过滤功能使用教程', category: 'tutorial', author: '运营组', views: 3245, status: 'published', publishTime: '2026-06-14 10:30:00' },
  { id: 3, title: '端午充值返利活动公告', category: 'activity', author: '运营组', views: 8901, status: 'published', publishTime: '2026-06-13 14:00:00' },
  { id: 4, title: '系统升级维护公告', category: 'announce', author: '管理员', views: 4567, status: 'published', publishTime: '2026-06-12 16:00:00' },
  { id: 5, title: '走势图高级用法详解', category: 'tutorial', author: '小编', views: 2134, status: 'published', publishTime: '2026-06-11 11:00:00' },
  { id: 6, title: '竞彩足球选号技巧', category: 'tutorial', author: '分析师', views: 6789, status: 'published', publishTime: '2026-06-10 15:00:00' },
  { id: 7, title: 'v2.1.0版本更新说明', category: 'announce', author: '管理员', views: 3456, status: 'published', publishTime: '2026-06-09 10:00:00' },
  { id: 8, title: '大乐透选号策略分享', category: 'news', author: '小编', views: 4567, status: 'published', publishTime: '2026-06-08 14:00:00' },
  { id: 9, title: '签到活动上线通知', category: 'activity', author: '运营组', views: 5678, status: 'published', publishTime: '2026-06-07 08:00:00' },
  { id: 10, title: '会员权益全面升级', category: 'announce', author: '管理员', views: 0, status: 'draft', publishTime: '-' }
]);

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<NewsRecord> = [
  { key: 'id', title: '文章ID', align: 'center', width: 80 },
  { key: 'title', title: '标题', align: 'center', minWidth: 200, ellipsis: { tooltip: true } },
  {
    key: 'category',
    title: '分类',
    align: 'center',
    width: 90,
    render: row => <NTag type={categoryTagMap[row.category]} size="small">{categoryLabel[row.category]}</NTag>
  },
  { key: 'author', title: '作者', align: 'center', width: 100 },
  {
    key: 'views',
    title: '浏览量',
    align: 'center',
    width: 100,
    render: row => `${row.views}`
  },
  {
    key: 'status',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => (
      <NTag type={row.status === 'published' ? 'success' : 'default'} size="small">
        {row.status === 'published' ? '已发布' : '草稿'}
      </NTag>
    )
  },
  { key: 'publishTime', title: '发布时间', align: 'center', minWidth: 160 },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 150,
    render: () => (
      <div class="flex-center gap-8px">
        <NButton type="primary" text size="small">编辑</NButton>
        <NButton type="info" text size="small">预览</NButton>
        <NPopconfirm>
          {{
            default: () => '确认删除该文章？',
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
      <NCard title="资讯管理" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary">
            <template #icon>
              <icon-ic-round-plus />
            </template>
            发布资讯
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
