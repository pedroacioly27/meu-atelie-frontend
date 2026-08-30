<template>
  <div class="login-page">
    <div class="login-card">

      <div class="brand center">
        <span class="brand-mark">
          B
        </span>

        <div>
          <strong>Biscuit</strong>
          <small>Manager</small>
        </div>
      </div>

      <div class="login-heading">
        <span class="eyebrow">
          Bem-vinda de volta
        </span>

        <h1>
          Entre na sua conta
        </h1>

        <p>
          Organize suas encomendas
          e encontre suas medidas
          com facilidade.
        </p>
      </div>

      <form @submit.prevent="submit">

        <label>
          E-mail

          <input
            v-model="email"
            type="email"
            required
            placeholder="seu@email.com"
          />
        </label>

        <label>
          Senha

          <input
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
          />
        </label>

        <div
          v-if="error"
          class="alert"
        >
          {{ error }}
        </div>

        <button
          class="primary full"
          type="submit"
          :disabled="loading"
        >
          {{
            loading
              ? 'Entrando...'
              : 'Entrar'
          }}
        </button>

      </form>
<br>
      <div class="login-register">
        <span>
          Ainda não tem uma conta?
        </span>

        <RouterLink to="/register">
          Criar conta
        </RouterLink>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
} from 'vue'

import {
  useRouter,
  RouterLink,
} from 'vue-router'

import {
  useAuthStore,
} from '../../stores/auth'

const router = useRouter()

const auth = useAuthStore()

const email = ref('')

const password = ref('')

const error = ref('')

const loading = ref(false)

async function submit() {
  loading.value = true
  error.value = ''

  try {
    await auth.signIn(
      email.value,
      password.value,
    )

    router.push('/')
  } catch (e: any) {
    error.value =
      e.response?.data?.message?.[0] ||
      e.response?.data?.message ||
      'Não foi possível entrar.'
  } finally {
    loading.value = false
  }
}
</script>