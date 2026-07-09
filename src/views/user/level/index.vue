<script setup lang="ts">
import { h } from 'vue';
import { NButton, NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import SvgIcon from '@/components/custom/svg-icon.vue';

defineOptions({
  name: 'UserLevel'
});

interface LevelRow {
  id: number;
  name: string;
  value: number;
  description: string;
  createTime: string;
}

const levelList: LevelRow[] = [
  { id: 1, name: '普通用户', value: 1, description: '注册即获得的默认等级，可使用基础功能', createTime: '2026-01-01 00:00:00' },
  { id: 2, name: 'VIP用户', value: 2, description: '充值达到一定金额自动升级，享专属方案折扣', createTime: '2026-01-01 00:00:00' },
  { id: 3, name: '店长', value: 3, description: '彩票站点店主，可管理本站点的用户和方案', createTime: '2026-01-05 10:20:30' },
  { id: 4, name: '代理', value: 4, description: '区域代理，可管理多个站点，享分佣权限', createTime: '2026-01-10 14:35:12' },
  { id: 5, name: '管理员', value: 5, description: '平台管理员，可访问后台大部分功能模块', createTime: '2026-01-15 09:18:45' },
  { id: 6, name: '超级管理员', value: 6, description: '最高权限，拥有所有功能的完全访问权限', createTime: '2026-01-15 09:20:00' }
];

const levelTypeMap: Record<number, NaiveUI.ThemeColor> = {
  1: 'default',
  2: 'info',
  3: 'success',
  4: 'warning',
  5: 'error',
  6: 'error'
};

function handleEdit(row: LevelRow) {
  window.$message?.info(`编辑等级：${row.name}`);
}

function handleAdd() {
  window.$message?.info('新增等级');
}

const columns: DataTableColumns<LevelRow> = [
  { key: 'id', title: '等级ID', align: 'center', width: 80 },
  {
    key: 'name',
    title: '等级名称',
    align: 'center',
    minWidth: 120,
    render: row => h(NTag, { type: levelTypeMap[row.value], size: 'small', bordered: false }, { default: () => row.name })
  },
  { key: 'value', title: '等级值', align: 'center', width: 90 },
  { key: 'description', title: '描述', align: 'left', minWidth: 280 },
  { key: 'createTime', title: '创建时间', align: 'center', width: 180 },
  {
    key: 'operate',
    title: '操作',
    align: 'center',
    width: 100,
    render: row =>
      h(
        NButton,
        { size: 'small', type: 'primary', ghost: true, onClick: () => handleEdit(row) },
        {
          default: () => '编辑',
          icon: () => h(SvgIcon, { icon: 'mdi:pencil' })
        }
      )
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="用户等级配置" :bordered="false" class="card-wrapper">
        <template #header-extra>
          <NButton type="primary" @click="handleAdd">
            <template #icon>
              <SvgIcon icon="mdi:plus" />
            </template>
            新增等级
          </NButton>
        </template>
        <NDataTable :columns="columns" :data="levelList" size="small" :row-key="row => row.id" />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
