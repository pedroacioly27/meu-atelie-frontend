
<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand center auth-brand">
        <img :src="logo" alt="Meu Ateliê" class="auth-brand-logo" />
      </div>

      <div class="login-heading">
        <span class="eyebrow">Comece agora</span>
        <h1>Criar sua conta</h1>
        <p>
          Cadastre-se para começar a organizar suas encomendas e suas medidas.
        </p>
      </div>

      <form class="auth-form" @submit.prevent="register">
        <label>
          Nome
          <input
            v-model="name"
            type="text"
            placeholder="Digite seu nome"
            required
          />
        </label>

        <label>
          E-mail
          <input
            v-model="email"
            type="email"
            placeholder="seu@email.com"
            required
          />
        </label>

        <label>
          Senha
          <input
            v-model="password"
            type="password"
            placeholder="••••••••"
            required
          />
        </label>

        <div v-if="error" class="alert">
          {{ error }}
        </div>

        <div v-if="success" class="success">
          {{ success }}
        </div>

        <button class="primary full auth-button" type="submit" :disabled="loading">
          {{ loading ? "Criando..." : "Criar conta" }}
        </button>
      </form>

      <div class="login-register">
        <span>Já possui uma conta?</span>
        <RouterLink to="/login">Entrar</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import api from "../../services/api";
import logo from "../../assets/logo-meu-atelie.png";

const router = useRouter();

const name = ref("");
const email = ref("");
const password = ref("");
const error = ref("");
const success = ref("");
const loading = ref(false);

async function register() {
  error.value = "";
  success.value = "";
  loading.value = true;

  try {
    await api.post("/users", {
      name: name.value,
      email: email.value,
      password: password.value,
    });

    success.value = "Conta criada com sucesso!";

    name.value = "";
    email.value = "";
    password.value = "";

    setTimeout(() => {
      router.push("/login");
    }, 1000);
  } catch (e: any) {
    const message = e.response?.data?.message;

    if (Array.isArray(message)) {
      error.value = message.join(", ");
    } else {
      error.value = message || "Erro ao criar usuário.";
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
