<script setup lang="ts">
import { computed } from 'vue';
import { type RoleRecord } from './shared';

defineOptions({
  name: 'RolePermissionDrawer'
});

interface Props {
  /** 当前查看的角色行数据 */
  rowData?: RoleRecord | null;
}

const props = defineProps<Props>();

const visible = defineModel<boolean>('visible', {
  default: false
});

/** 展示用的模型数据 */
const model = computed(() => {
  if (!props.rowData) return null;
  return {
    roleName: props.rowData.roleName ?? '',
    roleCode: props.rowData.roleCode ?? '',
    permissionLevel: props.rowData.permissionLevel != null ? `Lv.${props.rowData.permissionLevel}` : '',
    description: props.rowData.description ?? '',
    permissions: props.rowData.permissions ?? [],
    permissionsText: (props.rowData.permissions ?? []).join('、')
  };
});

function closeDrawer() {
  visible.value = false;
}
</script>

<template>
  <NDrawer v-model:show="visible" display-directive="show" :width="400">
    <NDrawerContent title="角色权限" :native-scrollbar="false" closable>
      <NForm v-if="model" :model="model" label-placement="left" :label-width="100">
        <NFormItem label="角色名称">
          <NInput :value="model.roleName || '-'" readonly />
        </NFormItem>
        <NFormItem label="角色代码">
          <NInput :value="model.roleCode || '-'" readonly />
        </NFormItem>
        <NFormItem label="权限级别">
          <NInput :value="model.permissionLevel || '-'" readonly />
        </NFormItem>
        <NFormItem label="描述">
          <NInput :value="model.description || '-'" type="textarea" :rows="3" readonly />
        </NFormItem>
        <NFormItem label="功能权限">
          <NInput :value="model.permissionsText || '-'" type="textarea" :rows="3" readonly />
        </NFormItem>
      </NForm>
      <NEmpty v-else description="暂无数据" />
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">关闭</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
