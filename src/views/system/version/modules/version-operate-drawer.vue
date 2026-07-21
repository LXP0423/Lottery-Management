<script setup lang="ts">
import { ref, watch } from 'vue';
import { useNaiveForm } from '@/hooks/common/form';
import type { VersionEditForm } from './shared';

defineOptions({
  name: 'VersionOperateDrawer'
});

interface Props {
  /** 编辑表单初始值 */
  rowData?: VersionEditForm | null;
}

const props = defineProps<Props>();

interface Emits {
  (e: 'submitted', form: VersionEditForm): void;
}

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const saving = ref(false);

const { formRef, validate, restoreValidation } = useNaiveForm();

const model = ref<VersionEditForm>(createDefaultModel());

function createDefaultModel(): VersionEditForm {
  return {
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
  };
}

function handleInitModel() {
  model.value = createDefaultModel();
  if (props.rowData) {
    Object.assign(model.value, props.rowData);
  }
}

async function handleSubmit() {
  await validate();
  saving.value = true;
  try {
    // TODO: 后端提供平台版本更新接口后，替换为真实调用
    // 例如：await fetchUpdatePlatformVersion(model.value);
    await new Promise(resolve => setTimeout(resolve, 300));
    window.$message?.success('保存成功');
    emit('submitted', { ...model.value });
    visible.value = false;
  } finally {
    saving.value = false;
  }
}

watch(visible, () => {
  if (visible.value) {
    handleInitModel();
    restoreValidation();
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" display-directive="show" :width="480">
    <NDrawerContent title="编辑版本信息" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" label-placement="left" :label-width="120">
        <NFormItem label="平台版本" path="platformVersion">
          <NInput v-model:value="model.platformVersion" placeholder="请输入平台版本" />
        </NFormItem>
        <NFormItem label="Web版本" path="webVersion">
          <NInput v-model:value="model.webVersion" placeholder="请输入Web版本" />
        </NFormItem>
        <NFormItem label="H5版本" path="h5Version">
          <NInput v-model:value="model.h5Version" placeholder="请输入H5版本" />
        </NFormItem>
        <NFormItem label="小程序版本" path="miniProgramVersion">
          <NInput v-model:value="model.miniProgramVersion" placeholder="请输入小程序版本" />
        </NFormItem>
        <NFormItem label="Android版本" path="androidVersion">
          <NInput v-model:value="model.androidVersion" placeholder="请输入Android版本" />
        </NFormItem>
        <NFormItem label="iOS版本" path="iosVersion">
          <NInput v-model:value="model.iosVersion" placeholder="请输入iOS版本" />
        </NFormItem>
        <NFormItem label="Android下载地址" path="androidDownloadUrl">
          <NInput v-model:value="model.androidDownloadUrl" placeholder="请输入Android下载地址" />
        </NFormItem>
        <NFormItem label="iOS下载地址" path="iosDownloadUrl">
          <NInput v-model:value="model.iosDownloadUrl" placeholder="请输入iOS下载地址" />
        </NFormItem>
        <NFormItem label="是否强制升级" path="forceUpgrade">
          <NSwitch v-model:value="model.forceUpgrade">
            <template #checked>是</template>
            <template #unchecked>否</template>
          </NSwitch>
        </NFormItem>
        <NFormItem label="更新说明" path="upgradeDescription">
          <NInput
            v-model:value="model.upgradeDescription"
            type="textarea"
            placeholder="请输入更新说明"
            :rows="4"
          />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="visible = false">取消</NButton>
          <NButton type="primary" :loading="saving" @click="handleSubmit">保存</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
