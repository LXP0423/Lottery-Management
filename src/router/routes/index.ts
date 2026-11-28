import type { CustomRoute, ElegantConstRoute, ElegantRoute } from '@elegant-router/types';
import { generatedRoutes } from '../elegant/routes';
import { layouts, views } from '../elegant/imports';
import { transformElegantRoutesToVueRoutes } from '../elegant/transform';

/**
 * custom routes
 *
 * @link https://github.com/soybeanjs/elegant-router?tab=readme-ov-file#custom-route
 *
 * 系统参数的三级子菜单（8个分类），共用同一个组件 'view.system_param'，通过路由名区分分类
 */
const paramCategories = [
  { key: 'general', label: '通用设置', icon: 'mdi:cog-outline' },
  { key: 'security', label: '安全与验证', icon: 'mdi:shield-account-outline' },
  { key: 'bet', label: '投注与缩水', icon: 'mdi:filter-variant' },
  { key: 'sport', label: '竞彩抓取', icon: 'mdi:soccer' },
  { key: 'sport_recommend', label: '竞彩推荐', icon: 'mdi:star-circle-outline' },
  { key: 'lottery_draw', label: '开奖抓取', icon: 'mdi:slot-machine-outline' },
  { key: 'sign', label: '签到配置', icon: 'mdi:calendar-check' },
  { key: 'integration', label: '第三方集成', icon: 'mdi:api' },
  { key: 'recharge', label: '充值与支付', icon: 'mdi:credit-card-outline' },
  { key: 'member', label: '会员设置', icon: 'mdi:account-star-outline' },
  { key: 'app_config', label: 'App端配置', icon: 'mdi:cellphone-cog' }
] as const;

const customRoutes: CustomRoute[] = [
  {
    name: 'system',
    path: '/system',
    component: 'layout.base',
    meta: {
      title: 'system',
      i18nKey: 'route.system',
      icon: 'mdi:cog-outline',
      order: 10
    },
    redirect: { name: 'system_param_general' },
    children: [
      {
        name: 'system_param',
        path: '/system/param',
        meta: {
          title: 'system_param',
          i18nKey: 'route.system_param',
          icon: 'mdi:tune',
          order: 4
        },
        redirect: { name: 'system_param_general' },
        children: paramCategories.map(cat => ({
          name: `system_param_${cat.key}`,
          path: `/system/param/${cat.key}`,
          // 所有分类子路由共用同一个组件，通过路由名区分分类
          component: 'view.system_param',
          meta: {
            title: `system_param_${cat.key}`,
            i18nKey: `route.system_param_${cat.key}` as never,
            icon: cat.icon,
            order: paramCategories.indexOf(cat) + 1
          }
        }))
      },
      // 保留其他 system 子路由
      {
        name: 'system_platform',
        path: '/system/platform',
        component: 'view.system_platform',
        meta: { title: 'system_platform', i18nKey: 'route.system_platform', icon: 'mdi:domain', order: 1 }
      },
      {
        name: 'system_version',
        path: '/system/version',
        component: 'view.system_version',
        meta: { title: 'system_version', i18nKey: 'route.system_version', icon: 'mdi:cellphone-arrow-down', order: 2 }
      },
      {
        name: 'system_maintenance',
        path: '/system/maintenance',
        component: 'view.system_maintenance',
        meta: { title: 'system_maintenance', i18nKey: 'route.system_maintenance', icon: 'mdi:wrench-outline', order: 3 }
      },
      {
        name: 'system_task',
        path: '/system/task',
        component: 'view.system_task',
        meta: { title: 'system_task', i18nKey: 'route.system_task', icon: 'mdi:clock-outline', order: 5 }
      },
      {
        name: 'system_alert',
        path: '/system/alert',
        component: 'view.system_alert',
        meta: { title: 'system_alert', i18nKey: 'route.system_alert', icon: 'mdi:bell-alert-outline', order: 6 }
      },
      {
        name: 'system_integration',
        path: '/system/integration',
        component: 'view.system_integration',
        meta: { title: 'system_integration', i18nKey: 'route.system_integration', icon: 'mdi:puzzle-outline', order: 7 }
      }
    ]
  }
];

/** 需要隐藏的示例路由前缀（示例代码保留在 views/_examples/ 供参考） */
const hiddenRoutePrefixes = ['about', 'alova', 'function', 'plugin', 'pro-naive', 'multi-menu', 'user-center', 'manage', 'home'];

/** 业务路由的图标和排序配置 */
const routeMetaConfig: Record<string, { icon?: string; order?: number; children?: Record<string, { icon?: string; order?: number; roles?: string[] }> }> = {
  dashboard: { icon: 'mdi:view-dashboard-outline', order: 1 },
  user: {
    icon: 'mdi:account-group-outline', order: 2,
    children: {
      user_list: { icon: 'mdi:account-details-outline', order: 1 },
      user_level: { icon: 'mdi:medal-outline', order: 2 },
      user_stats: { icon: 'mdi:chart-box-outline', order: 3 }
    }
  },
  scheme: {
    icon: 'mdi:file-document-multiple-outline', order: 3,
    children: {
      scheme_list: { icon: 'mdi:format-list-bulleted', order: 1 },
      scheme_stats: { icon: 'mdi:chart-line', order: 2 }
    }
  },
  recommend: {
    icon: 'mdi:robot-outline', order: 2,
    children: {
      recommend_list: { icon: 'mdi:format-list-bulleted', order: 1 }
    }
  },
  lottery: {
    icon: 'mdi:slot-machine-outline', order: 4,
    children: {
      lottery_config: {
        icon: 'mdi:tune-vertical', order: 1,
        children: {
          lottery_config_issue: { icon: 'mdi:calendar-clock-outline', order: 1 },
          lottery_config_draw: { icon: 'mdi:trophy-outline', order: 2 }
        }
      }
    }
  },
  match: {
    icon: 'mdi:soccer', order: 5,
    children: {
      match_football: { icon: 'mdi:soccer', order: 1 },
      match_basketball: { icon: 'mdi:basketball', order: 2 },
      match_odds: { icon: 'mdi:chart-donut', order: 3 },
      match_datasource: { icon: 'mdi:database-cog-outline', order: 4, roles: ['R_ADMIN', 'R_SUPER'] }
    }
  },
  member: {
    icon: 'mdi:crown-outline', order: 6,
    children: {
      member_plan: { icon: 'mdi:card-multiple-outline', order: 1 },
      member_pricing: { icon: 'mdi:price-switch', order: 2 },
      member_user: { icon: 'mdi:account-star-outline', order: 3 },
      member_order: { icon: 'mdi:receipt-text-outline', order: 4 }
    }
  },
  finance: {
    icon: 'mdi:finance', order: 7,
    children: {
      finance_recharge: { icon: 'mdi:cash-plus', order: 1 },
      finance_consume: { icon: 'mdi:cash-minus', order: 2 },
      finance_payment: { icon: 'mdi:credit-card-outline', order: 3 },
      finance_report: { icon: 'mdi:file-chart-outline', order: 4 }
    }
  },
  message: {
    icon: 'mdi:message-outline', order: 8,
    children: {
      message_inbox: { icon: 'mdi:email-outline', order: 1 },
      message_template: { icon: 'mdi:file-edit-outline', order: 2 },
      message_log: { icon: 'mdi:send-outline', order: 3 }
    }
  },
  content: {
    icon: 'mdi:newspaper-variant-outline', order: 9,
    children: {
      content_news: { icon: 'mdi:newspaper', order: 1 },
      content_banner: { icon: 'mdi:image-multiple-outline', order: 2 },
      content_activity: { icon: 'mdi:calendar-star', order: 3 }
    }
  },
  system: {
    icon: 'mdi:cog-outline', order: 10,
    children: {
      system_platform: { icon: 'mdi:domain', order: 1 },
      system_version: { icon: 'mdi:cellphone-arrow-down', order: 2 },
      system_maintenance: { icon: 'mdi:wrench-outline', order: 3 },
      system_param: { icon: 'mdi:tune', order: 4 },
      system_task: { icon: 'mdi:clock-outline', order: 5 },
      system_alert: { icon: 'mdi:bell-alert-outline', order: 6 },
      system_integration: { icon: 'mdi:puzzle-outline', order: 7 }
    }
  },
  auth: {
    icon: 'mdi:shield-account-outline', order: 11,
    children: {
      auth_admin: { icon: 'mdi:account-tie-outline', order: 1 },
      auth_role: { icon: 'mdi:account-key-outline', order: 2 },
      auth_log: { icon: 'mdi:history', order: 3 }
    }
  }
};

/** 递归合并图标和排序到路由 */
function applyRouteMeta(routes: ElegantRoute[]): ElegantRoute[] {
  return routes.map(route => {
    const config = routeMetaConfig[route.name];
    const merged: ElegantRoute = { ...route };
    if (config) {
      merged.meta = {
        ...route.meta,
        icon: config.icon || route.meta?.icon,
        order: config.order ?? route.meta?.order
      };
      if (route.children && config.children) {
        merged.children = route.children.map(child => {
          const childConfig = config.children![child.name];
          if (childConfig) {
            const mergedChild: any = {
              ...child,
              meta: {
                ...child.meta,
                icon: childConfig.icon || child.meta?.icon,
                order: childConfig.order ?? child.meta?.order,
                roles: childConfig.roles ?? child.meta?.roles
              }
            };
            // 三级菜单（如 lottery_config 下还有子菜单）
            if (child.children && childConfig.children) {
              mergedChild.children = child.children.map(grandchild => {
                const grandConfig = (childConfig as any).children?.[grandchild.name];
                if (grandConfig) {
                  return {
                    ...grandchild,
                    meta: {
                      ...grandchild.meta,
                      icon: grandConfig.icon || grandchild.meta?.icon,
                      order: grandConfig.order ?? grandchild.meta?.order
                    }
                  };
                }
                return grandchild;
              });
            }
            return mergedChild;
          }
          return child;
        });
      }
    }
    return merged;
  });
}

/** create routes when the auth route mode is static */
export function createStaticRoutes() {
  const constantRoutes: ElegantRoute[] = [];

  const authRoutes: ElegantRoute[] = [];

  const filteredGeneratedRoutes = generatedRoutes.filter(item => {
    // 隐藏示例路由
    if (hiddenRoutePrefixes.some(prefix => item.name === prefix || item.name.startsWith(`${prefix}_`))) {
      return false;
    }
    // system 路由由 customRoutes 自定义（三级菜单：system_param 下 8 个分类子菜单）
    if (item.name === 'system') {
      return false;
    }
    return true;
  });

  // 应用图标和排序配置
  const decoratedRoutes = applyRouteMeta(filteredGeneratedRoutes);

  [...customRoutes, ...decoratedRoutes].forEach(item => {
    if (item.meta?.constant) {
      constantRoutes.push(item);
    } else {
      authRoutes.push(item);
    }
  });

  return {
    constantRoutes,
    authRoutes
  };
}

/**
 * Get auth vue routes
 *
 * @param routes Elegant routes
 */
export function getAuthVueRoutes(routes: ElegantConstRoute[]) {
  return transformElegantRoutesToVueRoutes(routes, layouts, views);
}
