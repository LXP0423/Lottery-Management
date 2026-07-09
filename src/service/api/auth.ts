import { request } from '../request';

/**
 * 登录 (对接后端 /api/Users/login)
 *
 * @param userName 用户名/手机号/邮箱
 * @param password 密码
 */
export function fetchLogin(userName: string, password: string) {
  return request<Api.Auth.LoginToken>({
    url: '/Users/login',
    method: 'post',
    data: {
      username: userName,
      password
    }
  });
}

/** 获取用户信息 (对接后端 /api/Users/getUserInfo) */
export function fetchGetUserInfo() {
  return request<Api.Auth.UserInfo>({ url: '/Users/getUserInfo' });
}

/**
 * 刷新Token
 *
 * @param refreshToken 刷新令牌
 */
export function fetchRefreshToken(refreshToken: string) {
  return request<Api.Auth.LoginToken>({
    url: '/Users/refreshToken',
    method: 'post',
    data: {
      refreshToken
    }
  });
}
