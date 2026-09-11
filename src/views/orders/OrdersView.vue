```vue
<template>
  <AppLayout>
    <div class="page-actions">
      <div>
        <span class="eyebrow">
          Organização
        </span>

        <h2>
          Suas encomendas
        </h2>

        <p>
          Pesquise pelo nome da cliente
          e encontre o modelo certo.
        </p>
      </div>

      <RouterLink
        class="primary"
        to="/orders/new"
      >
        + Nova encomenda
      </RouterLink>
    </div>

    <div class="search">
      <span>
        ⌕
      </span>

      <input
        v-model="search"
        placeholder="Buscar pelo nome da cliente..."
      />
    </div>

    <div
      v-if="loading"
      class="empty"
    >
      Carregando...
    </div>

    <div
      v-else-if="!filtered.length"
      class="empty"
    >
      <strong>
        Nenhuma encomenda encontrada
      </strong>

      <span>
        Tente outro nome ou cadastre
        uma nova encomenda.
      </span>
    </div>

    <div
      v-else
      class="cards"
    >
      <div
        v-for="order in filtered"
        :key="order.id"
        class="order-card"
      >
        <!-- LIXEIRA -->
        <button
          class="delete-order"
          type="button"
          title="Excluir encomenda"
          @click.stop="removeOrder(order.id)"
        >
          <span class="trash-icon">
            <span class="trash-handle"></span>
            <span class="trash-lid"></span>
            <span class="trash-body"></span>
          </span>
        </button>

        <!-- CARD -->
        <RouterLink
          :to="`/orders/${order.id}`"
          class="order-card-link"
        >
          <div class="card-top">
            <span class="avatar large">
              {{
                order.clientName
                  .charAt(0)
                  .toUpperCase()
              }}
            </span>

            <span class="id">
              #{{ order.id }}
            </span>
          </div>

          <h3>
            {{ order.clientName }}
          </h3>

          <p>
            {{
              order.description
              || 'Sem descrição'
            }}
          </p>

          <div class="card-bottom">
            <span>
              {{ order.pieces?.length ?? 0 }}
              peça(s)
            </span>

            <b>
              Ver encomenda →
            </b>
          </div>
        </RouterLink>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
} from 'vue'

import {
  RouterLink,
} from 'vue-router'

import AppLayout from '../../layouts/AppLayout.vue'

import {
  getOrders,
  deleteOrder,
} from '../../services/orders.service'

import type {
  Order,
} from '../../types'

const orders = ref<Order[]>([])

const search = ref('')

const loading = ref(true)

const filtered = computed(() => {
  return [...orders.value]
    .filter(
      (order) =>
        order.clientName
          .toLowerCase()
          .includes(
            search.value.toLowerCase(),
          ),
    )
    .sort((a, b) => b.id - a.id)
})

onMounted(async () => {
  try {
    orders.value = await getOrders()
  } finally {
    loading.value = false
  }
})

async function removeOrder(id: number) {
  const confirmed = confirm(
    'Tem certeza que deseja excluir esta encomenda?',
  )

  if (!confirmed) {
    return
  }

  try {
    await deleteOrder(id)

    orders.value = orders.value.filter(
      (order) => order.id !== id,
    )
  } catch (error) {
    alert(
      'Não foi possível excluir a encomenda.',
    )
  }
}
</script>
```
