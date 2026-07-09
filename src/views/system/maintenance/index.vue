<script setup lang="ts">
import { ref } from 'vue';

defineOptions({
  name: 'system_maintenance'
});

const maintenanceEnabled = ref(false);
const form = ref({
  startTime: null as null | number,
  endTime: null as null | number,
  notice: '系统正在进行升级维护，请稍后再来访问，给您带来不便敬请谅解！'
});

function handleSave() {
  window.$message?.success('保存成功');
}
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="维护模式" :bordered="false" size="small">
        <template #header-extra>
          <NSpace align="center">
            <span class="text-14px">当前状态：</span>
            <NTag :type="maintenanceEnabled ? 'error' : 'success'" :bordered="false">
              {{ maintenanceEnabled ? '维护中' : '正常运行' }}
            </NTag>
          </NSpace>
        </template>
        <div class="flex items-center gap-16px py-12px">
          <span class="text-16px font-bold">维护模式开关：</span>
          <NSwitch v-model:value="maintenanceEnabled" size="large">
            <template #checked>开启</template>
            <template #unchecked>关闭</template>
          </NSwitch>
          <span class="text-13px op-60">开启后用户端将显示维护页面</span>
        </div>
      </NCard>

      <NCard title="维护配置" :bordered="false" size="small">
        <NForm label-placement="left" :label-width="120" style="max-width: 640px">
          <NFormItem label="维护开始时间">
            <NDatePicker v-model:value="form.startTime" type="datetime" clearable style="width: 100%" />
          </NFormItem>
          <NFormItem label="维护结束时间">
            <NDatePicker v-model:value="form.endTime" type="datetime" clearable style="width: 100%" />
          </NFormItem>
          <NFormItem label="维护公告">
            <NInput v-model:value="form.notice" type="textarea" placeholder="请输入维护公告内容" :rows="4" />
          </NFormItem>
          <NFormItem label=" ">
            <NButton type="primary" @click="handleSave">保存配置</NButton>
          </NFormItem>
        </NForm>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
