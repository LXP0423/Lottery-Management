<script setup lang="tsx">
import { ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import { fetchSystemSettings } from '@/service/api/business';
import type { PaymentConfigRow } from '@/service/api/business';
import type { SystemSettingDTO } from '@/service/api/business';
import { useAppStore } from '@/store/modules/app';
import { useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import PaymentOperateDrawer from './modules/payment-operate-drawer.vue';
import PaymentSearch from './modules/payment-search.vue';

defineOptions({
  name: 'FinancePayment'
});

const appStore = useAppStore();

// ===================== 搜索条件 =====================

type PaymentSearchParams = {
  payMethod?: string | null;
  enabled?: number | null;
};

const searchParams = ref<PaymentSearchParams>({
  payMethod: null,
  enabled: null
});

// ===================== 常量映射 =====================

// 支付方式前缀映射（按 settingKey 第一段下划线分隔）
const payMethodPrefixMap: Record<string, { label: string; type: NaiveUI.ThemeColor }> = {
  wechat: { label: '微信支付', type: 'success' },
  alipay: { label: '支付宝', type: 'info' },
  bank: { label: '银行卡', type: 'primary' },
  payment: { label: '通用支付', type: 'default' },
  recharge: { label: '充值比例', type: 'warning' }
};

// ===================== 工具函数 =====================

/** 解析 settingKey 前缀（wechat_mch_id → wechat） */
function getPrefix(settingKey: string): string {
  return settingKey.split('_')[0] || 'other';
}

/** 根据前缀获取支付方式标签 */
function getPayMethodLabel(prefix: string): string {
  return payMethodPrefixMap[prefix]?.label || prefix;
}

/**
 * 将 SystemSettingDTO 列表按前缀分组，派生为 PaymentConfigRow 列表。
 * 每个支付方式分组聚合出一行：商户号/密钥/回调地址/是否启用。
 */
function deriveRows(settings: SystemSettingDTO[]): PaymentConfigRow[] {
  const groupMap: Record<string, SystemSettingDTO[]> = {};
  settings.forEach(item => {
    const prefix = getPrefix(item.settingKey);
    if (!groupMap[prefix]) groupMap[prefix] = [];
    groupMap[prefix].push(item);
  });

  return Object.entries(groupMap).map(([prefix, list]) => {
    // 按 sortOrder 排序便于稳定取值
    const sorted = [...list].sort((a, b) => a.sortOrder - b.sortOrder);

    const findValue = (keys: string[]): string => {
      for (const k of keys) {
        const found = sorted.find(s => s.settingKey.toLowerCase().includes(k));
        if (found && found.settingValue) return found.settingValue;
      }
      return '-';
    };

    const merchantId = findValue(['mch_id', 'merchant_id', 'merchantid', 'app_id', 'appid']);
    const secret = findValue(['secret', 'key', 'mch_key', 'private_key', 'privatekey']);
    const callbackUrl = findValue(['callback', 'notify', 'notify_url', 'callback_url']);

    // 是否启用：查找 *_enabled / enable 开关项
    const enabledSetting = sorted.find(
      s => s.settingKey.toLowerCase().includes('enabled') || s.settingKey.toLowerCase().includes('enable')
    );
    const enabled =
      enabledSetting != null
        ? enabledSetting.settingValue === 'true' || enabledSetting.settingValue === '1'
        : true;

    return {
      rowId: prefix,
      payMethod: getPayMethodLabel(prefix),
      merchantId,
      secret,
      callbackUrl,
      enabled,
      settingIds: sorted.map(s => s.settingId)
    };
  });
}

/** 加密显示密钥（仅显示前后若干字符） */
function maskSecret(secret: string): string {
  if (!secret || secret === '-') return '-';
  if (secret.length <= 8) return '******';
  return `${secret.slice(0, 4)}****${secret.slice(-4)}`;
}

// ===================== 全量数据加载 =====================

const allData = ref<PaymentConfigRow[]>([]);

/** 模拟分页接口：将派生行按前端分页+筛选返回 */
async function fetchPagedPayments() {
  // 前端筛选
  const filtered = allData.value.filter(item => {
    if (searchParams.value.payMethod && item.rowId !== searchParams.value.payMethod) {
      return false;
    }
    if (searchParams.value.enabled !== null) {
      const targetEnabled = searchParams.value.enabled === 1;
      if (item.enabled !== targetEnabled) {
        return false;
      }
    }
    return true;
  });

  return {
    data: {
      code: 200,
      data: {
        items: filtered,
        page: 1,
        pageSize: filtered.length,
        totalCount: filtered.length,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false
      },
      error: null,
      message: ''
    },
    error: null
  } as any;
}

// ===================== 分页表格 =====================

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchPagedPayments(),
  transform: (response: any) => {
    const { data: respData, error } = response;
    if (!error && respData) {
      return {
        data: respData.items || [],
        pageNum: respData.page,
        pageSize: respData.pageSize,
        total: respData.totalCount
      };
    }
    return { data: [], pageNum: 1, pageSize: 10, total: 0 };
  },
  columns: () => [
    {
      key: 'payMethod',
      title: '支付方式',
      align: 'center',
      minWidth: 120,
      render: (row: PaymentConfigRow) => {
        const t = payMethodPrefixMap[row.rowId] || { label: row.payMethod, type: 'default' as NaiveUI.ThemeColor };
        return (
          <NTag type={t.type} size="small" bordered={false}>
            {t.label}
          </NTag>
        );
      }
    },
    {
      key: 'merchantId',
      title: '商户号',
      align: 'center',
      minWidth: 180,
      ellipsis: { tooltip: true },
      render: (row: PaymentConfigRow) => row.merchantId
    },
    {
      key: 'secret',
      title: '密钥',
      align: 'center',
      minWidth: 200,
      ellipsis: { tooltip: true },
      render: (row: PaymentConfigRow) => maskSecret(row.secret)
    },
    {
      key: 'callbackUrl',
      title: '回调地址',
      align: 'center',
      minWidth: 220,
      ellipsis: { tooltip: true },
      render: (row: PaymentConfigRow) => row.callbackUrl
    },
    {
      key: 'enabled',
      title: '是否启用',
      align: 'center',
      width: 100,
      render: (row: PaymentConfigRow) => (
        <NTag type={row.enabled ? 'success' : 'error'} size="small" bordered={false}>
          {row.enabled ? '已启用' : '已禁用'}
        </NTag>
      )
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 100,
      fixed: 'right',
      render: (row: PaymentConfigRow) => (
        <NButton type="primary" ghost size="small" onClick={() => handleEdit(row.rowId)}>
          编辑
        </NButton>
      )
    }
  ]
});

// ===================== 数据加载 =====================

/** 加载全量系统设置并派生为支付配置行 */
async function loadAllData() {
  loading.value = true;
  try {
    const { data: respData, error } = await fetchSystemSettings('recharge');
    if (!error && respData) {
      allData.value = deriveRows(respData || []);
    } else {
      allData.value = [];
    }
  } finally {
    loading.value = false;
  }
  await getData();
}

// ===================== 操作（编辑） =====================

const { drawerVisible, operateType, editingData, handleEdit } = useTableOperate<PaymentConfigRow>(
  data,
  'rowId',
  getData
);

// 提交后重新加载全量数据
async function handleSubmitted() {
  await loadAllData();
  await getDataByPage();
}

// 初始化加载
loadAllData();
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <PaymentSearch v-model:model="searchParams" @search="getDataByPage" />
    <NCard title="支付配置" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="loadAllData">
          <template #default />
        </TableHeaderOperation>
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="920"
        :loading="loading"
        remote
        :row-key="row => row.rowId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <PaymentOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="handleSubmitted"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
