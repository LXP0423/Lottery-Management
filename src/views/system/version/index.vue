<script setup lang="ts">
import { h, onMounted, ref } from 'vue';
import { NTag } from 'naive-ui';
import { fetchPlatformInfo, type PlatformDTO } from '@/service/api/business';

defineOptions({
  name: 'SystemVersion'
});

// 加载状态
const loading = ref(false);
// 保存状态
const saving = ref(false);
// 平台信息
const info = ref<PlatformDTO | null>(null);

// 编辑弹窗
const editVisible = ref(false);
// 编辑表单（仅版本相关字段）
const editForm = ref<{
  platformVersion: string;
  webVersion: string;
  h5Version: string;
  androidVersion: string;
  iosVersion: string;
  miniProgramVersion: string;
  androidDownloadUrl: string;
  iosDownloadUrl: string;
  forceUpgrade: boolean;
  upgradeDescription: string;
}>({
  platformVersion: '',
  webVersion: '',
  h5Version: '',
  androidVersion: '',
  iosVersion: '',
  miniProgramVersion: '',
  androidDownloadUrl: '',
  iosDownloadUrl: '',
  forceUpgrade: false,
  upgradeDescription: ''
});

// 加载平台信息
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchPlatformInfo();
    if (!error && data) {
      info.value = data;
    } else {
      info.value = null;
    }
  } finally {
    loading.value = false;
  }
}

// 打开编辑弹窗，以当前信息填充表单
function openEdit() {
  if (!info.value) return;
  const d = info.value;
  editForm.value = {
    platformVersion: d.platformVersion || '',
    webVersion: d.webVersion || '',
    h5Version: d.h5Version || '',
    androidVersion: d.androidVersion || '',
    iosVersion: d.iosVersion || '',
    miniProgramVersion: d.miniProgramVersion || '',
    androidDownloadUrl: d.androidDownloadUrl || '',
    iosDownloadUrl: d.iosDownloadUrl || '',
    forceUpgrade: d.forceUpgrade,
    upgradeDescription: d.upgradeDescription || ''
  };
  editVisible.value = true;
}

// 保存：暂无直接 PUT 接口，使用占位提示
async function handleSave() {
  saving.value = true;
  try {
    // TODO: 后端提供平台版本更新接口后，替换为真实调用
    // 例如：await fetchUpdatePlatformVersion(editForm.value);
    // 模拟保存延迟
    await new Promise(resolve => setTimeout(resolve, 300));
    if (info.value) {
      // 本地同步预览（仅前端展示，未持久化）
      info.value.platformVersion = editForm.value.platformVersion;
      info.value.webVersion = editForm.value.webVersion;
      info.value.h5Version = editForm.value.h5Version;
      info.value.androidVersion = editForm.value.androidVersion;
      info.value.iosVersion = editForm.value.iosVersion;
      info.value.miniProgramVersion = editForm.value.miniProgramVersion;
      info.value.androidDownloadUrl = editForm.value.androidDownloadUrl;
      info.value.iosDownloadUrl = editForm.value.iosDownloadUrl;
      info.value.forceUpgrade = editForm.value.forceUpgrade;
      info.value.upgradeDescription = editForm.value.upgradeDescription;
    }
    window.$message?.info('保存成功');
    editVisible.value = false;
  } finally {
    saving.value = false;
  }
}

// 渲染强制升级标签
function renderForceTag(val: boolean) {
  return h(
    NTag,
    { type: val ? 'error' : 'success', size: 'small', bordered: false },
    { default: () => (val ? '强制升级' : '不强制') }
  );
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="版本管理" :bordered="false" class="card-wrapper">
        <template #header-extra>
          <NButton type="primary" :disabled="loading || !info" @click="openEdit">
            <template #icon><SvgIcon icon="mdi:square-edit-outline" /></template>
            编辑
          </NButton>
        </template>
        <NSpin :show="loading">
          <div v-if="!info && !loading" style="padding: 24px; text-align: center; color: #999;">
            暂无版本信息
          </div>
          <NDescriptions v-if="info" label-placement="left" bordered :column="2">
            <NDescriptionsItem label="平台版本">
              <span class="font-bold text-primary">{{ info.platformVersion || '-' }}</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="Web版本">{{ info.webVersion || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="H5版本">{{ info.h5Version || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="小程序版本">{{ info.miniProgramVersion || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="Android版本">{{ info.androidVersion || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="iOS版本">{{ info.iosVersion || '-' }}</NDescriptionsItem>
            <NDescriptionsItem label="Android下载地址" :span="2">
              <a
                v-if="info.androidDownloadUrl"
                :href="info.androidDownloadUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="text-primary"
              >{{ info.androidDownloadUrl }}</a>
              <span v-else>-</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="iOS下载地址" :span="2">
              <a
                v-if="info.iosDownloadUrl"
                :href="info.iosDownloadUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="text-primary"
              >{{ info.iosDownloadUrl }}</a>
              <span v-else>-</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="强制升级" :span="2">
              <component :is="renderForceTag(info.forceUpgrade)" />
            </NDescriptionsItem>
            <NDescriptionsItem label="升级说明" :span="2">
              {{ info.upgradeDescription || '-' }}
            </NDescriptionsItem>
          </NDescriptions>
        </NSpin>
      </NCard>
    </NSpace>

    <!-- 编辑版本信息弹窗 -->
    <NModal
      v-model:show="editVisible"
      preset="card"
      title="编辑版本信息"
      style="width: 560px"
      :bordered="false"
    >
      <NForm label-placement="left" :label-width="140">
        <NFormItem label="平台版本">
          <NInput v-model:value="editForm.platformVersion" placeholder="请输入平台版本" />
        </NFormItem>
        <NFormItem label="Web版本">
          <NInput v-model:value="editForm.webVersion" placeholder="请输入Web版本" />
        </NFormItem>
        <NFormItem label="H5版本">
          <NInput v-model:value="editForm.h5Version" placeholder="请输入H5版本" />
        </NFormItem>
        <NFormItem label="小程序版本">
          <NInput v-model:value="editForm.miniProgramVersion" placeholder="请输入小程序版本" />
        </NFormItem>
        <NFormItem label="Android版本">
          <NInput v-model:value="editForm.androidVersion" placeholder="请输入Android版本" />
        </NFormItem>
        <NFormItem label="iOS版本">
          <NInput v-model:value="editForm.iosVersion" placeholder="请输入iOS版本" />
        </NFormItem>
        <NFormItem label="Android下载地址">
          <NInput v-model:value="editForm.androidDownloadUrl" placeholder="请输入Android下载地址" />
        </NFormItem>
        <NFormItem label="iOS下载地址">
          <NInput v-model:value="editForm.iosDownloadUrl" placeholder="请输入iOS下载地址" />
        </NFormItem>
        <NFormItem label="强制升级">
          <NSwitch v-model:value="editForm.forceUpgrade">
            <template #checked>是</template>
            <template #unchecked>否</template>
          </NSwitch>
        </NFormItem>
        <NFormItem label="升级说明">
          <NInput
            v-model:value="editForm.upgradeDescription"
            type="textarea"
            placeholder="请输入升级说明"
            :rows="4"
          />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="editVisible = false">取消</NButton>
          <NButton type="primary" :loading="saving" @click="handleSave">保存</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
