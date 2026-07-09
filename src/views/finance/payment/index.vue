<script setup lang="ts">
import { ref } from 'vue';

defineOptions({
  name: 'FinancePayment'
});

const wechatEnabled = ref(true);
const alipayEnabled = ref(true);

const editRatioVisible = ref(false);
const editRatioForm = ref({
  yuan: 1,
  coin: 10
});

const ratio = ref({ yuan: 1, coin: 10 });

function openEditRatio() {
  editRatioForm.value = { ...ratio.value };
  editRatioVisible.value = true;
}

function saveRatio() {
  ratio.value = { ...editRatioForm.value };
  editRatioVisible.value = false;
}
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="微信支付配置" :bordered="false" size="small">
        <template #header-extra>
          <NSwitch v-model:value="wechatEnabled">
            <template #checked>启用</template>
            <template #unchecked>禁用</template>
          </NSwitch>
        </template>
        <NDescriptions label-placement="left" bordered :column="2">
          <NDescriptionsItem label="商户号">1618000001</NDescriptionsItem>
          <NDescriptionsItem label="应用ID">wx8888888888888888</NDescriptionsItem>
          <NDescriptionsItem label="API密钥">********************************</NDescriptionsItem>
          <NDescriptionsItem label="回调地址">https://api.zxzs.com/api/pay/wechat/callback</NDescriptionsItem>
        </NDescriptions>
      </NCard>

      <NCard title="支付宝配置" :bordered="false" size="small">
        <template #header-extra>
          <NSwitch v-model:value="alipayEnabled">
            <template #checked>启用</template>
            <template #unchecked>禁用</template>
          </NSwitch>
        </template>
        <NDescriptions label-placement="left" bordered :column="2">
          <NDescriptionsItem label="应用ID">2021001234567890</NDescriptionsItem>
          <NDescriptionsItem label="私钥">********************************</NDescriptionsItem>
          <NDescriptionsItem label="公钥">********************************</NDescriptionsItem>
          <NDescriptionsItem label="回调地址">https://api.zxzs.com/api/pay/alipay/callback</NDescriptionsItem>
        </NDescriptions>
      </NCard>

      <NCard title="智币充值比例" :bordered="false" size="small">
        <template #header-extra>
          <NButton type="primary" size="small" @click="openEditRatio">编辑</NButton>
        </template>
        <div class="text-center py-24px">
          <span class="text-24px font-bold text-primary">{{ ratio.yuan }}元</span>
          <span class="mx-16px text-18px">=</span>
          <span class="text-24px font-bold text-success">{{ ratio.coin }}智币</span>
        </div>
      </NCard>
    </NSpace>

    <NModal
      v-model:show="editRatioVisible"
      preset="card"
      title="编辑充值比例"
      style="width: 420px"
      :bordered="false"
    >
      <NForm label-placement="left" :label-width="80">
        <NFormItem label="金额(元)">
          <NInputNumber v-model:value="editRatioForm.yuan" :min="1" style="width: 100%" />
        </NFormItem>
        <NFormItem label="智币">
          <NInputNumber v-model:value="editRatioForm.coin" :min="1" style="width: 100%" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="editRatioVisible = false">取消</NButton>
          <NButton type="primary" @click="saveRatio">保存</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped></style>
