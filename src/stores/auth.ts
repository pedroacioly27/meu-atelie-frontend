import { defineStore } from 'pinia'

import {
  getMe,
  login,
} from '../services/auth.service'

import type {
  User,
} from '../types'

export const useAuthStore = defineStore(
  'auth',
  {
    state: () => ({
      user: null as User | null,

      token: localStorage.getItem(
        'token',
      ) as string | null,
    }),

    getters: {
      isAuthenticated: (state) =>
        !!state.token,
    },

    actions: {
      async signIn(
        email: string,
        password: string,
      ) {
        const data = await login(
          email,
          password,
        )

        this.token = data.access_token

        localStorage.setItem(
          'token',
          data.access_token,
        )

        this.user =
          data.user ??
          await getMe()
      },

      async loadUser() {
        if (!this.token) {
          return
        }

        try {
          this.user = await getMe()
        } catch {
          this.signOut()
        }
      },

      signOut() {
        this.token = null
        this.user = null

        localStorage.removeItem(
          'token',
        )
      },
    },
  },
)