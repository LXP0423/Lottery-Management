import { request } from '../request';

export type SportCollectionSource = 'sporttery' | '500' | 'paused';

export interface SportCollectionModule {
  key: string;
  name: string;
  sport: 'football' | 'basketball';
  schedule: string;
  source: SportCollectionSource;
  defaultSource?: SportCollectionSource;
  availableSources: SportCollectionSource[];
}

export interface SportCollectionSettings {
  version: string;
  updatedAt?: string | null;
  modules: SportCollectionModule[];
}

export function fetchSportCollectionSettings() {
  return request<SportCollectionSettings>({ url: '/SportCollection', method: 'get' });
}

export function saveSportCollectionSettings(version: string, sources: Record<string, SportCollectionSource>) {
  return request<SportCollectionSettings>({ url: '/SportCollection', method: 'put', data: { version, sources } });
}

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

/** 期号项（旧版精简结构，用于彩种页配置） */
export interface IssueItemDTO {
  issueNo: string;
  drawNumber: string | null;
  drawStatus: number;
  drawTime: string;
}

/** 期号项（管理端完整结构） */
export interface AdminIssueDTO {
  issueId: number;
  issueGuid: string;
  lotteryId: number;
  issueNo: string;
  saleStartTime: string | null;
  saleEndTime: string | null;
  drawTime: string | null;
  drawNumber: string | null;
  drawStatus: number;
  bonusStatus: number;
  officialTotalSales: number | null;
  officialTotalBonus: number | null;
  officialJackpotAmount: number | null;
  isCurrent: boolean;
  isFinished: boolean;
  drawRemark: string | null;
  createTime: string;
  updateTime: string;
}

/** 期号分页搜索结果 */
export interface PagedIssuesResult {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: AdminIssueDTO[];
}

/** 期号分页搜索参数 */
export interface AdminIssueSearchParams {
  page?: number;
  pageSize?: number;
  lotteryTypeId?: number;
  issueNo?: string;
  drawStatus?: number;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
}

/** 新增期号请求体 */
export interface AdminIssueCreateBody {
  lotteryId: number;
  issueNo: string;
  issueName?: string;
  saleStartTime?: string;
  saleEndTime?: string;
  drawTime?: string;
  drawStatus?: number;
  isCurrent?: boolean;
  drawNumber?: string;
  drawRemark?: string;
}

/** 编辑期号请求体 */
export interface AdminIssueUpdateBody {
  saleStartTime?: string;
  saleEndTime?: string;
  drawTime?: string;
  drawStatus?: number;
  bonusStatus?: number;
  isCurrent?: boolean;
  isFinished?: boolean;
  drawNumber?: string;
  drawRemark?: string;
}

/** 手动开奖请求体 */
export interface AdminIssueDrawBody {
  drawNumber: string;
  drawRemark?: string;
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
  matchDate: string | null;
  matchTime: string;
  matchStatus: string;
  sellStatus: string;
  goalLine: string;
  fullScore: string;
  halfScore: string;
  odds: Record<string, MatchOddsValue>;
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
  planCategory: string | null;
  coverageLotteryIds: string | null;
  discountMode: string | null;
  discountConfig: string | null;
  sortOrder: number;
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

/** 设置用户多设备策略(2026-09-22): 1=会话互斥(默认) 2=多设备类型登录 3=设备数量限制 */
export function fetchSetDevicePolicy(data: { userName: string; multipleDevicePolicy: number }) {
  return request<null>({
    url: '/Users/device-policy',
    method: 'put',
    data
  });
}

/** 用户搜索（后台） */
export function fetchUserSearch(params: {
  page?: number;
  pageSize?: number;
  userName?: string;
  mobile?: string;
  email?: string;
  status?: number;
  gender?: number;
  permissionLevel?: number;
  startDate?: string;
  endDate?: string;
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

/** 智选方案 DTO (五层流水线生成的推荐方案) */
export interface RecommendSchemeDTO {
  recommendId: number;
  recommendGuid: string;
  generationType?: number;
  algorithmName?: string;
  lotteryTypeId?: number;
  issueNo?: string;
  tier: number;
  tierName: string;
  betCount: number;
  price: number;
  qualityScore: number | null;
  status?: number;
  purchaseCount: number;
  generateTime?: string;
}

/** 智选方案详情 DTO (含号码包和依据卡片) */
export interface RecommendSchemeDetailDTO extends RecommendSchemeDTO {
  numbers: unknown;
  evidence: unknown;
  usedRuleIds: number[];
}

/** [后台] 分页查询智选方案 */
export function fetchRecommendSchemesAdmin(params: {
  page?: number;
  pageSize?: number;
  lotteryTypeId?: number;
  issueNo?: string;
  tier?: number;
  status?: number;
  generationType?: number;
}) {
  return request<PagedResult<RecommendSchemeDTO>>({
    url: '/RecommendSchemes/admin/list',
    method: 'get',
    params
  });
}

/** 获取智选方案详情 (含号码包) */
export function fetchRecommendSchemeDetail(recommendId: number) {
  return request<RecommendSchemeDetailDTO>({
    url: `/RecommendSchemes/${recommendId}`,
    method: 'get'
  });
}

/** [后台] 手动触发五层流水线重新生成 */
export function fetchRegenerateRecommendSchemes(lotteryTypeId?: number) {
  const url = lotteryTypeId
    ? `/RecommendSchemes/admin/regenerate?lotteryTypeId=${lotteryTypeId}`
    : '/RecommendSchemes/admin/regenerate';
  return request<{ jobId: string }>({
    url,
    method: 'post'
  });
}

/** 获取彩种期号列表 */
export function fetchLotteryIssues(lotteryTypeId: number) {
  return request<IssueItemDTO[]>({
    url: `/Lottery/issues/${lotteryTypeId}`
  });
}

/** 管理端：分页搜索期号 */
export function fetchAdminIssueSearch(data: AdminIssueSearchParams) {
  return request<PagedIssuesResult>({
    url: '/Lottery/admin/issues/search',
    method: 'post',
    data
  });
}

/** 管理端：手动开奖 */
export function fetchAdminIssueDraw(issueId: number, data: AdminIssueDrawBody) {
  return request<AdminIssueDTO>({
    url: `/Lottery/admin/issues/${issueId}/draw`,
    method: 'put',
    data
  });
}

/** 管理端：编辑期号 */
export function fetchAdminIssueUpdate(issueId: number, data: AdminIssueUpdateBody) {
  return request<AdminIssueDTO>({
    url: `/Lottery/admin/issues/${issueId}`,
    method: 'put',
    data
  });
}

/** 管理端：新增期号 */
export function fetchAdminIssueCreate(data: AdminIssueCreateBody) {
  return request<AdminIssueDTO>({
    url: '/Lottery/admin/issues',
    method: 'post',
    data
  });
}

/** 管理端：删除期号（仅未开奖可删） */
export function fetchAdminIssueDelete(issueId: number) {
  return request<boolean>({
    url: `/Lottery/admin/issues/${issueId}`,
    method: 'delete'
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

// ===================== 赛事管理（admin） =====================

/** 管理端赛事DTO */
export interface AdminMatchDTO {
  id: number;
  matchId: number;
  matchNum: string | null;
  matchNumDate: string | null;
  businessDate: string | null;
  matchDate: string | null;
  matchTime: string | null;
  weekDay: string | null;
  matchStatus: string | null;
  sellStatus: string | null;
  leagueId: number | null;
  leagueName: string | null;
  leagueShortName: string | null;
  backColor: string | null;
  homeTeamId: number | null;
  homeTeam: string | null;
  homeTeamShort: string | null;
  awayTeamId: number | null;
  awayTeam: string | null;
  awayTeamShort: string | null;
  goalLine: string | null;
  fullScore: string | null;
  halfScore: string | null;
  remark: string | null;
  isCancelled: boolean;
  isDeleted: boolean;
  createTime: string | null;
  updateTime: string | null;
  odds?: Record<string, MatchOddsValue> | null;
}

/** 赛事赔率值（含涨跌趋势） */
export interface MatchOddsValue {
  h: string | null;
  d?: string | null;
  a: string | null;
  goalLine?: string | null;
  hTrend?: number | null;
  dTrend?: number | null;
  aTrend?: number | null;
  poolStatus?: string | null;
  [key: string]: unknown;
}

/** 赔率变化历史项 */
export interface OddsHistoryItem {
  id: number;
  matchId: number;
  sportType: number;
  poolCode: string;
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  trend: number;
  changeTime: string;
}

/** 赔率变化历史搜索参数 */
export interface OddsHistoryParams {
  matchId: number;
  sportType: number;
  page?: number;
  pageSize?: number;
}

/** 赔率变化历史分页结果 */
export interface PagedOddsHistoryResult {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: OddsHistoryItem[];
}

/** 管理端赛事分页结果 */
export interface PagedAdminMatchesResult {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: AdminMatchDTO[];
}

/** 管理端赛事分页搜索参数 */
export interface AdminMatchSearchParams {
  page?: number;
  pageSize?: number;
  leagueName?: string;
  teamName?: string;
  sellStatus?: string;
  matchStatus?: string;
  startDate?: string;
  endDate?: string;
  defaultSelling?: boolean;
}

/** 管理端赛事编辑请求体 */
export interface AdminMatchUpdateBody {
  sellStatus?: string;
  matchStatus?: string;
  matchTime?: string;
  matchDate?: string;
  fullScore?: string;
  halfScore?: string;
  goalLine?: string;
  remark?: string;
}

/** 管理端：足球赛事分页搜索 */
export function fetchAdminFootballSearch(data: AdminMatchSearchParams) {
  return request<PagedAdminMatchesResult>({
    url: '/Matches/admin/football/search',
    method: 'post',
    data
  });
}

/** 管理端：篮球赛事分页搜索 */
export function fetchAdminBasketballSearch(data: AdminMatchSearchParams) {
  return request<PagedAdminMatchesResult>({
    url: '/Matches/admin/basketball/search',
    method: 'post',
    data
  });
}

/** 管理端：获取赔率变化历史 */
export function fetchOddsHistory(params: OddsHistoryParams) {
  return request<PagedOddsHistoryResult>({
    url: '/Matches/admin/odds-history',
    method: 'get',
    params
  });
}

/** 管理端：编辑足球赛事 */
export function fetchAdminFootballUpdate(matchId: number, data: AdminMatchUpdateBody) {
  return request<AdminMatchDTO>({
    url: `/Matches/admin/football/${matchId}`,
    method: 'put',
    data
  });
}

/** 管理端：编辑篮球赛事 */
export function fetchAdminBasketballUpdate(matchId: number, data: AdminMatchUpdateBody) {
  return request<AdminMatchDTO>({
    url: `/Matches/admin/basketball/${matchId}`,
    method: 'put',
    data
  });
}

/** 获取会员方案列表 */
export function fetchMemberPlans() {
  return request<MemberPlanDTO[]>({
    url: '/Members/plans'
  });
}

/** 会员方案创建/更新请求体 */
export interface MemberPlanFormData {
  planName: string;
  planType: number;
  memberType: number;
  durationDays: number;
  price: number;
  discountRate: number;
  benefits?: string | null;
  planDescription?: string | null;
  isActive: boolean;
  planCategory?: string | null;
  coverageLotteryIds?: string | null;
  discountMode?: string | null;
  discountConfig?: string | null;
  sortOrder?: number;
}

/** 新增会员方案 */
export function fetchCreateMemberPlan(data: MemberPlanFormData) {
  return request<MemberPlanDTO>({
    url: '/Members/plans',
    method: 'post',
    data
  });
}

/** 更新会员方案 */
export function fetchUpdateMemberPlan(planId: number, data: MemberPlanFormData) {
  return request<MemberPlanDTO>({
    url: `/Members/plans/${planId}`,
    method: 'put',
    data
  });
}

/** 删除会员方案 */
export function fetchDeleteMemberPlan(planId: number) {
  return request<boolean>({
    url: `/Members/plans/${planId}`,
    method: 'delete'
  });
}

// ===== 定价模型 =====

export interface PricingModelDTO {
  modelId: number;
  modelGuid?: string;
  modelName: string;
  memberCategory: string;
  scope: string;
  pricingMode: string;
  coverageLotteryIds: string | null;
  unitPrices: string | null;
  discountConfig: string | null;
  periodMultipliers: string | null;
  fixedPrices: string | null;
  isActive: boolean;
  sortOrder: number;
  createTime?: string;
  updateTime?: string;
}

export interface PricingModelFormData {
  modelName: string;
  memberCategory: string;
  scope: string;
  pricingMode: string;
  coverageLotteryIds?: string | null;
  unitPrices?: string | null;
  discountConfig?: string | null;
  periodMultipliers?: string | null;
  fixedPrices?: string | null;
  isActive: boolean;
  sortOrder: number;
}

/** 获取定价模型列表(后台, 含停用) */
export function fetchPricingModels() {
  return request<PricingModelDTO[]>({
    url: '/Members/admin/pricing-models',
    method: 'get'
  });
}

/** 新增定价模型 */
export function fetchCreatePricingModel(data: PricingModelFormData) {
  return request<PricingModelDTO>({
    url: '/Members/admin/pricing-models',
    method: 'post',
    data
  });
}

/** 更新定价模型 */
export function fetchUpdatePricingModel(modelId: number, data: PricingModelFormData) {
  return request<PricingModelDTO>({
    url: `/Members/admin/pricing-models/${modelId}`,
    method: 'put',
    data
  });
}

/** 删除定价模型 */
export function fetchDeletePricingModel(modelId: number) {
  return request<boolean>({
    url: `/Members/admin/pricing-models/${modelId}`,
    method: 'delete'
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

/** 更新用户资料 */
export interface UserUpdateBody {
  userName?: string;
  nickname?: string;
  realName?: string;
  email?: string;
  mobile?: string;
  gender?: number;
  avatar?: string;
  permissionLevel?: number;
}

export function fetchUpdateUser(userGuid: string, data: UserUpdateBody) {
  return request<UserDetailDTO>({
    url: `/Users/${userGuid}`,
    method: 'put',
    data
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
  icon: string | null;
  color: string | null;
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
  icon?: string | null;
  color?: string | null;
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
  tradeStatus?: number;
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

/** 按参数键获取系统设置详情 */
export function fetchSystemSettingByKey(settingKey: string) {
  return request<SystemSettingDTO>({
    url: `/SystemSettings/key/${settingKey}`,
    method: 'get'
  });
}

/** 获取App端配置（公开接口，无需鉴权） */
export function fetchAppConfig() {
  return request<Record<string, string>>({
    url: '/SystemSettings/app-config',
    method: 'get'
  });
}

/** 支付配置行（由 payment_ 前缀的系统设置派生） */
export interface PaymentConfigRow {
  /** 分组内的逻辑行ID（payment_index 形式） */
  rowId: string;
  /** 支付方式名称（按 settingKey 前缀分组） */
  payMethod: string;
  /** 商户号 */
  merchantId: string;
  /** 密钥 */
  secret: string;
  /** 回调地址 */
  callbackUrl: string;
  /** 是否启用 */
  enabled: boolean;
  /** 原始设置ID列表（用于保存时回写） */
  settingIds: number[];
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

// ===================== 彩种管理 =====================

/** 彩种详情DTO（含规则） */
export interface LotteryTypeDTO {
  lotteryId: number;
  lotteryCode: string;
  lotteryName: string;
  lotteryCategory: number;
  lotteryCategoryName: string;
  description: string | null;
  iconUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  isHot: boolean;
  saleStartTime: string | null;
  saleEndTime: string | null;
  drawFrequency: number;
  drawFrequencyName: string;
  drawTime: string | null;
  rules: string | null;
  officialRules: string | null;
  createTime: string;
  updateTime: string;
}

/** 彩种新增/编辑请求体（不含主键 lotteryId 和业务唯一键 lotteryCode） */
export interface LotteryTypeUpdateBody {
  lotteryName: string;
  lotteryCategory: number;
  description?: string | null;
  iconUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  isHot: boolean;
  saleStartTime?: string | null;
  saleEndTime?: string | null;
  drawFrequency: number;
  drawTime?: string | null;
  rules?: string | null;
  officialRules?: string | null;
}

/** 获取彩种列表 */
export function fetchLotteryTypeList(category?: number, isActive?: boolean) {
  return request<LotteryTypeDTO[]>({
    url: '/LotteryTypes',
    method: 'get',
    params: { category, isActive }
  });
}

/** 获取彩种详情 */
export function fetchLotteryTypeDetail(id: number) {
  return request<LotteryTypeDTO>({ url: `/LotteryTypes/${id}`, method: 'get' });
}

/** 新增彩种（code 为业务唯一键，走 query 参数） */
export function fetchLotteryTypeCreate(code: string, data: LotteryTypeUpdateBody) {
  return request<LotteryTypeDTO>({
    url: '/LotteryTypes',
    method: 'post',
    params: { code },
    data
  });
}

/** 编辑彩种 */
export function fetchLotteryTypeUpdate(id: number, data: LotteryTypeUpdateBody) {
  return request<LotteryTypeDTO>({ url: `/LotteryTypes/${id}`, method: 'put', data });
}
