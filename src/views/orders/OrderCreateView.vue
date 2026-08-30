<template>

  <AppLayout>

    <div class="form-page">

      <RouterLink
        to="/orders"
        class="back"
      >
        ← Voltar
      </RouterLink>

      <div class="form-card">

        <span class="eyebrow">
          Nova encomenda
        </span>

        <h2>
          Cadastre uma encomenda
        </h2>

        <p>
          Depois você poderá adicionar
          as peças e suas partes.
        </p>

        <form
          @submit.prevent="submit"
        >

          <label>
            Nome da cliente

            <input
              v-model="clientName"
              required
              placeholder="Ex.: Maria Silva"
            />
          </label>

          <label>
            Descrição

            <textarea
              v-model="description"
              rows="4"
              placeholder="Ex.: Aniversário, tema safari..."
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
            :disabled="loading"
          >
            {{
              loading
                ? 'Salvando...'
                : 'Cadastrar encomenda'
            }}
          </button>

        </form>

      </div>

    </div>

  </AppLayout>

</template>

<script setup lang="ts">
import {
  ref,
} from 'vue'

import {
  useRouter,
  RouterLink,
} from 'vue-router'

import AppLayout from '../../layouts/AppLayout.vue'

import {
  createOrder,
} from '../../services/orders.service'

const router = useRouter()

const clientName = ref('')

const description = ref('')

const error = ref('')

const loading = ref(false)

async function submit() {

  loading.value = true

  error.value = ''

  try {

    const order =
      await createOrder({
        clientName:
          clientName.value,

        description:
          description.value,
      })

    router.push(
      `/orders/${order.id}`,
    )

  } catch (e: any) {

    error.value =
      e.response?.data?.message ||
      'Erro ao cadastrar.'

  } finally {

    loading.value = false

  }
}
</script>