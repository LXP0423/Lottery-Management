<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NButton, NSpace, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { fetchSchemeSearch, fetchSchemeDetail, type SchemeDTO, type SchemeDetailDTO } from '@/service/api/business';

defineOptions({
  name: 'SchemeList'
});

const loading = ref(false);
const schemeList = ref<SchemeDTO[]>([]);
const page = ref(1);
const pageSize = ref(20);
const totalCount = ref(0);

const searchForm = ref({
  lotteryTypeId: null as number | null,
  schemeStatus: null as number | null,
  winStatus: null as number | null,
  keyword: ''
});

// 彩种
const lotteryOptions = [
  { label: '双色球', value: 1 },
  { label: '福彩3D', value: 2 },
  { label: '快乐8', value: 3 },
  { label: '七乐彩', value: 4 },
  { label: '大乐透', value: 5 },
  { label: '排列3', value: 6 },
  { label: '排列5', value: 7 },
  { label: '七星彩', value: 8 }
];

// 方案状态颜色
const schemeStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  1: { label: '待支付', type: 'warning' },
  2: { label: '待开奖', type: 'info' },
  3: { label: '已中奖', type: 'success' },
  4: { label: '未中奖', type: 'default' },
  5: { label: '已撤单', type: 'error' }
};

const winStatusMap: Record<number, { label: string; type: NaiveUI.ThemeColor }> = {
  0: { label: '未开奖', type: 'default' },
  1: { label: '未中奖', type: 'default' },
  2: { label: '已中奖', type: 'success' }
};

async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchSchemeSearch({
      page: page.value,
      pageSize: pageSize.value,
      lotteryTypeId: searchForm.value.lotteryTypeId ?? undefined,
      schemeStatus: searchForm.value.schemeStatus ?? undefined,
      winStatus: searchForm.value.winStatus ?? undefined,
      keyword: searchForm.value.keyword || undefined
    });
    if (!error && data) {
      schemeList.value = data.items || [];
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
  searchForm.value = { lotteryTypeId: null, schemeStatus: null, winStatus: null, keyword: '' };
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

// ===== 方案详情抽屉 =====
const detailVisible = ref(false);
const detailLoading = ref(false);
const schemeDetail = ref<SchemeDetailDTO | null>(null);

async function handleView(row: SchemeDTO) {
  detailVisible.value = true;
  detailLoading.value = true;
  try {
    const { data, error } = await fetchSchemeDetail(row.schemeId);
    if (!error && data) {
      schemeDetail.value = data;
    }
  } finally {
    detailLoading.value = false;
  }
}

const columns: DataTableColumns<SchemeDTO> = [
  { key: 'schemeCode', title: '方案编号', align: 'center', width: 120, ellipsis: { tooltip: true } },
  { key: 'schemeTitle', title: '方案标题', align: 'left', minWidth: 160, ellipsis: { tooltip: true } },
  { key: 'userName', title: '用户', align: 'center', width: 100 },
  { key: 'lotteryTypeName', title: '彩种', align: 'center', width: 90 },
  {
    key: 'schemeStatus',
    title: '方案状态',
    align: 'center',
    width: 90,
    render: row => {
      const s = schemeStatusMap[row.schemeStatus] || { label: row.schemeStatusName, type: 'default' };
      return h(NTag, { type: s.type, size: 'small', bordered: false }, { default: () => s.label });
    }
  },
  {
    key: 'winStatus',
    title: '中奖状态',
    align: 'center',
    width: 90,
    render: row => {
      const s = winStatusMap[row.winStatus] || { label: '未知', type: 'default' };
      return h(NTag, { type: s.type, size: 'small', bordered: false }, { default: () => s.label });
    }
  },
  {
    key: 'totalAmount',
    title: '方案金额',
    align: 'right',
    width: 100,
    sorter: (a, b) => a.totalAmount - b.totalAmount,
    render: row => `${row.totalAmount.toLocaleString()} 币`
  },
  {
    key: 'bonusAmount',
    title: '奖金',
    align: 'right',
    width: 100,
    sorter: (a, b) => a.bonusAmount - b.bonusAmount,
    render: row => row.bonusAmount > 0 ? h('span', { class: 'text-success font-bold' }, `${row.bonusAmount.toLocaleString()} 币`) : '-'
  },
  { key: 'betCount', title: '注数', align: 'center', width: 70 },
  { key: 'totalFollowers', title: '跟单', align: 'center', width: 70, sorter: (a, b) => a.totalFollowers - b.totalFollowers },
  {
    key: 'createTime',
    title: '创建时间',
    align: 'center',
    width: 170,
    sorter: 'default',
    render: row => row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-'
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 80,
    fixed: 'right',
    render: row =>
      h(NButton, { size: 'small', type: 'primary', ghost: true, onClick: () => handleView(row) }, { default: () => '查看' })
  }
];

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard :bordered="false" class="card-wrapper">
        <NForm label-placement="left" :show-feedback="false" inline>
          <NFormItem label="彩种">
            <NSelect v-model:value="searchForm.lotteryTypeId" placeholder="全部" clearable :options="lotteryOptions" style="width: 130px" />
          </NFormItem>
          <NFormItem label="方案状态">
            <NSelect
              v-model:value="searchForm.schemeStatus"
              placeholder="全部"
              clearable
              :options="[
                { label: '待支付', value: 1 },
                { label: '待开奖', value: 2 },
                { label: '已中奖', value: 3 },
                { label: '未中奖', value: 4 },
                { label: '已撤单', value: 5 }
              ]"
              style="width: 130px"
            />
          </NFormItem>
          <NFormItem label="中奖状态">
            <NSelect
              v-model:value="searchForm.winStatus"
              placeholder="全部"
              clearable
              :options="[
                { label: '未开奖', value: 0 },
                { label: '未中奖', value: 1 },
                { label: '已中奖', value: 2 }
              ]"
              style="width: 130px"
            />
          </NFormItem>
          <NFormItem label="关键词">
            <NInput v-model:value="searchForm.keyword" placeholder="方案标题/编号" clearable style="width: 180px" />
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

      <NCard :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="schemeList"
          :loading="loading"
          size="small"
          :row-key="row => row.schemeId"
          :scroll-x="1400"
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

    <!-- 方案详情抽屉 -->
    <NDrawer v-model:show="detailVisible" :width="600" placement="right">
      <NDrawerContent title="方案详情" closable>
        <NSpin :show="detailLoading">
          <NDescriptions v-if="schemeDetail" label-placement="left" bordered :column="2">
            <NDescriptionsItem label="方案编号">{{ schemeDetail.schemeCode }}</NDescriptionsItem>
            <NDescriptionsItem label="方案标题">{{ schemeDetail.schemeTitle }}</NDescriptionsItem>
            <NDescriptionsItem label="用户">{{ schemeDetail.userName }}</NDescriptionsItem>
            <NDescriptionsItem label="昵称">{{ schemeDetail.nickName }}</NDescriptionsItem>
            <NDescriptionsItem label="彩种">{{ schemeDetail.lotteryTypeName }}</NDescriptionsItem>
            <NDescriptionsItem label="玩法">{{ schemeDetail.playMethodName || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="方案状态">
              <NTag :type="schemeStatusMap[schemeDetail.schemeStatus]?.type || 'default'" size="small" :bordered="false">
                {{ schemeDetail.schemeStatusName }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="中奖状态">
              <NTag :type="winStatusMap[schemeDetail.winStatus]?.type || 'default'" size="small" :bordered="false">
                {{ schemeDetail.winStatusName }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="方案金额">{{ schemeDetail.totalAmount.toLocaleString() }} 币</NDescriptionsItem>
            <NDescriptionsItem label="注数">{{ schemeDetail.betCount }}</NDescriptionsItem>
            <NDescriptionsItem label="倍数">{{ schemeDetail.betMultiple }}</NDescriptionsItem>
            <NDescriptionsItem label="单价">{{ schemeDetail.unitPrice }} 币</NDescriptionsItem>
            <NDescriptionsItem label="奖金">{{ schemeDetail.bonusAmount > 0 ? `${schemeDetail.bonusAmount.toLocaleString()} 币` : '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="跟单数">{{ schemeDetail.totalFollowers }}</NDescriptionsItem>
            <NDescriptionsItem label="跟单金额">{{ schemeDetail.totalFollowAmount.toLocaleString() }} 币</NDescriptionsItem>
            <NDescriptionsItem label="是否缩水">
              <NTag :type="schemeDetail.isShrink ? 'success' : 'default'" size="small" :bordered="false">
                {{ schemeDetail.isShrink ? '是' : '否' }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="是否公开">
              <NTag :type="schemeDetail.isPublic ? 'success' : 'default'" size="small" :bordered="false">
                {{ schemeDetail.isPublic ? '是' : '否' }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="创建时间">{{ schemeDetail.createTime ? new Date(schemeDetail.createTime).toLocaleString('zh-CN') : '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="开奖时间">{{ schemeDetail.drawTime ? new Date(schemeDetail.drawTime).toLocaleString('zh-CN') : '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="投注内容" :span="2">
              <div class="break-all text-13px">{{ schemeDetail.betContent || '-' }}</div>
            </NDescriptionsItem>
            <NDescriptionsItem v-if="schemeDetail.shrinkFilters" label="缩水条件" :span="2">
              <div class="break-all text-13px">{{ schemeDetail.shrinkFilters }}</div>
            </NDescriptionsItem>
            <NDescriptionsItem v-if="schemeDetail.drawNumbers" label="开奖号码" :span="2">
              <div class="break-all text-13px font-bold text-success">{{ schemeDetail.drawNumbers }}</div>
            </NDescriptionsItem>
          </NDescriptions>
          <NEmpty v-else description="暂无数据" />
        </NSpin>
      </NDrawerContent>
    </NDrawer>
  </div>
</template>

<style scoped></style>
