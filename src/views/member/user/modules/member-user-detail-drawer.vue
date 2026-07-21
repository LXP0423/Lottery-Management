<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { fetchUserDetail } from '@/service/api/business';
import type { UserDetailDTO, UserDTO } from '@/service/api/business';

defineOptions({
  name: 'MemberUserDetailDrawer'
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

// 权限级别映射（数字越大等级越高）
const permissionLevelMap: Record<number, string> = {
  0: '普通用户',
  1: '普通会员',
  2: '高级会员',
  3: 'VIP会员',
  9: '管理员'
};

// 会员类型映射（1=数字彩, 2=竞彩）
const memberTypeMap: Record<number, string> = {
  1: '数字彩',
  2: '竞彩'
};

// 用户状态映射
const statusMap: Record<number, string> = {
  1: '正常',
  2: '冻结',
  3: '禁用'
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

/** 根据 permissionLevel 派生会员类型 */
function getMemberType(permissionLevel: number): number | null {
  if (permissionLevel <= 0) return null;
  return permissionLevel % 2 === 0 ? 2 : 1;
}

/** 展示用的模型数据 */
const model = computed(() => {
  if (!detail.value) return null;
  const memberType = getMemberType(detail.value.permissionLevel);
  return {
    userName: detail.value.userName ?? '',
    nickName: detail.value.nickName ?? '',
    mobile: detail.value.mobile ?? '',
    email: detail.value.email ?? '',
    realName: detail.value.realName ?? '',
    genderName: detail.value.genderName ?? '',
    digitalMemberStatus:
      memberType === 1
        ? permissionLevelMap[detail.value.permissionLevel] || `等级${detail.value.permissionLevel}`
        : '未开通',
    competitiveMemberStatus:
      memberType === 2
        ? permissionLevelMap[detail.value.permissionLevel] || `等级${detail.value.permissionLevel}`
        : '未开通',
    memberType,
    memberTypeName: (() => {
      return memberType ? memberTypeMap[memberType] ?? '非会员' : '非会员';
    })(),
    permissionLevel: detail.value.permissionLevel ?? null,
    userLevels: detail.value.userLevels ?? '',
    isVerified: detail.value.isVerified ?? false,
    serviceBalance: detail.value.serviceBalance != null ? `${formatMoney(detail.value.serviceBalance)} 币` : '',
    frozenBalance: detail.value.frozenBalance != null ? `${formatMoney(detail.value.frozenBalance)} 币` : '',
    commissionBalance:
      detail.value.commissionBalance != null ? `${formatMoney(detail.value.commissionBalance)} 币` : '',
    multipleDevicePolicyName: detail.value.multipleDevicePolicyName ?? '',
    createdTime: formatTime(detail.value.createdTime),
    lastLoginTime: formatTime(detail.value.lastLoginTime),
    rolesName: detail.value.rolesName ?? '',
    status: detail.value.status ?? null,
    statusName: detail.value.statusName || (detail.value.status === 1 ? '正常' : '禁用'),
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
    <NDrawerContent title="会员详情" :native-scrollbar="false" closable>
      <NSpin :show="loading">
        <NForm v-if="model" :model="model" label-placement="left" :label-width="100">
          <NFormItem label="用户名">
            <NInput :value="model.userName || '-'" readonly />
          </NFormItem>
          <NFormItem label="昵称">
            <NInput :value="model.nickName || '-'" readonly />
          </NFormItem>
          <NFormItem label="手机号">
            <NInput :value="model.mobile || '-'" readonly />
          </NFormItem>
          <NFormItem label="邮箱">
            <NInput :value="model.email || '-'" readonly />
          </NFormItem>
          <NFormItem label="真实姓名">
            <NInput :value="model.realName || '-'" readonly />
          </NFormItem>
          <NFormItem label="性别">
            <NInput :value="model.genderName || '-'" readonly />
          </NFormItem>
          <NFormItem label="数字彩会员状态">
            <NInput :value="model.digitalMemberStatus || '-'" readonly />
          </NFormItem>
          <NFormItem label="竞彩会员状态">
            <NInput :value="model.competitiveMemberStatus || '-'" readonly />
          </NFormItem>
          <NFormItem label="会员类型">
            <NInput :value="model.memberTypeName || '-'" readonly />
          </NFormItem>
          <NFormItem label="会员等级">
            <NInput :value="permissionLevelMap[model.permissionLevel] || '-'" readonly />
          </NFormItem>
          <NFormItem label="用户等级">
            <NInput :value="model.userLevels || '-'" readonly />
          </NFormItem>
          <NFormItem label="实名认证">
            <NInput :value="model.isVerified ? '是' : '否'" readonly />
          </NFormItem>
          <NFormItem label="服务余额">
            <NInput :value="model.serviceBalance || '-'" readonly />
          </NFormItem>
          <NFormItem label="冻结余额">
            <NInput :value="model.frozenBalance || '-'" readonly />
          </NFormItem>
          <NFormItem label="佣金余额">
            <NInput :value="model.commissionBalance || '-'" readonly />
          </NFormItem>
          <NFormItem label="多设备策略">
            <NInput :value="model.multipleDevicePolicyName || '-'" readonly />
          </NFormItem>
          <NFormItem label="注册时间">
            <NInput :value="model.createdTime || '-'" readonly />
          </NFormItem>
          <NFormItem label="最后登录">
            <NInput :value="model.lastLoginTime || '-'" readonly />
          </NFormItem>
          <NFormItem label="角色">
            <NInput :value="model.rolesName || '-'" readonly />
          </NFormItem>
          <NFormItem label="状态">
            <NInput :value="statusMap[model.status] || model.statusName || '-'" readonly />
          </NFormItem>
          <NFormItem v-if="model.remark" label="备注">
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
