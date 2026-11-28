<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { fetchSportCollectionSettings, saveSportCollectionSettings } from '@/service/api/business';
import type { SportCollectionModule, SportCollectionSettings, SportCollectionSource } from '@/service/api/business';

defineOptions({ name: 'MatchDatasource' });

const labels: Record<SportCollectionSource, string> = {
  sporttery: '竞彩网',
  '500': '500彩票网',
  paused: '停用'
};
const sports = [
  { key: 'football', label: '足球', icon: 'mdi:soccer' },
  { key: 'basketball', label: '篮球', icon: 'mdi:basketball' }
] as const;

const config = ref<SportCollectionSettings>();
const draft = ref<Record<string, SportCollectionSource>>({});
const loading = ref(true);
const saving = ref(false);

const changes = computed(
  () => config.value?.modules.filter(module => draft.value[module.key] !== module.source).length ?? 0
);
const atDefault = computed(
  () => config.value?.modules.every(module => draft.value[module.key] === defaultFor(module)) ?? true
);
const updatedAt = computed(() => {
  const time = config.value?.updatedAt;
  return time
    ? new Intl.DateTimeFormat('zh-CN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Shanghai' }).format(
        new Date(time)
      )
    : '';
});

function defaultFor(module: SportCollectionModule): SportCollectionSource {
  const preferred = module.defaultSource ?? (module.availableSources.includes('sporttery') ? 'sporttery' : 'paused');
  return module.availableSources.includes(preferred) ? preferred : module.source;
}

function sourceOptions(module: SportCollectionModule) {
  const options = module.availableSources.map(source => ({ label: labels[source], value: source, disabled: false }));
  if (!module.availableSources.includes(module.source)) {
    options.unshift({ label: `${labels[module.source]}（未就绪）`, value: module.source, disabled: true });
  }
  return options;
}

function apply(data: SportCollectionSettings) {
  config.value = data;
  discard();
}

function discard() {
  draft.value = Object.fromEntries(config.value?.modules.map(module => [module.key, module.source]) ?? []);
}

function restoreDefaults() {
  draft.value = Object.fromEntries(config.value?.modules.map(module => [module.key, defaultFor(module)]) ?? []);
}

async function load() {
  loading.value = true;
  try {
    const unsaved =
      config.value?.modules
        .filter(module => draft.value[module.key] !== module.source)
        .map(module => [module.key, draft.value[module.key]] as const) ?? [];
    const { data, error } = await fetchSportCollectionSettings();
    if (!error && data) {
      apply(data);
      for (const [key, source] of unsaved) {
        if (data.modules.find(module => module.key === key)?.availableSources.includes(source))
          draft.value[key] = source;
      }
    }
  } finally {
    loading.value = false;
  }
}

async function save() {
  if (!config.value || changes.value === 0 || saving.value) return;
  saving.value = true;
  try {
    const { data, error } = await saveSportCollectionSettings(config.value.version, { ...draft.value });
    if (!error && data) {
      apply(data);
      window.$message?.success('采集来源已保存');
    }
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard class="card-wrapper" :bordered="false">
        <NFlex align="center" justify="space-between" :size="16">
          <div>
            <NH2 class="!mb-6px !mt-0">竞彩数据采集</NH2>
            <NText depth="2">每个模块选择一个来源。保存后，下次采集按新配置执行。</NText>
          </div>
          <NButton :loading="loading" :disabled="saving" @click="load">
            <template #icon><SvgIcon icon="mdi:refresh" /></template>
            刷新配置
          </NButton>
        </NFlex>
      </NCard>

      <NCard v-if="loading && !config" class="card-wrapper" :bordered="false">
        <NSkeleton text :repeat="5" />
      </NCard>
      <NCard v-else-if="!config" class="card-wrapper" :bordered="false">
        <NResult status="error" title="采集配置读取失败" description="刷新后可重新读取当前来源。">
          <template #footer><NButton @click="load">重试</NButton></template>
        </NResult>
      </NCard>
      <template v-else>
        <NAlert type="info" :show-icon="true">已配置的模块默认使用竞彩网。开售与单关许可由竞彩网确认。</NAlert>

        <NGrid cols="1 l:2" responsive="screen" :x-gap="16" :y-gap="16">
          <NGridItem v-for="sport in sports" :key="sport.key">
            <NCard class="card-wrapper h-full" :bordered="false">
              <template #header>
                <NFlex align="center" :size="8">
                  <SvgIcon :icon="sport.icon" class="text-20px" />
                  {{ sport.label }}
                </NFlex>
              </template>
              <NList :show-divider="true">
                <NListItem v-for="module in config.modules.filter(item => item.sport === sport.key)" :key="module.key">
                  <NFlex align="center" justify="space-between" :size="12">
                    <NSpace vertical :size="4">
                      <NText strong>{{ module.name }}</NText>
                      <NText depth="3" class="text-12px">
                        {{ module.schedule
                        }}{{ draft[module.key] !== module.source ? ' · 当前 ' + labels[module.source] : '' }}
                      </NText>
                    </NSpace>
                    <NFlex align="center" :size="8">
                      <NTag v-if="draft[module.key] !== module.source" size="small" type="warning" :bordered="false">
                        待保存
                      </NTag>
                      <NSelect
                        v-model:value="draft[module.key]"
                        class="w-138px"
                        :aria-label="sport.label + module.name + '来源'"
                        :options="sourceOptions(module)"
                        :disabled="saving || loading"
                      />
                    </NFlex>
                  </NFlex>
                </NListItem>
              </NList>
            </NCard>
          </NGridItem>
        </NGrid>

        <NCard class="card-wrapper" size="small" :bordered="false">
          <NFlex align="center" justify="space-between" :size="12">
            <NText depth="2" aria-live="polite">
              {{ changes ? changes + ' 个模块待保存' : updatedAt ? '保存于 ' + updatedAt : '正在使用默认配置' }}
            </NText>
            <NFlex :size="8">
              <NButton :disabled="atDefault || saving || loading" @click="restoreDefaults">恢复默认</NButton>
              <NButton v-if="changes" :disabled="saving" @click="discard">撤销更改</NButton>
              <NButton type="primary" :disabled="changes === 0 || loading" :loading="saving" @click="save">
                保存来源
              </NButton>
            </NFlex>
          </NFlex>
        </NCard>
      </template>
    </NSpace>
  </div>
</template>
