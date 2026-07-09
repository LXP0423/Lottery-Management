<script setup lang="ts">
import { NCard, NEmpty, NSpace } from 'naive-ui';

defineOptions({
  name: 'lottery_config'
});
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="彩种配置" :bordered="false">
        <NEmpty description="请从左侧菜单选择子功能" />
      </NCard>
    </NSpace>
  </div>
</template>
