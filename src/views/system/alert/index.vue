<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'system_alert'
});

interface AlertRule {
  id: number;
  name: string;
  condition: string;
  notifyMethod: 'email' | 'dingtalk' | 'wechat';
  enabled: boolean;
}

const notifyMethodTagMap: Record<string, NaiveUI.ThemeColor> = {
  email: 'primary',
  dingtalk: 'success',
  wechat: 'info'
};

const notifyMethodLabel: Record<string, string> = {
  email: '邮件',
  dingtalk: '钉钉',
  wechat: '企业微信'
};

const rules = ref<AlertRule[]>([
  { id: 1, name: '开奖延迟超时', condition: '开奖数据超过预期时间30分钟未更新', notifyMethod: 'email', enabled: true },
  { id: 2, name: '数据拉取失败', condition: '赛事数据连续拉取失败3次', notifyMethod: 'dingtalk', enabled: true },
  { id: 3, name: '用户异常行为', condition: '同一用户1小时内注册超过5个账号', notifyMethod: 'wechat', enabled: true },
  { id: 4, name: '服务器负载过高', condition: 'CPU使用率连续5分钟超过80%', notifyMethod: 'email', enabled: false }
]);

const ruleColumns: DataTableColumns<AlertRule> = [
  { key: 'name', title: '规则名称', align: 'center', minWidth: 140 },
  { key: 'condition', title: '条件描述', align: 'center', minWidth: 240, ellipsis: { tooltip: true } },
  {
    key: 'notifyMethod',
    title: '通知方式',
    align: 'center',
    width: 100,
    render: row => <NTag type={notifyMethodTagMap[row.notifyMethod]} size="small">{notifyMethodLabel[row.notifyMethod]}</NTag>
  },
  {
    key: 'enabled',
    title: '状态',
    align: 'center',
    width: 90,
    render: row => (
      <NTag type={row.enabled ? 'success' : 'default'} size="small">
        {row.enabled ? '启用' : '禁用'}
      </NTag>
    )
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 120,
    render: row => (
      <div class="flex-center gap-8px">
        <NButton type="primary" text size="small">编辑</NButton>
        <NSwitch value={row.enabled} size="small" onUpdateValue={(v: boolean) => { row.enabled = v; }} />
      </div>
    )
  }
];

const channels = ref({
  email: {
    enabled: true,
    smtp: 'smtp.qq.com',
    port: 465,
    username: 'alert@zxzs.com',
    password: '******'
  },
  dingtalk: {
    enabled: true,
    webhook: 'https://oapi.dingtalk.com/robot/send?access_token=xxxxxx',
    secret: 'SEC******'
  },
  wechat: {
    enabled: false,
    webhook: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxxxxx'
  }
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="告警规则" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary" size="small">
            <template #icon>
              <icon-ic-round-plus />
            </template>
            新增规则
          </NButton>
        </template>
        <NDataTable :columns="ruleColumns" :data="rules" :bordered="false" size="small" :scroll-x="800" />
      </NCard>

      <NCard title="通知渠道" :bordered="false" size="small">
        <NSpace vertical :size="16">
          <NCard title="邮件配置" size="small" :bordered="true">
            <template #header-extra>
              <NSwitch v-model:value="channels.email.enabled" />
            </template>
            <NDescriptions label-placement="left" :column="2" size="small">
              <NDescriptionsItem label="SMTP服务器">{{ channels.email.smtp }}</NDescriptionsItem>
              <NDescriptionsItem label="端口">{{ channels.email.port }}</NDescriptionsItem>
              <NDescriptionsItem label="用户名">{{ channels.email.username }}</NDescriptionsItem>
              <NDescriptionsItem label="密码">{{ channels.email.password }}</NDescriptionsItem>
            </NDescriptions>
          </NCard>

          <NCard title="钉钉Webhook" size="small" :bordered="true">
            <template #header-extra>
              <NSwitch v-model:value="channels.dingtalk.enabled" />
            </template>
            <NDescriptions label-placement="left" :column="1" size="small">
              <NDescriptionsItem label="Webhook地址">{{ channels.dingtalk.webhook }}</NDescriptionsItem>
              <NDescriptionsItem label="加签密钥">{{ channels.dingtalk.secret }}</NDescriptionsItem>
            </NDescriptions>
          </NCard>

          <NCard title="企业微信Webhook" size="small" :bordered="true">
            <template #header-extra>
              <NSwitch v-model:value="channels.wechat.enabled" />
            </template>
            <NDescriptions label-placement="left" :column="1" size="small">
              <NDescriptionsItem label="Webhook地址">{{ channels.wechat.webhook }}</NDescriptionsItem>
            </NDescriptions>
          </NCard>
        </NSpace>
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
