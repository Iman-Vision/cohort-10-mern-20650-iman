import client from './client';
import type { ApiSuccessResponse } from '../types/api';
import type { AuthUserData, LoginPayload, SignupPayload, User } from '../types/auth';

export const signupApi = (payload: SignupPayload): Promise<User> =>
  client
    .post<ApiSuccessResponse<AuthUserData>>('/api/auth/signup', payload)
    .then((response) => response.data.data.user);

export const loginApi = (payload: LoginPayload): Promise<User> =>
  client
    .post<ApiSuccessResponse<AuthUserData>>('/api/auth/login', payload)
    .then((response) => response.data.data.user);

export const checkEmailApi = (email: string): Promise<boolean> =>
  client
    .post<ApiSuccessResponse<{ exists: boolean }>>('/api/auth/check-email', { email })
    .then((response) => response.data.data.exists);

export const forgotPasswordApi = (email: string): Promise<void> =>
  client.post('/api/auth/forgot-password', { email }).then(() => undefined);

export const resetPasswordApi = (token: string, password: string): Promise<User> =>
  client
    .post<ApiSuccessResponse<AuthUserData>>('/api/auth/reset-password', { token, password })
    .then((response) => response.data.data.user);

export const logoutApi = (): Promise<void> => client.post('/api/auth/logout').then(() => undefined);

export const getMeApi = (): Promise<User> =>
  client
    .get<ApiSuccessResponse<AuthUserData>>('/api/users/me')
    .then((response) => response.data.data.user);
