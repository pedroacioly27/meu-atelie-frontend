<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark"> B </span>

        <div>
          <strong>Biscuit</strong>
          <small>Manager</small>
        </div>
      </div>

      <nav>
        <RouterLink to="/"> Home </RouterLink>

        <RouterLink to="/orders"> Encomendas </RouterLink>

        <RouterLink to="/pieces/search"> Peças </RouterLink>

        <RouterLink to="/profile"> Perfil </RouterLink>
      </nav>

      <button class="logout" @click="logout">Sair</button>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <span class="eyebrow"> Biscuit Manager </span>

          <h1>
            {{ title }}
          </h1>
        </div>

        <div class="user-chip">
          
          <span>
            {{ auth.user?.name }}
          </span>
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

const route = useRoute();

const router = useRouter();

const auth = useAuthStore();

const title = computed(() => {
  if (route.path === "/") {
    return "Visão geral";
  }

  if (route.path.startsWith("/orders")) {
    return "Encomendas";
  }

  return "Meu perfil";
});

function logout() {
  auth.signOut();

  router.push("/login");
}
</script>
