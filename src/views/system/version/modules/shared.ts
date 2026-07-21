import { fetchPlatformInfo, type PlatformDTO } from '@/service/api/business';

/** 客户端类型 */
export type ClientType = 'web' | 'h5' | 'android' | 'ios' | 'miniProgram';

/** 版本信息行（由 PlatformDTO 派生） */
export interface VersionRow {
  /** 客户端类型 */
  clientType: ClientType;
  /** 客户端类型中文名 */
  clientTypeName: string;
  /** 当前版本号 */
  currentVersion: string | null;
  /** 最低版本号（PlatformDTO 未提供该字段，保留占位） */
  minVersion: string | null;
  /** 下载地址 */
  downloadUrl: string | null;
  /** 是否强制升级（继承自平台级配置） */
  forceUpgrade: boolean;
  /** 更新说明 */
  upgradeDescription: string | null;
}

/** 客户端类型中文名映射 */
export const clientTypeNameMap: Record<ClientType, string> = {
  web: 'Web端',
  h5: 'H5端',
  android: 'Android',
  ios: 'iOS',
  miniProgram: '小程序'
};

/** 客户端类型选项 */
export const clientTypeOptions = (Object.keys(clientTypeNameMap) as ClientType[]).map(key => ({
  label: clientTypeNameMap[key],
  value: key
}));

/** 将 PlatformDTO 转换为版本信息行列表 */
export function platformToVersionRows(platform: PlatformDTO): VersionRow[] {
  return [
    {
      clientType: 'web',
      clientTypeName: clientTypeNameMap.web,
      currentVersion: platform.webVersion,
      minVersion: null,
      downloadUrl: null,
      forceUpgrade: platform.forceUpgrade,
      upgradeDescription: platform.upgradeDescription
    },
    {
      clientType: 'h5',
      clientTypeName: clientTypeNameMap.h5,
      currentVersion: platform.h5Version,
      minVersion: null,
      downloadUrl: null,
      forceUpgrade: platform.forceUpgrade,
      upgradeDescription: platform.upgradeDescription
    },
    {
      clientType: 'android',
      clientTypeName: clientTypeNameMap.android,
      currentVersion: platform.androidVersion,
      minVersion: null,
      downloadUrl: platform.androidDownloadUrl,
      forceUpgrade: platform.forceUpgrade,
      upgradeDescription: platform.upgradeDescription
    },
    {
      clientType: 'ios',
      clientTypeName: clientTypeNameMap.ios,
      currentVersion: platform.iosVersion,
      minVersion: null,
      downloadUrl: platform.iosDownloadUrl,
      forceUpgrade: platform.forceUpgrade,
      upgradeDescription: platform.upgradeDescription
    },
    {
      clientType: 'miniProgram',
      clientTypeName: clientTypeNameMap.miniProgram,
      currentVersion: platform.miniProgramVersion,
      minVersion: null,
      downloadUrl: null,
      forceUpgrade: platform.forceUpgrade,
      upgradeDescription: platform.upgradeDescription
    }
  ];
}

/** 版本编辑表单数据 */
export interface VersionEditForm {
  platformVersion: string;
  webVersion: string;
  h5Version: string;
  androidVersion: string;
  iosVersion: string;
  miniProgramVersion: string;
  androidDownloadUrl: string;
  iosDownloadUrl: string;
  forceUpgrade: boolean;
  upgradeDescription: string;
}

/** 根据 PlatformDTO 构造编辑表单 */
export function platformToEditForm(platform: PlatformDTO): VersionEditForm {
  return {
    platformVersion: platform.platformVersion || '',
    webVersion: platform.webVersion || '',
    h5Version: platform.h5Version || '',
    androidVersion: platform.androidVersion || '',
    iosVersion: platform.iosVersion || '',
    miniProgramVersion: platform.miniProgramVersion || '',
    androidDownloadUrl: platform.androidDownloadUrl || '',
    iosDownloadUrl: platform.iosDownloadUrl || '',
    forceUpgrade: platform.forceUpgrade,
    upgradeDescription: platform.upgradeDescription || ''
  };
}

/** 加载平台信息 */
export async function loadPlatformInfo() {
  return fetchPlatformInfo();
}
