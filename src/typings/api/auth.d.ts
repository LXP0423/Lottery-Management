declare namespace Api {
  /**
   * namespace Auth
   *
   * 对接后端 /api/Users 接口
   */
  namespace Auth {
    /** 登录返回数据 */
    interface LoginToken {
      token: string;
      refreshToken: string;
      user?: UserInfo;
    }

    /** 用户信息 */
    interface UserInfo {
      userId: string;
      userName: string;
      /** 角色 (R_SUPER / R_ADMIN) */
      roles: string[];
      /** 权限按钮 */
      buttons: string[];
      /** 昵称 */
      nickName?: string;
      /** 邮箱 */
      email?: string;
      /** 手机号 */
      mobile?: string;
      /** 权限等级 1-6 */
      permissionLevel?: number;
      /** 状态 0-禁用 1-正常 */
      status?: number;
    }
  }
}
