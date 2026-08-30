import { defineStore } from 'pinia';
import { getMe, login, } from '../services/auth.service';
export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: localStorage.getItem('token'),
    }),
    getters: {
        isAuthenticated: (state) => !!state.token,
    },
    actions: {
        async signIn(email, password) {
            const data = await login(email, password);
            this.token = data.access_token;
            localStorage.setItem('token', data.access_token);
            this.user =
                data.user ??
                    await getMe();
        },
        async loadUser() {
            if (!this.token) {
                return;
            }
            try {
                this.user = await getMe();
            }
            catch {
                this.signOut();
            }
        },
        signOut() {
            this.token = null;
            this.user = null;
            localStorage.removeItem('token');
        },
    },
});
