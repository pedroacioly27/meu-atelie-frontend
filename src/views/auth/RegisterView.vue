<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand center">
        <span class="brand-mark"> B </span>

        <div>
          <strong>Biscuit</strong>
          <small>Manager</small>
        </div>
      </div>

      <div class="login-heading">
        <span class="eyebrow"> Comece agora </span>

        <h1>Criar sua conta</h1>

        <p>
          Cadastre-se para começar a organizar suas encomendas e suas medidas.
        </p>
      </div>

      <form @submit.prevent="register">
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

        <button class="primary full" type="submit" :disabled="loading">
          {{ loading ? "Criando..." : "Criar conta" }}
        </button>
      </form>
      <br />
      <div class="login-register">
        <span> Já possui uma conta? </span>

        <RouterLink to="/login"> Entrar </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

import { useRouter, RouterLink } from "vue-router";

import api from "../../services/api";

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
