<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { fetchSchemeDetail } from '@/service/api/business';
import type { SchemeDetailDTO, SchemeDTO } from '@/service/api/business';

defineOptions({
  name: 'SchemeDetailDrawer'
});

interface Props {
  /** 当前查看的方案行数据 */
  rowData?: SchemeDTO | null;
}

const props = defineProps<Props>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const loading = ref(false);
const detail = ref<SchemeDetailDTO | null>(null);

// 方案状态映射
const schemeStatusMap: Record<number, string> = {
  1: '待支付',
  2: '待开奖',
  3: '已中奖',
  4: '未中奖',
  5: '已撤单'
};

// 中奖状态映射
const winStatusMap: Record<number, string> = {
  0: '未开奖',
  1: '未中奖',
  2: '已中奖'
};

/** 格式化金额 */
function formatMoney(amount: number) {
  return amount.toLocaleString();
}

/** 格式化时间 */
function formatTime(time: string | null) {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

/** 展示用的模型数据 */
const model = computed(() => {
  if (!detail.value) return null;
  return {
    schemeCode: detail.value.schemeCode ?? '',
    schemeTitle: detail.value.schemeTitle ?? '',
    userName: detail.value.userName ?? '',
    nickName: detail.value.nickName ?? '',
    lotteryTypeName: detail.value.lotteryTypeName ?? '',
    playMethodName: detail.value.playMethodName ?? '',
    schemeStatus: detail.value.schemeStatus ?? null,
    winStatus: detail.value.winStatus ?? null,
    totalAmount: detail.value.totalAmount != null ? `${formatMoney(detail.value.totalAmount)} 币` : '',
    betCount: detail.value.betCount != null ? String(detail.value.betCount) : '',
    betMultiple: detail.value.betMultiple != null ? String(detail.value.betMultiple) : '',
    unitPrice: detail.value.unitPrice != null ? `${detail.value.unitPrice} 币` : '',
    bonusAmount: detail.value.bonusAmount > 0 ? `${formatMoney(detail.value.bonusAmount)} 币` : '',
    totalFollowers: detail.value.totalFollowers != null ? String(detail.value.totalFollowers) : '',
    totalFollowAmount: detail.value.totalFollowAmount != null ? `${formatMoney(detail.value.totalFollowAmount)} 币` : '',
    isShrink: detail.value.isShrink ?? false,
    isPublic: detail.value.isPublic ?? false,
    createTime: formatTime(detail.value.createTime),
    drawTime: formatTime(detail.value.drawTime),
    betContent: detail.value.betContent ?? '',
    shrinkFilters: detail.value.shrinkFilters ?? '',
    drawNumbers: detail.value.drawNumbers ?? ''
  };
});

async function loadDetail() {
  if (!props.rowData) return;
  loading.value = true;
  detail.value = null;
  try {
    const { data, error } = await fetchSchemeDetail(props.rowData.schemeId);
    if (!error && data) {
      detail.value = data;
    }
  } finally {
    loading.value = false;
  }
}

function closeDrawer() {
  visible.value = false;
}

watch(visible, () => {
  if (visible.value) {
    loadDetail();
  } else {
    detail.value = null;
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" display-directive="show" :width="400">
    <NDrawerContent title="方案详情" :native-scrollbar="false" closable>
      <NSpin :show="loading">
        <NForm v-if="model" :model="model" label-placement="left" :label-width="100">
          <NFormItem label="方案编号">
            <NInput :value="model.schemeCode || '-'" readonly />
          </NFormItem>
          <NFormItem label="方案标题">
            <NInput :value="model.schemeTitle || '-'" readonly />
          </NFormItem>
          <NFormItem label="用户">
            <NInput :value="model.userName || '-'" readonly />
          </NFormItem>
          <NFormItem label="昵称">
            <NInput :value="model.nickName || '-'" readonly />
          </NFormItem>
          <NFormItem label="彩种">
            <NInput :value="model.lotteryTypeName || '-'" readonly />
          </NFormItem>
          <NFormItem label="玩法">
            <NInput :value="model.playMethodName || '-'" readonly />
          </NFormItem>
          <NFormItem label="方案状态">
            <NInput :value="schemeStatusMap[model.schemeStatus] || detail?.schemeStatusName || '-'" readonly />
          </NFormItem>
          <NFormItem label="中奖状态">
            <NInput :value="winStatusMap[model.winStatus] || detail?.winStatusName || '-'" readonly />
          </NFormItem>
          <NFormItem label="方案金额">
            <NInput :value="model.totalAmount || '-'" readonly />
          </NFormItem>
          <NFormItem label="注数">
            <NInput :value="model.betCount || '-'" readonly />
          </NFormItem>
          <NFormItem label="倍数">
            <NInput :value="model.betMultiple || '-'" readonly />
          </NFormItem>
          <NFormItem label="单价">
            <NInput :value="model.unitPrice || '-'" readonly />
          </NFormItem>
          <NFormItem label="奖金">
            <NInput :value="model.bonusAmount || '-'" readonly />
          </NFormItem>
          <NFormItem label="跟单数">
            <NInput :value="model.totalFollowers || '-'" readonly />
          </NFormItem>
          <NFormItem label="跟单金额">
            <NInput :value="model.totalFollowAmount || '-'" readonly />
          </NFormItem>
          <NFormItem label="是否缩水">
            <NInput :value="model.isShrink ? '是' : '否'" readonly />
          </NFormItem>
          <NFormItem label="是否公开">
            <NInput :value="model.isPublic ? '是' : '否'" readonly />
          </NFormItem>
          <NFormItem label="创建时间">
            <NInput :value="model.createTime || '-'" readonly />
          </NFormItem>
          <NFormItem label="开奖时间">
            <NInput :value="model.drawTime || '-'" readonly />
          </NFormItem>
          <NFormItem label="投注内容">
            <NInput :value="model.betContent || '-'" type="textarea" :rows="3" readonly />
          </NFormItem>
          <NFormItem v-if="model.shrinkFilters" label="缩水条件">
            <NInput :value="model.shrinkFilters || '-'" type="textarea" :rows="3" readonly />
          </NFormItem>
          <NFormItem v-if="model.drawNumbers" label="开奖号码">
            <NInput :value="model.drawNumbers || '-'" type="textarea" :rows="3" readonly />
          </NFormItem>
        </NForm>
        <NEmpty v-else-if="!loading" description="暂无数据" />
      </NSpin>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">关闭</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
