import { defineStore } from 'pinia';
import { ref } from 'vue';
import { login as loginApi, me as meApi } from '../api/auth';
import router from '../router';

interface AdminUser {
  id: string;
  username: string;
  role: string;
  avatar: string;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AdminUser | null>(null);
  const token = ref<string>(localStorage.getItem('accessToken') || '');

  async function login(username: string, password: string) {
    const res: any = await loginApi({ username, password });
    token.value = res.data.accessToken;
    user.value = res.data.user;
    localStorage.setItem('accessToken', res.data.accessToken);
    localStorage.setItem('refreshToken', res.data.refreshToken);
    return res;
  }

  async function fetchUser() {
    try {
      const res: any = await meApi();
      user.value = res.data;
    } catch {
      logout();
    }
  }

  function logout() {
    token.value = '';
    user.value = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  }

  return { user, token, login, fetchUser, logout };
});
