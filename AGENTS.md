# Lottery Management 后台管理项目规则

> ZCode 项目记忆文件，进入本目录时自动加载。通用规范见根目录 `../AGENTS.md`。**本目录是当前开发重点。**

## 基本信息
- 框架: Soybean Admin (example 分支) v2.2.0
- 技术栈: Vue3 + Vite8 + TypeScript + Pinia + NaiveUI + UnoCSS
- 开发: `pnpm dev`（端口 9527，mode=test）
- 构建: `pnpm build`（mode=prod）
- 检查: `pnpm typecheck && pnpm lint`（git hooks 提交前自动执行）
- Node ≥ 20.19.0，pnpm ≥ 10.5.0
- Monorepo: pnpm workspace（packages/ 下 8 个子包）

## 目录结构
```
src/
├── App.vue                              根组件(NConfigProvider+Watermark)
├── main.ts                              入口
├── assets/svg-icon/                     20个本地SVG图标
├── components/
│   ├── advanced/                        table-column-setting, table-header-operation
│   ├── common/                          app-provider, dark-mode-container, full-screen, system-logo等
│   └── custom/                          count-to, svg-icon, soybean-avatar等
├── constants/                           app/business/common/map-sdk/reg常量
├── enum/index.ts                        SetupStoreId枚举
├── hooks/
│   ├── business/                        auth(权限), captcha(验证码)
│   └── common/                          echarts, form, table, router, icon
├── layouts/
│   ├── base-layout/                     完整布局(Header/Sider/Tab/Content/Footer)
│   ├── blank-layout/                    空白布局
│   └── modules/                         global-header/sider/menu/tab/content/footer/logo/breadcrumb/search/theme-drawer
├── locales/                             i18n(zh-cn/en-us)
├── plugins/                             app/assets/components/dayjs/iconify/loading/nprogress
├── router/
│   ├── elegant/                         自动生成(勿改!): imports/routes/transform
│   ├── routes/index.ts                  路由定义(静态/动态模式)
│   └── guard/                           progress/route/title守卫
├── service/                             API调用(基于@sa/axios)
│   ├── api/                             auth, route, system-manage, business
│   └── request/                         请求实例(createFlatRequest)
├── service-alova/                       Alova备选方案
├── store/
│   └── modules/                         app, auth, route, tab, theme
├── styles/                              css(global/reset/transition) + scss(global/scrollbar)
├── theme/                               settings.ts, vars.ts, preset/(default/dark/compact/azir)
├── typings/                             app.d.ts(核心类型) + api/ + elegant-router.d.ts等
├── utils/                               agent, common, icon, service, storage
└── views/                               页面组件(文件路由自动生成)
```

## 文件路由规则
1. `src/views/xxx/index.vue` → 路由 `/xxx`
2. `parent/child/index.vue` → `/parent/child`（路由名 `parent_child`）
3. `[id].vue` → `/:id`
4. `src/router/elegant/` 自动生成，**勿手动修改**
5. `pnpm gen-route` 交互式生成新路由

## views/ 页面清单
```
_builtin/          403/404/500/login(含pwd-login/code-login/register/reset-pwd/bind-wechat)/iframe-page
home/              首页仪表盘(card-data/line-chart/pie-chart/project-news)
about/             关于
user-center/       用户中心
manage/            [R_ADMIN] user(列表+操作抽屉+搜索)/user-detail/[id]/role(列表+权限弹窗)/menu
function/          tab/multi-tab/request/super-page[R_SUPER]/toggle-auth/hide-child
plugin/            barcode/charts(echarts/antv/vchart)/copy/editor(markdown/quill)/excel/gantt/icon/map/pdf/pinyin/print/swiper/tables/video
alova/             request/scenes(6个子场景)
pro-naive/         ConfigProvider/form(basic/query/step)/table(remote/row-edit)
multi-menu/        first_child/second_child_home
```

> ⚠️ 示例页面已隐藏（路由过滤），但代码保留在 views/ 下供参考。开发新页面时优先看 `function/` `plugin/` `pro-naive/` 的写法。

## Store 状态管理
- **App**: isMobile, reloadFlag, fullContent, locale, themeDrawerVisible, siderCollapse
- **Auth**: token, userInfo{userId,userName,roles,buttons}, isLogin, login()/getUserInfo()/resetStore()
- **Route**: authRouteMode(static/dynamic), menus, cacheRoutes, breadcrumbs
- **Tab**: tabs, activeTabId, addTab()/removeTab()/clearTabs()
- **Theme**: settings, darkMode, naiveThemeOverrides, themeColors

## API 请求配置
- 基于 @sa/axios 的 `createFlatRequest`，返回 `{data, error, response}`
- **响应格式**: 后端返回 `{ success, status, message, data }`，request 层提取 `response.data.data`
- **成功判断**: `response.data.success === true`（**不再是** code=0000）
- baseURL: `.env.test` → `http://192.168.0.110:5186/api/`
- Token: JWT Bearer，7 天有效期，存 localStorage
- 刷新接口: `POST /Users/refreshToken`
- 用户信息: `GET /Users/getUserInfo`（注意不是 /profile）

## 业务 API 服务层
- 文件: `src/service/api/business.ts`（已在 `src/service/api/index.ts` 导出）
- 含类型定义 + 接口函数：
  - `fetchUserSearch` (GET /Users/search)
  - `fetchSchemeSearch` (POST /Schemes/search)
  - `fetchLotteryIssues` (GET /Lottery/issues/{id})
  - `fetchLatestDraw` (GET /Lottery/latest-draw/{id})
  - `fetchLatestIssue` (GET /Lottery/latest-issue/{id})
  - `fetchFootballMatches` (GET /Matches/football)
  - `fetchBasketballMatches` (GET /Matches/basketball)
  - `fetchMemberPlans` (GET /Members/plans)
  - `fetchPlatformInfo` (GET /Platform/info)
  - `fetchPlatformOverview` (GET /Platform/overview)

## 环境变量
- `VITE_AUTH_ROUTE_MODE=static`（静态路由）
- `VITE_ROUTE_HOME=dashboard`（默认首页改为数据看板）
- `VITE_HTTP_PROXY=Y`（启用代理）
- `VITE_SERVICE_SUCCESS_CODE=0000`（保留但实际用 success 判断）
- `VITE_STATIC_SUPER_ROLE=R_SUPER`
- 默认账号: `super / 111111`

## 布局模式（6种）
vertical / horizontal / vertical-mix / vertical-hybrid-header-first / top-hybrid-sidebar-first / top-hybrid-header-first

## 主题
- 品牌色: `#E23636`（已从默认 #646cff 改为彩票红）
- 预设: default / dark / compact / azir
- 主题配置: `src/theme/settings.ts`
- NaiveUI 覆盖: `useThemeStore().naiveThemeOverrides`

## packages/ 子包
| 包 | 用途 |
|----|------|
| @sa/axios | Axios 封装(createRequest/createFlatRequest) |
| @sa/alova | Alova 备选请求 |
| @sa/hooks | 通用 Hooks(useBoolean/useLoading/useTable 等) |
| @sa/color | 颜色工具 |
| @sa/materials | 布局材料(AdminLayout/PageTab) |
| @sa/utils | 工具(createStorage/crypto/nanoid) |
| @sa/scripts | CLI 脚手(sa gen-route/git-commit 等) |
| @sa/uno-preset | UnoCSS 预设 |

## 菜单结构（11 个一级模块）
```
数据看板 (dashboard)
用户管理 (user) → 用户列表/用户等级/用户统计
方案管理 (scheme) → 方案列表/方案统计
彩种管理 (lottery) → 彩种配置/期号管理/开奖记录
赛事管理 (match) → 足球赛事/篮球赛事/赔率监控/数据源管理
会员管理 (member) → 会员方案/用户会员/订单管理
财务管理 (finance) → 充值记录/消费流水/支付配置/统计报表
消息管理 (message) → 站内信/消息模板/发送记录
内容管理 (content) → 资讯管理/轮播图/活动管理
系统设置 (system) → 平台信息/版本管理/维护模式/系统参数/定时任务/告警配置/第三方配置
权限管理 (auth) → 管理员/角色权限/操作日志
```

## 注意事项
- NaiveUI 组件自动导入（无需手动 import）
- 图标: `<icon-mdi-menu />` 或 `<SvgIcon icon="mdi:xxx" />` 或本地 `<icon-local-logo />`
- 全局方法: `window.$message` / `$dialog` / `$notification` / `$loadingBar`
- **分页接口返回 PagedResults**: `{ page, pageSize, totalCount, totalPages, items }`
- **Matches 接口特殊**: 返回 camelCase（其他接口返回 PascalCase，前端已处理）
- 页面外层统一用 `<div class="h-full overflow-auto">` 保证可滚动
- `NCard` 统一加 `class="card-wrapper"`

## 开发强制约定（重要）
- **后台所有功能页面必须使用模板已集成的组件实现**（NaiveUI + ProNaive + Soybean 封装组件）
- 表格用 `useNaiveTable` hook 或 ProNaive Table 组件
- 表单用 ProNaive Form 组件
- 弹窗用 NaiveUI Modal/Drawer
- 图表用 ECharts/VChart hook
- 图标用 Iconify（`icon-mdi-xxx`）
- **不引入新的 UI 库，不自己造组件轮子**
- 示例页面已隐藏但保留代码，开发时参考 `function/` `plugin/` `pro-naive/` 目录的写法
- 业务页面统一放在 `src/views/` 对应模块目录下

## Git 仓库规则
- **origin 远程指向 Soybean 原仓库**（`https://github.com/soybeanjs/soybean-admin.git`），仅用于拉取上游更新
- **我们自己的代码提交到本地 git**，后续会建独立远程仓库推送
- 拉取上游更新时注意合并冲突，不要覆盖我们的业务代码
- 当前分支: `example`（基于 Soybean example 分支定制）

## API 对接规范
- **统一响应格式**: 后端返回 `{ success, status, message, data }`，request 层自动提取 `data`
- **成功判断**: 以 `success === true` 为准（不用 code/status 判断）
- **后端 JSON 字段**: camelCase（如 shrinkKey/totalCount），不是 PascalCase
- **请求 DTO**: 发给后端的参数用 PascalCase（如 LotteryTypeId/BetContent）
- 新增 API 接口统一写在 `src/service/api/business.ts`，含类型定义
- 分页接口返回 `PagedResults<T>`: `{ page, pageSize, totalCount, totalPages, items }`
- **API 基础地址**: `http://192.168.0.110:5186/api/`（.env.test），生产 `https://smart-assistant.vip/api/`

## 页面开发优先级
### 已对接真实 API（8 个）
1. 用户列表 - `src/views/user/list/` → fetchUserSearch
2. 方案列表 - `src/views/scheme/list/` → fetchSchemeSearch
3. 期号管理 - `src/views/lottery_config/issue/` → fetchLotteryIssues
4. 开奖记录 - `src/views/lottery_config/draw/` → fetchLatestDraw + fetchLotteryIssues
5. 足球赛事 - `src/views/match/football/` → fetchFootballMatches
6. 篮球赛事 - `src/views/match/basketball/` → fetchBasketballMatches
7. 会员方案 - `src/views/member/plan/` → fetchMemberPlans
8. 平台信息 - `src/views/system/platform/` → fetchPlatformInfo

### 待对接真实 API（~21 个，按优先级）
**P1 - 核心业务**
- [ ] 数据看板（应调用 fetchPlatformOverview 替代 mock）
- [ ] 用户详情页（方案/消费/登录记录）
- [ ] 用户封禁/余额调整
- [ ] 用户等级/统计
- [ ] 方案详情/统计

**P2 - 运营管理**
- [ ] 财务 4 页（充值记录/消费流水/支付配置/统计报表）
- [ ] 消息 3 页（站内信/消息模板/发送记录）
- [ ] 赛事赔率监控/数据源管理
- [ ] 会员用户列表/订单管理

**P3 - 系统管理**
- [ ] 内容 3 页（资讯/轮播图/活动）
- [ ] 系统 6 页（版本/维护/参数/任务/告警/第三方配置）
- [ ] 权限 3 页（管理员/角色/操作日志）
