
<template>
  <AppLayout>
    <div class="form-page">
      <RouterLink to="/orders" class="back">
        <span>←</span>
        Voltar para encomendas
      </RouterLink>

      <div class="form-card">
        <div class="form-icon">
          <span>♡</span>
        </div>

        <span class="eyebrow">Nova encomenda</span>

        <h2>Vamos começar?</h2>

        <p class="form-description">
          Cadastre os dados da sua nova encomenda. Depois você poderá
          adicionar as peças e suas partes.
        </p>

        <form @submit.prevent="submit">
          <label>
            Nome da cliente

            <input
              v-model="clientName"
              type="text"
              maxlength="150"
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
            ></textarea>
          </label>

          <label>
            Data de entrega

            <input
              v-model="deliveryDate"
              type="date"
            />

            <small>
              Opcional. Você pode definir a data posteriormente.
            </small>
          </label>

          <div v-if="error" class="alert">
            {{ error }}
          </div>

          <button
            class="primary full"
            type="submit"
            :disabled="loading || !clientName.trim()"
          >
            {{ loading ? "Salvando..." : "Cadastrar encomenda" }}
          </button>
        </form>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";

import AppLayout from "../../layouts/AppLayout.vue";
import { createOrder } from "../../services/orders.service";

const router = useRouter();

const clientName = ref("");
const description = ref("");
const deliveryDate = ref("");
const error = ref("");
const loading = ref(false);

async function submit() {
  loading.value = true;
  error.value = "";

  try {
    const order = await createOrder({
      clientName: clientName.value,
      description: description.value,
      deliveryDate: deliveryDate.value || null,
    });

    router.push(`/orders/${order.id}`);
  } catch (e: any) {
    error.value =
      e.response?.data?.message || "Erro ao cadastrar.";
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.form-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  padding: 8px 0 40px;
  box-sizing: border-box;
}

/* VOLTAR */

.back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  color: #b96f89;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s;
}

.back:hover {
  color: #96566f;
}

.back span {
  font-size: 1.1rem;
}

/* CARTÃO DO FORMULÁRIO */

.form-card {
  width: min(100%, 570px);
  padding: 34px;
  box-sizing: border-box;
  border: 1px solid #eacbd5;
  border-radius: 22px;
  background: #fffbfc;
  box-shadow: 0 5px 20px rgba(185, 111, 137, 0.07);
}

/* ÍCONE */

.form-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 52px;
  height: 52px;
  margin-bottom: 20px;
  border-radius: 16px;
  background: #f9e8ee;
  color: #b96f89;
  font-size: 1.8rem;
}

/* TÍTULOS */

.eyebrow {
  display: block;
  margin-bottom: 8px;
  color: #b96f89;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.form-card h2 {
  margin: 0;
  color: #704d4c;
  font-size: 1.65rem;
  font-weight: 700;
}

.form-description {
  margin: 10px 0 28px;
  color: #987f83;
  font-size: 0.92rem;
  line-height: 1.6;
}

/* FORMULÁRIO */

.form-card form {
  display: flex;
  flex-direction: column;
  gap: 19px;
}

.form-card label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #795b60;
  font-size: 0.9rem;
  font-weight: 600;
}

.form-card input,
.form-card textarea {
  width: 100%;
  min-height: 45px;
  padding: 11px 13px;
  box-sizing: border-box;
  border: 1px solid #e7cbd4;
  border-radius: 11px;
  outline: none;
  background: #fff;
  color: #704d4c;
  font-family: inherit;
  font-size: 0.92rem;
  font-weight: 400;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.form-card textarea {
  min-height: 110px;
  resize: vertical;
  line-height: 1.5;
}

.form-card input::placeholder,
.form-card textarea::placeholder {
  color: #b8a4a8;
}

.form-card input:focus,
.form-card textarea:focus {
  border-color: #d58ba4;
  box-shadow: 0 0 0 3px rgba(213, 139, 164, 0.15);
}

.form-card label small {
  color: #a18a8a;
  font-size: 0.78rem;
  font-weight: 400;
  line-height: 1.4;
}

/* BOTÃO */

.primary {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 47px;
  padding: 12px 18px;
  border: 1px solid #d58ba4;
  border-radius: 11px;
  background: #d58ba4;
  color: #fff;
  font-family: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.2s,
    border-color 0.2s,
    transform 0.2s;
}

.primary:hover:not(:disabled) {
  border-color: #b96f89;
  background: #b96f89;
  transform: translateY(-1px);
}

.primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.full {
  width: 100%;
  margin-top: 5px;
}

/* ERRO */

.alert {
  padding: 12px 14px;
  border: 1px solid #efcaca;
  border-radius: 10px;
  background: #fff2f2;
  color: #b65f5f;
  font-size: 0.86rem;
  line-height: 1.4;
}

/* RESPONSIVIDADE */

@media (max-width: 600px) {
  .form-page {
    gap: 18px;
    padding-top: 0;
  }

  .form-card {
    padding: 24px 20px;
    border-radius: 18px;
  }

  .form-card h2 {
    font-size: 1.45rem;
  }

  .form-description {
    margin-bottom: 23px;
  }
}
</style>
