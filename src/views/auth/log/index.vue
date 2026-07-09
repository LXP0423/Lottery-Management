<script setup lang="tsx">
import { ref } from 'vue';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'auth_log'
});

interface LogRecord {
  id: number;
  admin: string;
  module: string;
  content: string;
  ip: string;
  operateTime: string;
}

const typeOptions = [
  { label: '登录', value: 'login' },
  { label: '用户新增', value: 'user_add' },
  { label: '用户编辑', value: 'user_edit' },
  { label: '用户封禁', value: 'user_ban' },
  { label: '方案审核', value: 'scheme_audit' },
  { label: '消息发送', value: 'message_send' },
  { label: '系统设置', value: 'system_config' }
];

const searchForm = ref({
  admin: '',
  type: null as null | string,
  dateRange: null as null | [number, number]
});

function generateMockData(): LogRecord[] {
  const admins = ['admin', 'manager01', 'manager02', 'operator01', 'operator02', 'operator03'];
  const modules = ['用户管理', '方案管理', '消息管理', '财务管理', '系统设置', '内容管理', '会员管理'];
  const contents = [
    '登录系统',
    '新增用户「张三」',
    '编辑用户「李四」的余额',
    '封禁用户「王五」',
    '审核方案「双色球缩水方案」通过',
    '发送站内信「系统升级公告」',
    '修改智币充值比例为1:10',
    '发布资讯「端午充值返利活动公告」',
    '新增管理员账号',
    '重置管理员密码',
    '导出用户列表',
    '修改会员配置',
    '删除违规方案',
    '更新轮播图配置',
    '开启维护模式'
  ];
  const list: LogRecord[] = [];
  for (let i = 0; i < 15; i += 1) {
    list.push({
      id: i + 1,
      admin: admins[i % admins.length],
      module: modules[i % modules.length],
      content: contents[i % contents.length],
      ip: `192.168.${i % 10}.${(i * 17) % 255}`,
      operateTime: `2026-06-${String(15 - Math.floor(i / 2)).padStart(2, '0')} ${String(8 + (i % 12)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`
    });
  }
  return list;
}

const tableData = ref<LogRecord[]>(generateMockData());

const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: tableData.value.length,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  prefix: ({ itemCount }: { itemCount?: number }) => `共 ${itemCount} 条`
});

const columns: DataTableColumns<LogRecord> = [
  { key: 'id', title: '日志ID', align: 'center', width: 80 },
  { key: 'admin', title: '管理员', align: 'center', minWidth: 120 },
  { key: 'module', title: '操作模块', align: 'center', minWidth: 120 },
  { key: 'content', title: '操作内容', align: 'center', minWidth: 240, ellipsis: { tooltip: true } },
  { key: 'ip', title: 'IP地址', align: 'center', minWidth: 140 },
  { key: 'operateTime', title: '操作时间', align: 'center', minWidth: 180 }
];

function handleSearch() {
  pagination.value.page = 1;
}

function handleReset() {
  searchForm.value = { admin: '', type: null, dateRange: null };
}
</script>

<template>
  <div class="h-full overflow-auto">
    <NSpace vertical :size="16">
      <NCard title="操作日志" :bordered="false" size="small">
        <NForm label-placement="left" :label-width="80" inline>
          <NFormItem label="管理员">
            <NInput v-model:value="searchForm.admin" placeholder="请输入管理员账号" clearable />
          </NFormItem>
          <NFormItem label="操作类型">
            <NSelect
              v-model:value="searchForm.type"
              placeholder="请选择"
              :options="typeOptions"
              clearable
              style="width: 160px"
            />
          </NFormItem>
          <NFormItem label="日期范围">
            <NDatePicker
              v-model:value="searchForm.dateRange"
              type="daterange"
              clearable
              style="width: 280px"
            />
          </NFormItem>
          <NFormItem>
            <NSpace>
              <NButton type="primary" ghost @click="handleSearch">查询</NButton>
              <NButton @click="handleReset">重置</NButton>
            </NSpace>
          </NFormItem>
        </NForm>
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
  </div>
</template>

<style scoped></style>
