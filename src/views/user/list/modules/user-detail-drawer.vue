<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { fetchUserDetail } from '@/service/api/business';
import type { UserDetailDTO, UserDTO } from '@/service/api/business';

defineOptions({
  name: 'UserDetailDrawer'
});

interface Props {
  /** 当前查看的用户行数据 */
  rowData?: UserDTO | null;
}

const props = defineProps<Props>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const loading = ref(false);
const detail = ref<UserDetailDTO | null>(null);

// 性别映射
const genderMap: Record<number, string> = {
  1: '男',
  2: '女'
};

// 用户状态映射
const statusMap: Record<number, string> = {
  1: '正常',
  2: '冻结',
  3: '禁用'
};

// 权限级别映射
const permissionLevelMap: Record<number, string> = {
  1: '普通用户',
  2: 'VIP',
  3: '店长',
  4: '代理',
  5: '管理员',
  6: '超级管理员'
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
    userName: detail.value.userName ?? '',
    nickName: detail.value.nickName ?? '',
    realName: detail.value.realName ?? '',
    gender: detail.value.gender ?? null,
    mobile: detail.value.mobile ?? '',
    email: detail.value.email ?? '',
    permissionLevel: detail.value.permissionLevel ?? null,
    status: detail.value.status ?? null,
    serviceBalance: detail.value.serviceBalance != null ? `${formatMoney(detail.value.serviceBalance)} 币` : '',
    frozenBalance: detail.value.frozenBalance != null ? `${formatMoney(detail.value.frozenBalance)} 币` : '',
    commissionBalance: detail.value.commissionBalance != null ? `${formatMoney(detail.value.commissionBalance)} 币` : '',
    rolesName: detail.value.rolesName ?? '',
    createdTime: formatTime(detail.value.createdTime),
    lastLoginTime: formatTime(detail.value.lastLoginTime),
    userLevels: detail.value.userLevels ?? '',
    multipleDevicePolicyName: detail.value.multipleDevicePolicyName ?? '',
    isVerified: detail.value.isVerified ?? false,
    remark: detail.value.remark ?? ''
  };
});

async function loadDetail() {
  if (!props.rowData) return;
  loading.value = true;
  detail.value = null;
  try {
    const { data, error } = await fetchUserDetail(props.rowData.userGuid);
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
    <NDrawerContent title="用户详情" :native-scrollbar="false" closable>
      <NSpin :show="loading">
        <NForm v-if="model" :model="model" label-placement="left" :label-width="100">
          <NFormItem label="用户名">
            <NInput :value="model.userName || '-'" readonly />
          </NFormItem>
          <NFormItem label="昵称">
            <NInput :value="model.nickName || '-'" readonly />
          </NFormItem>
          <NFormItem label="真实姓名">
            <NInput :value="model.realName || '-'" readonly />
          </NFormItem>
          <NFormItem label="性别">
            <NInput :value="genderMap[model.gender] || detail?.genderName || '-'" readonly />
          </NFormItem>
          <NFormItem label="手机号">
            <NInput :value="model.mobile || '-'" readonly />
          </NFormItem>
          <NFormItem label="邮箱">
            <NInput :value="model.email || '-'" readonly />
          </NFormItem>
          <NFormItem label="权限级别">
            <NInput :value="permissionLevelMap[model.permissionLevel] || '-'" readonly />
          </NFormItem>
          <NFormItem label="状态">
            <NInput :value="statusMap[model.status] || detail?.statusName || '-'" readonly />
          </NFormItem>
          <NFormItem label="智币余额">
            <NInput :value="model.serviceBalance || '-'" readonly />
          </NFormItem>
          <NFormItem label="冻结余额">
            <NInput :value="model.frozenBalance || '-'" readonly />
          </NFormItem>
          <NFormItem label="佣金余额">
            <NInput :value="model.commissionBalance || '-'" readonly />
          </NFormItem>
          <NFormItem label="角色">
            <NInput :value="model.rolesName || '-'" readonly />
          </NFormItem>
          <NFormItem label="注册时间">
            <NInput :value="model.createdTime || '-'" readonly />
          </NFormItem>
          <NFormItem label="最后登录">
            <NInput :value="model.lastLoginTime || '-'" readonly />
          </NFormItem>
          <NFormItem label="用户等级">
            <NInput :value="model.userLevels || '-'" readonly />
          </NFormItem>
          <NFormItem label="多设备策略">
            <NInput :value="model.multipleDevicePolicyName || '-'" readonly />
          </NFormItem>
          <NFormItem label="是否认证">
            <NInput :value="model.isVerified ? '是' : '否'" readonly />
          </NFormItem>
          <NFormItem label="备注">
            <NInput :value="model.remark || '-'" type="textarea" :rows="3" readonly />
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
