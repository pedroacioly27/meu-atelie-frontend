<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <img :src="logo" alt="Meu Ateliê" class="brand-logo" />
      </div>

      <nav>
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/finance">Financeiro</RouterLink>
        <RouterLink to="/orders">Encomendas</RouterLink>
        <RouterLink to="/pieces/search">Peças</RouterLink>
        <RouterLink to="/profile">Perfil</RouterLink>
      </nav>

      <button class="logout" @click="logout">Sair</button>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <span class="eyebrow">Meu Ateliê</span>
          <h1>{{ title }}</h1>
        </div>

        <div class="user-chip">
          <span>{{ auth.user?.name }}</span>
        </div>
      </header>

      <section class="content">
        <slot />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import { useAuthStore } from "../stores/auth";
import logo from "../assets/logo-meu-atelie.png";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const title = computed(() => {
  if (route.path === "/") {
    return "Visão geral";
  }

  if (route.path.startsWith("/finance")) {
    return "Financeiro";
  }

  if (route.path.startsWith("/orders")) {
    return "Encomendas";
  }

  if (route.path.startsWith("/pieces")) {
    return "Peças";
  }

  if (route.path.startsWith("/profile")) {
    return "Meu perfil";
  }

  return "Meu Ateliê";
});

function logout() {
  auth.signOut();
  router.push("/login");
}
</script>

<style scoped>
.brand {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 12px 16px 24px;
}

.brand-logo {
  display: block;
  width: 100%;
  max-width: 210px;
  height: auto;
  object-fit: contain;
}

/* Ajuste da logo no menu mobile */
@media (max-width: 620px) {
  .brand {
    padding: 0;
  }

  .brand-logo {
    width: 85px;
    max-width: 85px;
    max-height: 44px;
    object-fit: contain;
  }
}
</style>
