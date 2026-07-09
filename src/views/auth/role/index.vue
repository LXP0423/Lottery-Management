<script setup lang="ts">
import { h } from 'vue';
import { NTag } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'AuthRole'
});

/** 权限等级记录 */
interface PermissionLevelRecord {
  level: number;
  name: string;
  capabilities: string;
  tagType: NaiveUI.ThemeColor;
}

// 静态权限等级数据（无 API 调用）
const permissionLevels: PermissionLevelRecord[] = [
  {
    level: 1,
    name: '普通用户',
    capabilities: '基础选号、缩水、查看公开方案',
    tagType: 'default'
  },
  {
    level: 2,
    name: 'VIP',
    capabilities: '高级缩水、跟单、历史记录',
    tagType: 'info'
  },
  {
    level: 3,
    name: '店长',
    capabilities: '门店管理、佣金提成',
    tagType: 'success'
  },
  {
    level: 4,
    name: '代理',
    capabilities: '下级管理、推广统计',
    tagType: 'warning'
  },
  {
    level: 5,
    name: '管理员',
    capabilities: '后台管理、用户管理、方案审核',
    tagType: 'error'
  },
  {
    level: 6,
    name: '超级管理员',
    capabilities: '全部权限、系统设置、管理员管理',
    tagType: 'error'
  }
];

const columns: DataTableColumns<PermissionLevelRecord> = [
  {
    key: 'level',
    title: '权限等级',
    align: 'center',
    width: 100,
    render: row => `Lv.${row.level}`
  },
  {
    key: 'name',
    title: '角色名称',
    align: 'center',
    width: 140,
    render: row => {
      return h(
        NTag,
        { type: row.tagType, size: 'small', bordered: false },
        { default: () => row.name }
      );
    }
  },
  {
    key: 'capabilities',
    title: '权限说明',
    align: 'left',
    minWidth: 300,
    ellipsis: { tooltip: true }
  }
];
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <!-- 说明卡片 -->
      <NCard :bordered="false" class="card-wrapper">
        <NDescriptions :column="1" label-placement="left" bordered>
          <NDescriptionsItem label="系统说明">
            本系统采用基于权限等级的访问控制（共 6 级），非完整 RBAC 角色/资源模型。用户权限等级通过
            <NText strong>permissionLevel</NText> 字段标识，数值越大权限越高。下表展示各等级名称及对应能力。
          </NDescriptionsItem>
        </NDescriptions>
      </NCard>

      <!-- 权限等级列表 -->
      <NCard :bordered="false" class="card-wrapper">
        <NDataTable
          :columns="columns"
          :data="permissionLevels"
          size="small"
          :row-key="row => row.level"
          :scroll-x="600"
          :pagination="false"
        />
      </NCard>
    </NSpace>
  </div>
</template>

<style scoped></style>
