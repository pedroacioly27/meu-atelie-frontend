<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand center auth-brand">
        <img :src="logo" alt="Meu Ateliê" class="auth-brand-logo" />
      </div>

      <div class="login-heading">
        <span class="eyebrow">Bem-vinda de volta</span>

        <h1>Entre na sua conta</h1>

        <p>Organize suas encomendas e encontre suas medidas com facilidade.</p>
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

        <div v-if="error" class="alert">
          {{ error }}
        </div>

        <button class="primary full" type="submit" :disabled="loading">
          {{ loading ? "Entrando..." : "Entrar" }}
        </button>
      </form>

      <div class="login-register">
        <span>Ainda não tem uma conta?</span>

        <RouterLink to="/register">Criar conta</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import logo from "../../assets/logo-meu-atelie.png";

const router = useRouter();
const auth = useAuthStore();

const email = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

async function submit() {
  loading.value = true;
  error.value = "";

  try {
    await auth.signIn(email.value, password.value);
    router.push("/");
  } catch (e: any) {
    if (e.response?.status === 401) {
      error.value = "E-mail ou senha incorretos.";
    } else if (e.response?.status === 400) {
      error.value = "Verifique os dados informados.";
    } else if (!e.response) {
      error.value = "Não foi possível conectar ao servidor.";
    } else {
      error.value = "Não foi possível entrar. Tente novamente.";
    }
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth-brand-logo {
  display: block;
  width: 170px;
  max-width: 100%;
  height: auto;
  object-fit: contain;
  margin: 0 auto;
}

.login-register {
  margin-top: 24px;
}
</style>
