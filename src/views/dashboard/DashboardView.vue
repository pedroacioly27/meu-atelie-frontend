<template>
  <AppLayout>
    <div class="welcome">
      <div>
        <span class="eyebrow"> Resumo </span>

        <h2>
          Olá,
          {{ auth.user?.name?.split(" ")[0] || "artesã(o)" }}
          👋
        </h2>

        <p>Tenha suas medidas sempre à mão.</p>
      </div>

      <RouterLink class="primary" to="/orders/new">
        + Nova encomenda
      </RouterLink>
    </div>

    <div class="stats">
      <div class="stat">
        <span> Encomendas </span>

        <strong>
          {{ orders.length }}
        </strong>

        <small> Cadastradas </small>
      </div>

      <div class="stat">
        <span> Peças </span>

        <strong>
          {{ totalPieces }}
        </strong>

        <small> Nas encomendas </small>
      </div>

      <div class="stat">
        <span> Última encomenda </span>

        <strong>
          {{ latestOrder?.clientName || "—" }}
        </strong>

        <small>
          {{ latestOrder?.description || "Nenhuma ainda" }}
        </small>
      </div>
    </div>

    <div class="section-head">
      <div>
        <h2>Encomendas recentes</h2>

        <p>Consulte rapidamente suas últimas encomendas.</p>
      </div>

      <RouterLink to="/orders"> Ver todas → </RouterLink>
    </div>

    <div v-if="loading" class="empty">Carregando...</div>

    <div v-else-if="!orders.length" class="empty">
      Você ainda não possui encomendas.
    </div>

    <div v-else class="order-list">
      <RouterLink
        v-for="order in orders.slice(0, 5)"
        :key="order.id"
        :to="`/orders/${order.id}`"
        class="order-row"
      >
        <span class="avatar">
          {{ order.clientName.charAt(0).toUpperCase() }}
        </span>

        <div>
          <strong>
            {{ order.clientName }}
          </strong>

          <small>
            {{ order.description || "Sem descrição" }}
          </small>
        </div>

        <span class="count">
          {{ order.pieces?.length ?? 0 }}
          peças
        </span>

        <b> → </b>
      </RouterLink>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";

import { RouterLink } from "vue-router";

import AppLayout from "../../layouts/AppLayout.vue";

import { useAuthStore } from "../../stores/auth";

import { getOrders } from "../../services/orders.service";

import type { Order } from "../../types";

const auth = useAuthStore();

const orders = ref<Order[]>([]);

const loading = ref(true);

const totalPieces = computed(() => {
  return orders.value.reduce(
    (sum, order) => sum + (order.pieces?.length || 0),
    0,
  );
});

const latestOrder = computed(() => {
  return [...orders.value].sort((a, b) => b.id - a.id)[0];
});

onMounted(async () => {
  try {
    const data = await getOrders();

    orders.value = data.sort((a, b) => b.id - a.id);
  } finally {
    loading.value = false;
  }
});
</script>
