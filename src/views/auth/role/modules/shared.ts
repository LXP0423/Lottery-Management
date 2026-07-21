/** 角色记录（静态权限等级配置） */
export interface RoleRecord {
  /** 唯一标识（权限等级） */
  id: number;
  /** 权限等级数值 */
  permissionLevel: number;
  /** 角色名称 */
  roleName: string;
  /** 角色代码 */
  roleCode: string;
  /** 角色描述 */
  description: string;
  /** 功能权限列表 */
  permissions: string[];
  /** 标签颜色 */
  tagType: NaiveUI.ThemeColor;
}

/** 已知角色列表（基于权限等级的非完整 RBAC 模型，数值越大权限越高） */
export const roleList: RoleRecord[] = [
  {
    id: 1,
    permissionLevel: 1,
    roleName: '普通用户',
    roleCode: 'R_USER',
    description: '基础选号、缩水、查看公开方案',
    permissions: ['选号投注', '缩水过滤', '查看公开方案', '个人中心'],
    tagType: 'default'
  },
  {
    id: 2,
    permissionLevel: 2,
    roleName: 'VIP',
    roleCode: 'R_VIP',
    description: '高级缩水、跟单、历史记录',
    permissions: ['高级缩水', '跟单方案', '历史记录', 'VIP专属内容'],
    tagType: 'info'
  },
  {
    id: 3,
    permissionLevel: 3,
    roleName: '店长',
    roleCode: 'R_SHOPKEEPER',
    description: '门店管理、佣金提成',
    permissions: ['门店管理', '佣金提成', '订单管理', '客户管理'],
    tagType: 'success'
  },
  {
    id: 4,
    permissionLevel: 4,
    roleName: '代理',
    roleCode: 'R_AGENT',
    description: '下级管理、推广统计',
    permissions: ['下级管理', '推广统计', '佣金结算', '数据报表'],
    tagType: 'warning'
  },
  {
    id: 5,
    permissionLevel: 5,
    roleName: '管理员',
    roleCode: 'R_ADMIN',
    description: '后台管理、用户管理、方案审核',
    permissions: ['后台管理', '用户管理', '方案审核', '财务管理', '内容管理'],
    tagType: 'error'
  },
  {
    id: 6,
    permissionLevel: 6,
    roleName: '超级管理员',
    roleCode: 'R_SUPER',
    description: '全部权限、系统设置、管理员管理',
    permissions: ['全部权限', '系统设置', '管理员管理', '定时任务', '操作日志', '系统告警'],
    tagType: 'error'
  }
];
