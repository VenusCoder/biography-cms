import request from './request';

export function register(data: { username: string; password: string; email?: string }) {
  return request.post('/users/register', data);
}

export function login(data: { username: string; password: string }) {
  return request.post('/users/login', data);
}

export function refreshToken(refreshToken: string) {
  return request.post('/users/refresh', { refreshToken });
}

export function me() {
  return request.get('/users/me');
}
