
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

      <form class="auth-form" @submit.prevent="submit">
        <label>
          E-mail
          <input
            v-model="email"
            type="email"
            name="email"
            autocomplete="username"
            required
            placeholder="seu@email.com"
          />
        </label>

        <label>
          Senha
          <input
            v-model="password"
            type="password"
            name="password"
          autocomplete="current-password"
            required
            placeholder="••••••••"
          />
        </label>

        <div v-if="error" class="alert">
          {{ error }}
        </div>

        <button class="primary full auth-button" type="submit" :disabled="loading">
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

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.auth-form label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #704d4c;
  font-size: 13px;
  font-weight: 600;
}

.auth-form input {
  width: 100%;
  box-sizing: border-box;
  padding: 13px 15px;
  border: 1px solid #eacbd5;
  border-radius: 12px;
  background: #fffafb;
  color: #704d4c;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.auth-form input::placeholder {
  color: #c4a5ae;
}

.auth-form input:focus {
  border-color: #d58ba4;
  box-shadow: 0 0 0 3px rgba(213, 139, 164, 0.13);
}

.auth-button {
  margin-top: 4px;
  transition: background 0.2s, transform 0.2s;
}

.auth-button:not(:disabled):hover {
  transform: translateY(-1px);
}

.auth-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.login-register {
  margin-top: 24px;
}

@media (max-width: 480px) {
  .auth-brand-logo {
    width: 150px;
  }
}
</style>
