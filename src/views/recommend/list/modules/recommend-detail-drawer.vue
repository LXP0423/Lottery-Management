<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useMessage } from 'naive-ui';
import { fetchRecommendSchemeDetail } from '@/service/api/business';
import type { RecommendSchemeDTO, RecommendSchemeDetailDTO } from '@/service/api/business';

defineOptions({
  name: 'RecommendSchemeDetailDrawer'
});

interface Props {
  visible: boolean;
  operateType?: string;
  rowData?: RecommendSchemeDTO | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void;
}>();

const message = useMessage();

const detail = ref<RecommendSchemeDetailDTO | null>(null);
const loading = ref(false);

const drawerVisible = computed({
  get: () => props.visible,
  set: v => emit('update:visible', v)
});

watch(
  () => props.visible,
  async v => {
    if (v && props.rowData?.recommendId) {
      loading.value = true;
      try {
        const { data, error } = await fetchRecommendSchemeDetail(props.rowData.recommendId);
        if (!error && data) {
          detail.value = data;
        } else {
          message.error('加载详情失败');
          detail.value = null;
        }
      } catch {
        message.error('加载详情失败');
        detail.value = null;
      } finally {
        loading.value = false;
      }
    } else if (!v) {
      detail.value = null;
    }
  }
);

// 号码包渲染 (numbers 是 [{reds:[1,2,3], blues:[]}, ...] 数组)
interface NumberEntry {
  reds: number[];
  blues: number[];
}

const numberEntries = computed<NumberEntry[]>(() => {
  if (!detail.value?.numbers) return [];
  const raw = detail.value.numbers as unknown;
  if (Array.isArray(raw)) {
    return raw as NumberEntry[];
  }
  return [];
});

// 质量评分 + 层级追踪 (从 evidence 解析)
interface Evidence {
  qualityScore?: number;
  layerTraces?: string[];
  elapsedMs?: number;
  mode?: string;
}

const evidence = computed<Evidence>(() => {
  if (!detail.value?.evidence) return {};
  return (detail.value.evidence as Evidence) || {};
});

// 格式化红球号码 (两位数显示)
function formatRed(n: number): string {
  return String(n).padStart(2, '0');
}
</script>

<template>
  <NDrawer v-model:show="drawerVisible" :width="720" placement="right">
    <NDrawerContent title="智选方案详情" :native-scrollbar="false" closable>
      <NSpin :show="loading">
        <div v-if="detail" class="flex-col-stretch gap-16px">
          <!-- 基本信息 -->
          <NCard title="基本信息" size="small" :bordered="false">
            <NDescriptions :column="3" label-placement="left" size="small" bordered>
              <NDescriptionsItem label="推荐ID">{{ detail.recommendId }}</NDescriptionsItem>
              <NDescriptionsItem label="算法">
                <NTag
                  size="small"
                  :bordered="false"
                  :type="detail.generationType === 1 ? 'warning' : (detail.generationType === 2 ? 'success' : 'default')"
                >
                  {{ detail.algorithmName || (detail.generationType === 1 ? '星辰智算' : '全量精选') }}
                </NTag>
              </NDescriptionsItem>
              <NDescriptionsItem label="期号">{{ detail.issueNo }}</NDescriptionsItem>
              <NDescriptionsItem label="档位">{{ detail.tierName }}</NDescriptionsItem>
              <NDescriptionsItem label="注数">{{ detail.betCount }}</NDescriptionsItem>
              <NDescriptionsItem label="价格">{{ detail.price }} 智币</NDescriptionsItem>
              <NDescriptionsItem label="质量评分">
                {{ detail.qualityScore !== null ? detail.qualityScore.toFixed(1) : '-' }}
              </NDescriptionsItem>
              <NDescriptionsItem label="购买次数">{{ detail.purchaseCount }}</NDescriptionsItem>
              <NDescriptionsItem label="生成时间" :span="2">
                {{ detail.generateTime ? new Date(detail.generateTime).toLocaleString('zh-CN', { hour12: false }) : '-' }}
              </NDescriptionsItem>
            </NDescriptions>
          </NCard>

          <!-- 五层流水线追踪 -->
          <NCard v-if="evidence.layerTraces?.length" title="五层流水线追踪" size="small" :bordered="false">
            <div class="flex-col gap-8px">
              <div v-for="(trace, i) in evidence.layerTraces" :key="i" class="text-sm">
                <NTag :type="i < evidence.layerTraces.length - 1 ? 'info' : 'success'" size="small" class="mr-8px">
                  L{{ i + 1 }}
                </NTag>
                {{ trace }}
              </div>
              <div v-if="evidence.mode" class="text-xs text-gray-500 mt-8px">模式: {{ evidence.mode }}</div>
              <div v-if="evidence.elapsedMs" class="text-xs text-gray-500">耗时: {{ evidence.elapsedMs }} ms</div>
            </div>
          </NCard>

          <!-- 号码包 -->
          <NCard :title="`号码包 (${numberEntries.length} 注)`" size="small" :bordered="false">
            <div v-if="numberEntries.length === 0" class="text-center py-16px text-gray-400">暂无号码</div>
            <div v-else class="max-h-400px overflow-auto">
              <div class="flex flex-wrap gap-8px">
                <div
                  v-for="(entry, i) in numberEntries"
                  :key="i"
                  class="flex items-center gap-4px px-8px py-4px bg-gray-50 rounded"
                >
                  <span class="text-xs text-gray-400 w-24px">{{ i + 1 }}</span>
                  <div class="flex gap-2px">
                    <span
                      v-for="r in entry.reds"
                      :key="`r-${i}-${r}`"
                      class="inline-flex items-center justify-center w-24px h-24px rounded-full bg-red-500 text-white text-xs"
                    >
                      {{ formatRed(r) }}
                    </span>
                  </div>
                  <span v-if="entry.blues?.length" class="text-gray-400 mx-2px">+</span>
                  <div v-if="entry.blues?.length" class="flex gap-2px">
                    <span
                      v-for="b in entry.blues"
                      :key="`b-${i}-${b}`"
                      class="inline-flex items-center justify-center w-24px h-24px rounded-full bg-blue-500 text-white text-xs"
                    >
                      {{ formatRed(b) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </NCard>

          <!-- 使用的规则 ID -->
          <NCard v-if="detail.usedRuleIds?.length" :title="`使用的规则 (${detail.usedRuleIds.length} 条)`" size="small" :bordered="false">
            <NSpace>
              <NTag v-for="rid in detail.usedRuleIds" :key="rid" size="small" type="info" :bordered="false">
                {{ rid }}
              </NTag>
            </NSpace>
          </NCard>
        </div>
        <NEmpty v-else description="暂无数据" />
      </NSpin>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
