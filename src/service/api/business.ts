import { request } from '../request';

// ===================== 类型定义 =====================

/** 分页结果 */
interface PagedResult<T> {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  items: T[];
}

/** 用户DTO */
export interface UserDTO {
  userGuid: string;
  userId: number;
  userName: string;
  nickName: string;
  realName: string | null;
  gender: number;
  genderName: string;
  avatar: string | null;
  email: string;
  mobile: string;
  status: number;
  statusName: string;
  permissionLevel: number;
  serviceBalance: number;
  frozenBalance: number;
  commissionBalance: number;
  createdTime: string;
  lastLoginTime: string | null;
  rolesName: string;
}

/** 方案DTO */
export interface SchemeDTO {
  schemeId: number;
  schemeGuid: string;
  schemeCode: string;
  userId: number;
  userName: string;
  nickName: string;
  avatar: string | null;
  schemeTitle: string;
  schemeType: number;
  schemeTypeName: string;
  lotteryTypeId: number;
  lotteryTypeName: string;
  playMethodName: string;
  betContent: string;
  betMultiple: number;
  betCount: number;
  totalAmount: number;
  unitPrice: number;
  isFiltered: boolean;
  isShrink: boolean;
  schemeStatus: number;
  schemeStatusName: string;
  winStatus: number;
  winStatusName: string;
  bonusAmount: number;
  totalFollowers: number;
  totalFollowAmount: number;
  isPublic: boolean;
  createTime: string;
  updateTime: string;
  drawTime: string | null;
}

/** 期号项 */
export interface IssueItemDTO {
  issueNo: string;
  drawNumber: string | null;
  drawStatus: number;
  drawTime: string;
}

/** 最新开奖 */
export interface LatestDrawDTO {
  issueNo: string;
  drawNumber: string | null;
  reds: string[];
  blues: string[];
  drawTime: string;
}

/** 最新期号 */
export interface LatestIssueDTO {
  issueNo: string;
  saleEndTime: string;
  drawTime: string;
  drawStatus: number;
}

/** 赛事 */
export interface MatchItem {
  matchId: number;
  matchNum: string;
  leagueName: string;
  homeTeam: string;
  awayTeam: string;
  matchTime: string;
  matchStatus: string;
  sellStatus: string;
  goalLine: string;
  fullScore: string;
  halfScore: string;
  odds: Record<string, { h: string; d: string; a: string; goalLine: string; poolStatus: string }>;
}

/** 赛事列表响应 */
export interface MatchListResult {
  date: string;
  matchCount: number;
  matches: MatchItem[];
}

/** 会员方案 */
export interface MemberPlanDTO {
  planId: number;
  planGuid: string;
  planName: string;
  planType: number;
  planTypeName: string;
  memberType: number;
  memberTypeName: string;
  durationDays: number;
  price: number;
  discountRate: number;
  benefits: string | null;
  planDescription: string | null;
  isActive: boolean;
  soldCount: number;
  createTime: string;
}

/** 平台信息 */
export interface PlatformDTO {
  platformId: number;
  platformGuid: string;
  platformName: string;
  platformVersion: string;
  companyName: string | null;
  webVersion: string | null;
  h5Version: string | null;
  androidVersion: string | null;
  androidDownloadUrl: string | null;
  iosVersion: string | null;
  iosDownloadUrl: string | null;
  miniProgramVersion: string | null;
  forceUpgrade: boolean;
  upgradeClientTypes: string | null;
  upgradeDescription: string | null;
  isMaintenance: boolean;
  maintenanceStartTime: string | null;
  maintenanceEndTime: string | null;
  maintenanceReason: string | null;
  maintenanceNotice: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  customerServicePhone: string | null;
  customerServiceQQ: string | null;
  customerServiceWechat: string | null;
  serviceTime: string | null;
  totalUsers: number;
  dailyActiveUsers: number;
  totalBetAmount: number;
  totalBonusAmount: number;
  totalCommission: number;
  createTime: string;
  updateTime: string;
}

/** 平台统计概览 */
export interface PlatformStatsDTO {
  isMaintenance: boolean;
  maintenanceStartTime: string | null;
  maintenanceEndTime: string | null;
  maintenanceReason: string | null;
  maintenanceNotice: string | null;
  totalUsers: number;
  dailyActiveUsers: number;
  totalBetAmount: number;
  totalBonusAmount: number;
  totalCommission: number;
}

// ===================== API 接口 =====================

/** 用户搜索（后台） */
export function fetchUserSearch(params: {
  page?: number;
  pageSize?: number;
  userName?: string;
  mobile?: string;
  email?: string;
  status?: number;
  permissionLevel?: number;
  startTime?: string;
  endTime?: string;
}) {
  return request<PagedResult<UserDTO>>({
    url: '/Users/search',
    method: 'get',
    params
  });
}

/** 方案搜索 */
export function fetchSchemeSearch(data: {
  page?: number;
  pageSize?: number;
  lotteryTypeId?: number;
  schemeStatus?: number;
  winStatus?: number;
  keyword?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortDesc?: boolean;
}) {
  return request<PagedResult<SchemeDTO>>({
    url: '/Schemes/search',
    method: 'post',
    data
  });
}

/** 获取彩种期号列表 */
export function fetchLotteryIssues(lotteryTypeId: number) {
  return request<IssueItemDTO[]>({
    url: `/Lottery/issues/${lotteryTypeId}`
  });
}

/** 获取最新开奖 */
export function fetchLatestDraw(lotteryTypeId: number) {
  return request<LatestDrawDTO>({
    url: `/Lottery/latest-draw/${lotteryTypeId}`
  });
}

/** 获取最新期号 */
export function fetchLatestIssue(lotteryTypeId: number) {
  return request<LatestIssueDTO>({
    url: `/Lottery/latest-issue/${lotteryTypeId}`
  });
}

/** 获取足球赛事 */
export function fetchFootballMatches(date?: string) {
  return request<MatchListResult>({
    url: '/Matches/football',
    method: 'get',
    params: { date }
  });
}

/** 获取篮球赛事 */
export function fetchBasketballMatches(date?: string) {
  return request<MatchListResult>({
    url: '/Matches/basketball',
    method: 'get',
    params: { date }
  });
}

/** 获取会员方案列表 */
export function fetchMemberPlans() {
  return request<MemberPlanDTO[]>({
    url: '/Members/plans'
  });
}

/** 获取平台信息 */
export function fetchPlatformInfo() {
  return request<PlatformDTO>({
    url: '/Platform/info'
  });
}

/** 获取平台概览 */
export function fetchPlatformOverview() {
  return request<PlatformDTO>({
    url: '/Platform/overview'
  });
}

/** 获取平台统计概览 */
export function fetchPlatformStatsOverview() {
  return request<PlatformStatsDTO>({
    url: '/Platform/stats-overview'
  });
}

/** 用户统计 */
export interface UserStatisticsDTO {
  userId: number;
  totalSchemes: number;
  totalBetAmount: number;
  totalBonusAmount: number;
  totalFollowers: number;
  totalFollowAmount: number;
  winRate: number;
  memberLevel: string | null;
  registerTime: string;
  lastLoginTime: string | null;
}

/** 获取用户统计信息 */
export function fetchUserStatistics(userId: number) {
  return request<UserStatisticsDTO>({
    url: `/Users/${userId}/statistics`
  });
}

/** 用户详情 */
export interface UserDetailDTO extends UserDTO {
  userLevels: string | null;
  multipleDevicePolicy: number;
  multipleDevicePolicyName: string;
  isVerified: boolean;
  remark: string | null;
}

/** 获取用户详情 */
export function fetchUserDetail(userGuid: string) {
  return request<UserDetailDTO>({
    url: `/Users/${userGuid}`
  });
}

/** 账户明细项 */
export interface AccountDetailDTO {
  detailId: number;
  tradeType: number;
  tradeAmount: number;
  beforeBalance: number;
  afterBalance: number;
  beforeRecharge: number;
  afterRecharge: number;
  businessType: number;
  businessId: number;
  businessNo: string | null;
  tradeStatus: number;
  statusRemark: string | null;
  remark: string | null;
  createTime: string;
}

/** 获取用户账户明细 */
export function fetchAccountDetails(userId: number, params: {
  page?: number;
  pageSize?: number;
  tradeType?: number;
  businessType?: number;
}) {
  return request<PagedResult<AccountDetailDTO>>({
    url: `/Account/details/${userId}`,
    method: 'get',
    params
  });
}

/** 封禁用户 */
export function fetchBlockUser(userId: number, data: {
  blockUntil?: string | null;
  reason: string;
}) {
  return request<boolean>({
    url: `/Users/${userId}/block`,
    method: 'post',
    data
  });
}

/** 解封用户 */
export function fetchUnblockUser(userId: number) {
  return request<boolean>({
    url: `/Users/${userId}/unblock`,
    method: 'post'
  });
}

/** 余额调整 */
export function fetchAdjustBalance(userId: number, data: {
  amount: number;
  reason: string;
}) {
  return request<boolean>({
    url: `/Users/${userId}/adjust-balance`,
    method: 'post',
    data
  });
}

/** 热门方案 */
export interface HotSchemeDTO {
  schemeId: number;
  schemeGuid: string;
  schemeTitle: string;
  userName: string;
  nickName: string;
  lotteryTypeName: string;
  totalFollowers: number;
  totalFollowAmount: number;
  bonusAmount: number;
  winStatusName: string;
}

/** 获取热门方案 */
export function fetchHotSchemes(count?: number) {
  return request<HotSchemeDTO[]>({
    url: '/Schemes/hot',
    method: 'get',
    params: { count }
  });
}

/** 方案详情 */
export interface SchemeDetailDTO extends SchemeDTO {
  shrinkFilters: string | null;
  drawNumbers: string | null;
  winDetail: string | null;
  followRecords: Array<{
    followId: number;
    userId: number;
    userName: string;
    followAmount: number;
    createTime: string;
  }> | null;
}

/** 获取方案详情 */
export function fetchSchemeDetail(schemeId: number) {
  return request<SchemeDetailDTO>({
    url: `/Schemes/${schemeId}`
  });
}

// ===================== 用户等级 =====================

/** 用户等级DTO */
export interface UserLevelDTO {
  levelId: number;
  levelGuid: string;
  levelCode: string;
  levelName: string;
  levelType: number;
  levelTypeName: string;
  levelNumber: number;
  minPoints: number;
  maxPoints: number | null;
  benefits: string | null;
  isActive: boolean;
  sortOrder: number;
  createdTime: string;
  updatedTime: string;
}

/** 等级搜索参数 */
export interface UserLevelSearchParams {
  page?: number;
  pageSize?: number;
  levelName?: string;
  levelCode?: string;
  levelType?: number;
  isActive?: boolean;
  sortBy?: string;
  sortDirection?: string;
}

/** 等级创建/更新参数 */
export interface UserLevelFormData {
  levelCode: string;
  levelName: string;
  levelType: number;
  levelNumber: number;
  minPoints: number;
  maxPoints?: number | null;
  benefits?: string | null;
  isActive: boolean;
  sortOrder: number;
}

/** 获取等级列表 */
export function fetchUserLevels(includeInactive?: boolean) {
  return request<UserLevelDTO[]>({
    url: '/UserLevels',
    method: 'get',
    params: { includeInactive }
  });
}

/** 搜索等级 */
export function fetchUserLevelSearch(data: UserLevelSearchParams) {
  return request<PagedResult<UserLevelDTO>>({
    url: '/UserLevels/search',
    method: 'post',
    data
  });
}

/** 获取等级详情 */
export function fetchUserLevelDetail(levelId: number) {
  return request<UserLevelDTO>({
    url: `/UserLevels/${levelId}`
  });
}

/** 创建等级 */
export function fetchCreateUserLevel(data: UserLevelFormData) {
  return request<UserLevelDTO>({
    url: '/UserLevels',
    method: 'post',
    data
  });
}

/** 更新等级 */
export function fetchUpdateUserLevel(levelId: number, data: UserLevelFormData) {
  return request<UserLevelDTO>({
    url: `/UserLevels/${levelId}`,
    method: 'put',
    data
  });
}

/** 删除等级 */
export function fetchDeleteUserLevel(levelId: number) {
  return request<boolean>({
    url: `/UserLevels/${levelId}`,
    method: 'delete'
  });
}

// ===================== 财务管理 =====================

/** 管理端账户记录 */
export interface AdminAccountRecordDTO {
  detailId: number;
  userId: number;
  userName: string | null;
  tradeType: number;
  tradeAmount: number;
  beforeBalance: number;
  afterBalance: number;
  businessType: number;
  businessNo: string | null;
  tradeStatus: number;
  remark: string | null;
  createTime: string;
}

/** 财务汇总 */
export interface AccountSummaryDTO {
  totalRecharge: number;
  totalConsume: number;
  todayRecharge: number;
  todayConsume: number;
  totalRecords: number;
}

/** 管理端账户记录搜索 */
export function fetchAdminAccountRecords(params: {
  page?: number;
  pageSize?: number;
  userId?: number;
  userName?: string;
  tradeType?: number;
  businessType?: number;
  startTime?: string;
  endTime?: string;
}) {
  return request<PagedResult<AdminAccountRecordDTO>>({
    url: '/Account/admin/records',
    method: 'get',
    params
  });
}

/** 财务汇总 */
export function fetchAccountSummary() {
  return request<AccountSummaryDTO>({
    url: '/Account/admin/summary'
  });
}

// ===================== 系统设置 =====================

/** 系统设置 */
export interface SystemSettingDTO {
  settingId: number;
  settingKey: string;
  settingValue: string;
  valueType: number;
  settingName: string;
  description: string | null;
  category: string;
  isEncrypted: boolean;
  isSystem: boolean;
  sortOrder: number;
  createdBy: number | null;
  updatedBy: number | null;
  createTime: string;
  updateTime: string;
}

/** 系统设置搜索参数 */
export interface SystemSettingSearchParams {
  page?: number;
  pageSize?: number;
  category?: string;
  settingName?: string;
  settingKey?: string;
}

/** 系统设置分页结果 */
export interface PagedSettingsResult {
  page: number;
  pageSize: number;
  totalCount: number;
  items: SystemSettingDTO[];
}

/** 获取系统设置列表 */
export function fetchSystemSettings(category?: string, includeSystem?: boolean) {
  return request<SystemSettingDTO[]>({
    url: '/SystemSettings',
    method: 'get',
    params: { category, includeSystem }
  });
}

/** 搜索系统设置 */
export function fetchSystemSettingSearch(data: SystemSettingSearchParams) {
  return request<PagedSettingsResult>({
    url: '/SystemSettings/search',
    method: 'post',
    data
  });
}

/** 创建系统设置 */
export function fetchCreateSystemSetting(data: Partial<SystemSettingDTO>) {
  return request<SystemSettingDTO>({
    url: '/SystemSettings',
    method: 'post',
    data
  });
}

/** 更新系统设置 */
export function fetchUpdateSystemSetting(settingId: number, data: Partial<SystemSettingDTO>) {
  return request<SystemSettingDTO>({
    url: `/SystemSettings/${settingId}`,
    method: 'put',
    data
  });
}

/** 删除系统设置 */
export function fetchDeleteSystemSetting(settingId: number) {
  return request<boolean>({
    url: `/SystemSettings/${settingId}`,
    method: 'delete'
  });
}

// ===================== 消息管理 =====================

/** 消息搜索参数 */
export interface MessageSearchParams {
  page?: number;
  pageSize?: number;
  title?: string;
  messageType?: number;
  sendStatus?: number;
  startDate?: string;
  endDate?: string;
}

/** 消息项 */
export interface MessageDTO {
  messageId: number;
  messageGuid: string;
  messageNo: string;
  title: string;
  content: string;
  messageType: number;
  senderId: number;
  senderName: string;
  sendStatus: number;
  sendTime: string | null;
  receiverCount: number;
  readCount: number;
  createTime: string;
}

/** 消息模板 */
export interface MessageTemplateDTO {
  templateId: number;
  templateGuid: string;
  templateCode: string;
  templateName: string;
  templateType: number;
  category: string;
  title: string;
  content: string;
  parameters: string | null;
  isActive: boolean;
  description: string | null;
  createTime: string;
  updateTime: string;
}

/** 发送记录 */
export interface MessageSendRecordDTO {
  recordId: number;
  recordGuid: string;
  messageId: number;
  userId: number;
  sendStatus: number;
  sendTime: string | null;
  retryCount: number;
  failReason: string | null;
  readStatus: number;
  readTime: string | null;
  channelType: number;
  createTime: string;
  sendStatusDescription: string;
  readStatusDescription: string;
}

/** 发送记录概览 */
export interface SendRecordOverviewDTO {
  totalRecords: number;
  successCount: number;
  failedCount: number;
  pendingCount: number;
  sendingCount: number;
  successRate: number;
  averageRetryCount: number;
}

/** 搜索消息 */
export function fetchMessageSearch(data: MessageSearchParams) {
  return request<PagedResult<MessageDTO>>({
    url: '/Messages/search',
    method: 'post',
    data
  });
}

/** 发送系统通知 */
export function fetchSendSystemNotification(data: {
  title: string;
  content: string;
  receiverIds?: number[];
}) {
  return request<boolean>({
    url: '/Messages/system-notification',
    method: 'post',
    data
  });
}

/** 搜索消息模板 */
export function fetchMessageTemplateSearch(data: {
  page?: number;
  pageSize?: number;
  templateName?: string;
  templateCode?: string;
  templateType?: number;
  category?: string;
  isActive?: boolean;
}) {
  return request<PagedResult<MessageTemplateDTO>>({
    url: '/Messages/templates/search',
    method: 'post',
    data
  });
}

/** 创建消息模板 */
export function fetchCreateMessageTemplate(data: Partial<MessageTemplateDTO>) {
  return request<MessageTemplateDTO>({
    url: '/Messages/templates',
    method: 'post',
    data
  });
}

/** 更新消息模板 */
export function fetchUpdateMessageTemplate(templateGuid: string, data: Partial<MessageTemplateDTO>) {
  return request<MessageTemplateDTO>({
    url: `/Messages/templates/${templateGuid}`,
    method: 'put',
    data
  });
}

/** 删除消息模板 */
export function fetchDeleteMessageTemplate(templateGuid: string) {
  return request<boolean>({
    url: `/Messages/templates/${templateGuid}`,
    method: 'delete'
  });
}

/** 搜索发送记录 */
export function fetchSendRecordSearch(data: {
  page?: number;
  pageSize?: number;
  messageId?: number;
  userId?: number;
  sendStatus?: number;
  readStatus?: number;
  channelType?: number;
  sendTimeStart?: string;
  sendTimeEnd?: string;
}) {
  return request<PagedResult<MessageSendRecordDTO>>({
    url: '/Messages/send-records/search',
    method: 'post',
    data
  });
}

/** 发送记录概览 */
export function fetchSendRecordOverview(startDate?: string, endDate?: string) {
  return request<SendRecordOverviewDTO>({
    url: '/Messages/send-records/overview',
    method: 'get',
    params: { startDate, endDate }
  });
}

// ===================== 会员管理 =====================

/** 会员订单 */
export interface MemberOrderDTO {
  orderId: number;
  orderGuid: string;
  userId: number;
  userName: string;
  planId: number;
  planName: string;
  memberType: number;
  memberTypeName: string;
  durationDays: number;
  orderAmount: number;
  payType: number;
  payStatus: number;
  payTime: string | null;
  expireTime: string | null;
  createTime: string;
}

/** 管理端会员订单搜索 */
export function fetchAdminMemberOrders(params: {
  page?: number;
  pageSize?: number;
  userId?: number;
  userName?: string;
  payStatus?: number;
  startDate?: string;
  endDate?: string;
}) {
  return request<PagedResult<MemberOrderDTO>>({
    url: '/Members/admin/orders',
    method: 'get',
    params
  });
}

// ===================== 内容管理 =====================

/** 资讯文章 */
export interface ArticleDTO {
  articleId: number;
  articleGuid: string;
  title: string;
  subTitle: string | null;
  content: string;
  summary: string | null;
  coverImage: string | null;
  articleType: number;
  category: string | null;
  tags: string | null;
  author: string | null;
  source: string | null;
  viewCount: number;
  likeCount: number;
  sortOrder: number;
  isActive: boolean;
  isHot: boolean;
  isTop: boolean;
  publishTime: string | null;
  createTime: string;
  updateTime: string;
}

/** 轮播图 */
export interface BannerDTO {
  bannerId: number;
  bannerGuid: string;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  bannerType: number;
  position: string | null;
  sortOrder: number;
  width: number | null;
  height: number | null;
  startTime: string | null;
  endTime: string | null;
  isActive: boolean;
  description: string | null;
  createTime: string;
  updateTime: string;
}

/** 活动 */
export interface ActivityDTO {
  activityId: number;
  activityCode: string;
  activityName: string;
  activityType: number;
  activityCategory: string | null;
  title: string;
  description: string | null;
  coverImage: string | null;
  detailContent: string | null;
  startTime: string | null;
  endTime: string | null;
  status: number;
  isActive: boolean;
  isHot: boolean;
  sortOrder: number;
  totalParticipants: number;
  totalRewards: number;
  viewCount: number;
  createTime: string;
  updateTime: string;
}

/** 资讯文章搜索 */
export function fetchArticleSearch(data: {
  page?: number;
  pageSize?: number;
  title?: string;
  articleType?: number;
  category?: string;
  isActive?: boolean;
}) {
  return request<PagedResult<ArticleDTO>>({
    url: '/Articles/search',
    method: 'post',
    data
  });
}

/** 创建文章 */
export function fetchCreateArticle(data: Partial<ArticleDTO>) {
  return request<ArticleDTO>({
    url: '/Articles',
    method: 'post',
    data
  });
}

/** 更新文章 */
export function fetchUpdateArticle(articleId: number, data: Partial<ArticleDTO>) {
  return request<ArticleDTO>({
    url: `/Articles/${articleId}`,
    method: 'put',
    data
  });
}

/** 删除文章 */
export function fetchDeleteArticle(articleId: number) {
  return request<boolean>({
    url: `/Articles/${articleId}`,
    method: 'delete'
  });
}

/** 轮播图搜索 */
export function fetchBannerSearch(data: {
  page?: number;
  pageSize?: number;
  title?: string;
  bannerType?: number;
  isActive?: boolean;
}) {
  return request<PagedResult<BannerDTO>>({
    url: '/Banners/search',
    method: 'post',
    data
  });
}

/** 创建轮播图 */
export function fetchCreateBanner(data: Partial<BannerDTO>) {
  return request<BannerDTO>({
    url: '/Banners',
    method: 'post',
    data
  });
}

/** 更新轮播图 */
export function fetchUpdateBanner(bannerId: number, data: Partial<BannerDTO>) {
  return request<BannerDTO>({
    url: `/Banners/${bannerId}`,
    method: 'put',
    data
  });
}

/** 删除轮播图 */
export function fetchDeleteBanner(bannerId: number) {
  return request<boolean>({
    url: `/Banners/${bannerId}`,
    method: 'delete'
  });
}

/** 活动搜索 */
export function fetchActivitySearch(data: {
  page?: number;
  pageSize?: number;
  activityName?: string;
  activityType?: number;
  status?: number;
  isActive?: boolean;
}) {
  return request<PagedResult<ActivityDTO>>({
    url: '/Activities/search',
    method: 'post',
    data
  });
}

/** 创建活动 */
export function fetchCreateActivity(data: Partial<ActivityDTO>) {
  return request<ActivityDTO>({
    url: '/Activities',
    method: 'post',
    data
  });
}

/** 更新活动 */
export function fetchUpdateActivity(activityId: number, data: Partial<ActivityDTO>) {
  return request<ActivityDTO>({
    url: `/Activities/${activityId}`,
    method: 'put',
    data
  });
}

/** 删除活动 */
export function fetchDeleteActivity(activityId: number) {
  return request<boolean>({
    url: `/Activities/${activityId}`,
    method: 'delete'
  });
}

// ===================== 系统告警 =====================

/** 系统告警 */
export interface SystemAlertDTO {
  alertId: number;
  alertGuid: string;
  alertLevel: number;
  alertType: string;
  title: string;
  message: string | null;
  source: string | null;
  isResolved: boolean;
  resolvedBy: number | null;
  resolvedTime: string | null;
  resolveRemark: string | null;
  createTime: string;
  updateTime: string;
}

/** 告警搜索 */
export function fetchSystemAlertSearch(params: {
  page?: number;
  pageSize?: number;
  alertLevel?: number;
  alertType?: string;
  isResolved?: boolean;
}) {
  return request<PagedResult<SystemAlertDTO>>({
    url: '/SystemAlerts',
    method: 'get',
    params
  });
}

/** 解决告警 */
export function fetchResolveAlert(alertId: number, data: { resolveRemark?: string }) {
  return request<boolean>({
    url: `/SystemAlerts/${alertId}/resolve`,
    method: 'put',
    data
  });
}

/** 删除告警 */
export function fetchDeleteAlert(alertId: number) {
  return request<boolean>({
    url: `/SystemAlerts/${alertId}`,
    method: 'delete'
  });
}

// ===================== 操作日志 =====================

/** 系统操作日志 */
export interface OperationLogDTO {
  logId: number;
  operatorId: number | null;
  operatorName: string | null;
  operatorType: number;
  module: string | null;
  action: string | null;
  target: string | null;
  targetId: string | null;
  operationDetail: string | null;
  ipAddress: string | null;
  isSuccess: boolean;
  errorMessage: string | null;
  createTime: string;
}

/** 登录日志 */
export interface LoginLogDTO {
  logId: number;
  userId: number;
  loginType: string | null;
  loginResult: string | null;
  failReason: string | null;
  deviceType: string | null;
  deviceId: string | null;
  userAgent: string | null;
  ipAddress: string | null;
  country: string | null;
  province: string | null;
  city: string | null;
  loginTime: string;
  isSuspicious: boolean;
  riskLevel: string | null;
}

/** 用户行为日志 */
export interface BehaviorLogDTO {
  logId: number;
  userId: number;
  behaviorType: number;
  actionCode: string | null;
  pageUrl: string | null;
  businessData: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  isSuccess: boolean;
  responseTime: number | null;
  createTime: string;
}

/** 搜索系统操作日志 */
export function fetchSystemLogs(params: {
  page?: number;
  pageSize?: number;
  module?: string;
  action?: string;
  operatorId?: number;
  isSuccess?: boolean;
  startTime?: string;
  endTime?: string;
}) {
  return request<PagedResult<OperationLogDTO>>({
    url: '/OperationLogs/system-logs',
    method: 'get',
    params
  });
}

/** 搜索登录日志 */
export function fetchLoginLogs(params: {
  page?: number;
  pageSize?: number;
  userId?: number;
  loginResult?: string;
  deviceType?: string;
  startTime?: string;
  endTime?: string;
}) {
  return request<PagedResult<LoginLogDTO>>({
    url: '/OperationLogs/login-logs',
    method: 'get',
    params
  });
}

/** 搜索行为日志 */
export function fetchBehaviorLogs(params: {
  page?: number;
  pageSize?: number;
  userId?: number;
  behaviorType?: number;
  isSuccess?: boolean;
  startTime?: string;
  endTime?: string;
}) {
  return request<PagedResult<BehaviorLogDTO>>({
    url: '/OperationLogs/behavior-logs',
    method: 'get',
    params
  });
}
