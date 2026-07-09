<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'MessageTemplate'
});

interface TemplateRecord {
  id: number;
  name: string;
  content: string;
  type: 'system' | 'activity' | 'notice';
  createTime: string;
}

const typeTagMap: Record<string, NaiveUI.ThemeColor> = {
  system: 'error',
  activity: 'success',
  notice: 'info'
};

const typeLabel: Record<string, string> = {
  system: '系统',
  activity: '活动',
  notice: '通知'
};

const editVisible = ref(false);
const editForm = ref({ id: 0, name: '', content: '', type: 'system' });
const isEdit = ref(false);

const tableData = ref<TemplateRecord[]>([
  { id: 1, name: '充值成功通知', content: '亲爱的{userName}，您已成功充值{amount}元，获得{coins}智币', type: 'system', createTime: '2026-06-01 10:00:00' },
  { id: 2, name: '会员开通通知', content: '亲爱的{userName}，您的{memberType}已开通成功，有效期至{expireDate}', type: 'system', createTime: '2026-06-02 11:00:00' },
  { id: 3, name: '活动上线通知', content: '{activityName}活动已上线，快来参与赢取丰厚奖励吧！活动时间：{startTime}至{endTime}', type: 'activity', createTime: '2026-06-03 14:00:00' },
  { id: 4, name: '开奖提醒', content: '本期{lotteryName}开奖号码：{numbers}，请查看您的方案中奖情况', type: 'notice', createTime: '2026-06-04 20:00:00' },
  { id: 5, name: '方案中奖通知', content: '恭喜！您购买的{planName}方案已中奖，奖金{prize}智币', type: 'system', createTime: '2026-06-05 21:00:00' },
  { id: 6, name: '签到提醒', content: '亲爱的{userName}，您今日还未签到，签到可获得{coins}智币哦', type: 'notice', createTime: '2026-06-06 08:00:00' }
]);

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<TemplateRecord> = [
  { key: 'id', title: '模板ID', align: 'center', width: 80 },
  { key: 'name', title: '模板名称', align: 'center', minWidth: 160 },
  { key: 'content', title: '模板内容', align: 'center', minWidth: 320, ellipsis: { tooltip: true } },
  {
    key: 'type',
    title: '类型',
    align: 'center',
    width: 90,
    render: row => <NTag type={typeTagMap[row.type]} size="small">{typeLabel[row.type]}</NTag>
  },
  { key: 'createTime', title: '创建时间', align: 'center', minWidth: 160 },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 140,
    render: row => (
      <div class="flex-center gap-8px">
        <NButton type="primary" text size="small" onClick={() => handleEdit(row)}>编辑</NButton>
        <NPopconfirm>
          {{
            default: () => '确认删除该模板？',
            trigger: () => <NButton type="error" text size="small">删除</NButton>
          }}
        </NPopconfirm>
      </div>
    )
  }
];

function handleAdd() {
  isEdit.value = false;
  editForm.value = { id: 0, name: '', content: '', type: 'system' };
  editVisible.value = true;
}

function handleEdit(row: TemplateRecord) {
  isEdit.value = true;
  editForm.value = { ...row };
  editVisible.value = true;
}

function handleSave() {
  editVisible.value = false;
}
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="消息模板" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary" @click="handleAdd">
            <template #icon>
              <icon-ic-round-plus />
            </template>
            新增模板
          </NButton>
        </template>
      </NCard>

      <NCard :bordered="false" size="small">
        <NDataTable
          :columns="columns"
          :data="tableData"
          :pagination="pagination"
          :bordered="false"
          size="small"
          :scroll-x="1000"
        />
      </NCard>
    </NSpace>

    <NModal
      v-model:show="editVisible"
      preset="card"
      :title="isEdit ? '编辑模板' : '新增模板'"
      style="width: 560px"
      :bordered="false"
    >
      <NForm label-placement="left" :label-width="80">
        <NFormItem label="模板名称">
          <NInput v-model:value="editForm.name" placeholder="请输入模板名称" />
        </NFormItem>
        <NFormItem label="类型">
          <NSelect
            v-model:value="editForm.type"
            :options="[
              { label: '系统', value: 'system' },
              { label: '活动', value: 'activity' },
              { label: '通知', value: 'notice' }
            ]"
          />
        </NFormItem>
        <NFormItem label="模板内容">
          <NInput v-model:value="editForm.content" type="textarea" placeholder="可用变量：{userName}, {amount}, {coins} 等" :rows="4" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="editVisible = false">取消</NButton>
          <NButton type="primary" @click="handleSave">保存</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
