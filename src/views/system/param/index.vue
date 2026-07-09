<script setup lang="ts">
import { ref } from 'vue';

defineOptions({
  name: 'system_param'
});

const editIndex = ref(-1);
const editForm = ref({ label: '', value: '' });

const params = ref([
  { label: '智币充值比例', value: '1:10', desc: '1元兑换10智币' },
  { label: '注册赠送智币', value: '50', desc: '新用户注册赠送' },
  { label: '邀请奖励智币', value: '20', desc: '邀请好友注册奖励' },
  { label: '每日签到智币', value: '5', desc: '每日签到奖励' },
  { label: '方案最低价格', value: '1智币', desc: '方案发布最低价格' },
  { label: '方案最高价格', value: '999智币', desc: '方案发布最高价格' }
]);

function handleEdit(index: number) {
  editIndex.value = index;
  editForm.value = { label: params.value[index].label, value: params.value[index].value };
}

function handleSave() {
  if (editIndex.value >= 0) {
    params.value[editIndex.value].value = editForm.value.value;
  }
  editIndex.value = -1;
  window.$message?.success('修改成功');
}
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="系统参数" :bordered="false" size="small">
        <NDescriptions label-placement="left" bordered :column="1">
          <NDescriptionsItem v-for="(item, index) in params" :key="item.label" :label="item.label">
            <div class="flex items-center justify-between">
              <NSpace align="center">
                <span class="font-bold text-primary">{{ item.value }}</span>
                <span class="text-13px op-60">{{ item.desc }}</span>
              </NSpace>
              <NButton type="primary" text size="small" @click="handleEdit(index)">编辑</NButton>
            </div>
          </NDescriptionsItem>
        </NDescriptions>
      </NCard>
    </NSpace>

    <NModal
      :show="editIndex >= 0"
      preset="card"
      title="编辑参数"
      style="width: 420px"
      :bordered="false"
      @update:show="(v: boolean) => { if (!v) editIndex = -1; }"
    >
      <NForm label-placement="left" :label-width="100">
        <NFormItem label="参数名称">
          <NInput :value="editForm.label" disabled />
        </NFormItem>
        <NFormItem label="参数值">
          <NInput v-model:value="editForm.value" placeholder="请输入参数值" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="editIndex = -1">取消</NButton>
          <NButton type="primary" @click="handleSave">保存</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
