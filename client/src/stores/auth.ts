import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login as loginApi, me as meApi } from '../api/auth';

interface User {
  id: string;
  username: string;
  email: string;
  avatar: string;
}

export const useAuthStore = defineStore('userAuth', () => {
  const user = ref<User | null>(null);
  const token = ref<string>(localStorage.getItem('userAccessToken') || '');
  const isLoggedIn = computed(() => !!token.value);

  async function login(username: string, password: string) {
    const res: any = await loginApi({ username, password });
    token.value = res.data.accessToken;
    user.value = res.data.user;
    localStorage.setItem('userAccessToken', res.data.accessToken);
    localStorage.setItem('userRefreshToken', res.data.refreshToken);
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
    localStorage.removeItem('userAccessToken');
    localStorage.removeItem('userRefreshToken');
  }

  return { user, token, isLoggedIn, login, fetchUser, logout };
});
