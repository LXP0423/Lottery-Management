import type { CustomRoute, ElegantConstRoute, ElegantRoute } from '@elegant-router/types';
import { generatedRoutes } from '../elegant/routes';
import { layouts, views } from '../elegant/imports';
import { transformElegantRoutesToVueRoutes } from '../elegant/transform';

/**
 * custom routes
 *
 * @link https://github.com/soybeanjs/elegant-router?tab=readme-ov-file#custom-route
 */
const customRoutes: CustomRoute[] = [];

/** 需要隐藏的示例路由前缀（示例代码保留在 views/_examples/ 供参考） */
const hiddenRoutePrefixes = ['about', 'alova', 'function', 'plugin', 'pro-naive', 'multi-menu', 'user-center', 'manage', 'home'];

/** 业务路由的图标和排序配置 */
const routeMetaConfig: Record<string, { icon?: string; order?: number; children?: Record<string, { icon?: string; order?: number }> }> = {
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
      match_datasource: { icon: 'mdi:database-cog-outline', order: 4 }
    }
  },
  member: {
    icon: 'mdi:crown-outline', order: 6,
    children: {
      member_plan: { icon: 'mdi:card-multiple-outline', order: 1 },
      member_user: { icon: 'mdi:account-star-outline', order: 2 },
      member_order: { icon: 'mdi:receipt-text-outline', order: 3 }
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
                order: childConfig.order ?? child.meta?.order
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
    return !hiddenRoutePrefixes.some(prefix => item.name === prefix || item.name.startsWith(`${prefix}_`));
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
