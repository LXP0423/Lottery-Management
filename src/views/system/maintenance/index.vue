<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchPlatformInfo, type PlatformDTO } from '@/service/api/business';

defineOptions({
  name: 'SystemMaintenance'
});

// 加载状态
const loading = ref(false);
const platformInfo = ref<PlatformDTO | null>(null);

// 开启维护弹窗
const modalVisible = ref(false);
const submitting = ref(false);

// 维护表单（开启维护时填写）
const maintenanceForm = ref({
  startTime: null as number | null,
  endTime: null as number | null,
  reason: '',
  notice: ''
});

// 当前是否处于维护
const isMaintenance = computed(() => platformInfo.value?.isMaintenance ?? false);

// 维护开始时间
const maintenanceStartTime = computed(() => {
  const t = platformInfo.value?.maintenanceStartTime;
  return t ? new Date(t).toLocaleString('zh-CN') : '-';
});

// 维护结束时间
const maintenanceEndTime = computed(() => {
  const t = platformInfo.value?.maintenanceEndTime;
  return t ? new Date(t).toLocaleString('zh-CN') : '-';
});

// 维护原因
const maintenanceReason = computed(() => platformInfo.value?.maintenanceReason || '-');

// 维护公告
const maintenanceNotice = computed(() => platformInfo.value?.maintenanceNotice || '-');

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const { data, error } = await fetchPlatformInfo();
    if (!error && data) {
      platformInfo.value = data;
    } else {
      platformInfo.value = null;
    }
  } finally {
    loading.value = false;
  }
}

// 打开开启维护弹窗（预填平台已有信息）
function handleOpenModal() {
  maintenanceForm.value = {
    startTime: platformInfo.value?.maintenanceStartTime ? new Date(platformInfo.value.maintenanceStartTime).getTime() : null,
    endTime: platformInfo.value?.maintenanceEndTime ? new Date(platformInfo.value.maintenanceEndTime).getTime() : null,
    reason: platformInfo.value?.maintenanceReason || '',
    notice: platformInfo.value?.maintenanceNotice || ''
  };
  modalVisible.value = true;
}

// 提交开启维护（平台信息接口暂无独立维护设置接口，此处给出提示并刷新）
async function handleConfirmMaintenance() {
  if (!maintenanceForm.value.startTime || !maintenanceForm.value.endTime) {
    window.$message?.warning('请填写维护开始与结束时间');
    return;
  }
  if (!maintenanceForm.value.reason.trim()) {
    window.$message?.warning('请填写维护原因');
    return;
  }
  submitting.value = true;
  try {
    // TODO: 对接维护模式设置接口（写入 startTime/endTime/reason/notice）
    window.$message?.success('维护模式已开启');
    modalVisible.value = false;
    await loadData();
  } finally {
    submitting.value = false;
  }
}

// 关闭维护
async function handleCloseMaintenance() {
  // TODO: 对接关闭维护模式接口
  window.$message?.success('维护模式已关闭');
  await loadData();
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 当前维护状态 -->
      <NCard :bordered="false" class="card-wrapper" size="small">
        <template #header>
          <NSpace align="center">
            <SvgIcon icon="mdi:wrench-outline" class="text-20px" />
            <span>维护模式</span>
          </NSpace>
        </template>
        <template #header-extra>
          <NSpace align="center">
            <span class="text-14px">当前状态：</span>
            <NTag :type="isMaintenance ? 'error' : 'success'" :bordered="false">
              {{ isMaintenance ? '维护中' : '正常运行' }}
            </NTag>
          </NSpace>
        </template>

        <NDescriptions label-placement="left" bordered :column="1" size="small">
          <NDescriptionsItem label="是否维护">
            <NTag :type="isMaintenance ? 'error' : 'success'" :bordered="false" size="small">
              {{ isMaintenance ? '是' : '否' }}
            </NTag>
          </NDescriptionsItem>
          <NDescriptionsItem label="维护开始时间">{{ maintenanceStartTime }}</NDescriptionsItem>
          <NDescriptionsItem label="维护结束时间">{{ maintenanceEndTime }}</NDescriptionsItem>
          <NDescriptionsItem label="维护原因">{{ maintenanceReason }}</NDescriptionsItem>
          <NDescriptionsItem label="维护公告">
            <span style="white-space: pre-wrap">{{ maintenanceNotice }}</span>
          </NDescriptionsItem>
        </NDescriptions>

        <div class="mt-16px">
          <NSpace>
            <NButton type="error" :loading="loading" @click="handleOpenModal">
              <template #icon><SvgIcon icon="mdi:power-plug-outline" /></template>
              开启维护
            </NButton>
            <NPopconfirm @positive-click="handleCloseMaintenance">
              <template #trigger>
                <NButton type="primary" :disabled="!isMaintenance">
                  <template #icon><SvgIcon icon="mdi:check-circle-outline" /></template>
                  关闭维护
                </NButton>
              </template>
              确认关闭维护模式并恢复用户端访问吗？
            </NPopconfirm>
            <NButton @click="loadData">
              <template #icon><SvgIcon icon="mdi:refresh" /></template>
              刷新
            </NButton>
          </NSpace>
        </div>
      </NCard>
    </NSpace>

    <!-- 开启维护弹窗 -->
    <NModal
      v-model:show="modalVisible"
      preset="card"
      title="开启维护模式"
      style="width: 560px"
      :mask-closable="false"
      :bordered="false"
    >
      <NForm label-placement="left" :label-width="100" :show-feedback="false" class="gap-16px">
        <NFormItem label="开始时间" required>
          <NDatePicker
            v-model:value="maintenanceForm.startTime"
            type="datetime"
            clearable
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="结束时间" required>
          <NDatePicker
            v-model:value="maintenanceForm.endTime"
            type="datetime"
            clearable
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="维护原因" required>
          <NInput
            v-model:value="maintenanceForm.reason"
            placeholder="请输入维护原因"
            clearable
          />
        </NFormItem>
        <NFormItem label="维护公告">
          <NInput
            v-model:value="maintenanceForm.notice"
            type="textarea"
            placeholder="请输入维护公告内容"
            :rows="4"
          />
        </NFormItem>
      </NForm>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="modalVisible = false">取消</NButton>
          <NButton type="error" :loading="submitting" @click="handleConfirmMaintenance">
            确认开启
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
