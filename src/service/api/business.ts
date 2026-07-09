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
