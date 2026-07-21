<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import type { MessageDTO } from '@/service/api/business';

defineOptions({
  name: 'InboxDetailDrawer'
});

interface Props {
  /** the row data */
  rowData?: MessageDTO | null;
}

const props = defineProps<Props>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const title = computed(() => '消息详情');

// 消息类型映射
const messageTypeMap: Record<number, string> = {
  1: '系统',
  2: '业务',
  3: '通知'
};

// 发送状态映射
const sendStatusMap: Record<number, string> = {
  0: '待发送',
  1: '发送中',
  2: '已发送',
  3: '部分失败',
  4: '发送失败'
};

// 展示用的行数据
const detailData = ref<MessageDTO | null>(null);

function handleInitModel() {
  detailData.value = props.rowData ? jsonClone(props.rowData) : null;
}

function formatTime(time: string | null): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', { hour12: false });
}

/** 展示用的模型数据 */
const model = computed(() => {
  if (!detailData.value) return null;
  return {
    messageNo: detailData.value.messageNo ?? '',
    title: detailData.value.title ?? '',
    messageType: detailData.value.messageType ?? null,
    sendStatus: detailData.value.sendStatus ?? null,
    senderName: detailData.value.senderName ?? '',
    receiverCount: detailData.value.receiverCount != null ? String(detailData.value.receiverCount) : '',
    readCount: detailData.value.readCount != null ? String(detailData.value.readCount) : '',
    sendTime: formatTime(detailData.value.sendTime),
    createTime: formatTime(detailData.value.createTime),
    content: detailData.value.content ?? ''
  };
});

function closeDrawer() {
  visible.value = false;
}

watch(visible, () => {
  if (visible.value) {
    handleInitModel();
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" display-directive="show" :width="400">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm v-if="model" :model="model" label-placement="left" :label-width="100">
        <NFormItem label="消息编号">
          <NInput :value="model.messageNo || '-'" readonly />
        </NFormItem>
        <NFormItem label="消息标题">
          <NInput :value="model.title || '-'" readonly />
        </NFormItem>
        <NFormItem label="消息类型">
          <NInput :value="messageTypeMap[model.messageType] || (model.messageType != null ? `消息类型${model.messageType}` : '-')" readonly />
        </NFormItem>
        <NFormItem label="发送状态">
          <NInput :value="sendStatusMap[model.sendStatus] || (model.sendStatus != null ? `状态${model.sendStatus}` : '-')" readonly />
        </NFormItem>
        <NFormItem label="发送人">
          <NInput :value="model.senderName || '-'" readonly />
        </NFormItem>
        <NFormItem label="接收人数">
          <NInput :value="model.receiverCount || '-'" readonly />
        </NFormItem>
        <NFormItem label="已读人数">
          <NInput :value="model.readCount || '-'" readonly />
        </NFormItem>
        <NFormItem label="发送时间">
          <NInput :value="model.sendTime || '-'" readonly />
        </NFormItem>
        <NFormItem label="创建时间">
          <NInput :value="model.createTime || '-'" readonly />
        </NFormItem>
        <NFormItem label="消息内容">
          <NInput :value="model.content || '-'" type="textarea" :rows="3" readonly />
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
