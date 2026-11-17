<template>
  <div v-if="modelValue" class="modal-backdrop" @click.self="closeModal">
    <div
      class="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-order-title"
    >
      <button
        class="modal-close"
        type="button"
        aria-label="Fechar"
        :disabled="saving"
        @click="closeModal"
      >
        ×
      </button>

      <span class="eyebrow">Nova encomenda</span>

      <h2 id="create-order-title">Cadastrar encomenda</h2>

      <p>
        Preencha os dados iniciais. Depois você poderá adicionar as peças e suas
        partes.
      </p>

      <form @submit.prevent="createNewOrder">
        <label>
          Nome da cliente

          <input
            v-model="clientName"
            type="text"
            required
            maxlength="150"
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

          <input v-model="deliveryDate" type="date" />

          <small> Opcional. Você pode definir a data posteriormente. </small>
        </label>

        <label>
          Status da encomenda

          <select v-model="status">
            <option value="PENDING">Pendente</option>
            <option value="IN_PRODUCTION">Em produção</option>
            <option value="COMPLETED">Concluída</option>
          </select>

          <small> Escolha a situação atual desta encomenda. </small>
        </label>

        <div class="financial-fields">
          <label>
            Valor total (R$)

            <input
              v-model="totalAmount"
              type="number"
              min="0"
              step="0.01"
              placeholder="Ex.: 150,00"
            />

            <small> Deixe vazio se ainda não souber o valor. </small>
          </label>

          <label>
            Valor já pago (R$)

            <input
              v-model="paidAmount"
              type="number"
              min="0"
              step="0.01"
              placeholder="Ex.: 50,00"
              :disabled="totalAmount === ''"
            />

            <small> Informe quanto a cliente já pagou. </small>
          </label>
        </div>

        <div v-if="financialError" class="alert">
          {{ financialError }}
        </div>

        <div v-if="createError" class="alert">
          {{ createError }}
        </div>

        <div class="modal-actions">
          <button
            class="secondary"
            type="button"
            :disabled="saving"
            @click="closeModal"
          >
            Cancelar
          </button>

          <button
            class="primary"
            type="submit"
            :disabled="saving || !clientName.trim()"
          >
            {{ saving ? "Salvando..." : "Cadastrar encomenda" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { createOrder } from "../services/orders.service";
import type { Order } from "../types";

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  created: [order: Awaited<ReturnType<typeof createOrder>>];
}>();

const router = useRouter();

const clientName = ref("");
const description = ref("");
const deliveryDate = ref("");
const totalAmount = ref("");
const paidAmount = ref("");
const status = ref<Order["status"]>("PENDING");

const saving = ref(false);
const createError = ref("");

const financialError = computed(() => {
  if (totalAmount.value === "") {
    if (paidAmount.value !== "") {
      return "Informe o valor total antes de registrar um pagamento.";
    }

    return "";
  }

  const total = Number(totalAmount.value);
  const paid = paidAmount.value === "" ? 0 : Number(paidAmount.value);

  if (!Number.isFinite(total) || total < 0) {
    return "Informe um valor total válido.";
  }

  if (!Number.isFinite(paid) || paid < 0) {
    return "Informe um valor pago válido.";
  }

  if (paid > total) {
    return "O valor pago não pode ser maior que o valor total.";
  }

  return "";
});

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      clientName.value = "";
      description.value = "";
      deliveryDate.value = "";
      totalAmount.value = "";
      paidAmount.value = "";
      status.value = "PENDING";
      createError.value = "";
    }
  },
);

function closeModal() {
  if (saving.value) return;

  emit("update:modelValue", false);
}

function toCents(value: string): number | undefined {
  if (value === "") return undefined;

  return Math.round(Number(value) * 100);
}

async function createNewOrder() {
  if (!clientName.value.trim() || saving.value) return;

  if (financialError.value) return;

  saving.value = true;
  createError.value = "";

  try {
    const totalInCents = toCents(totalAmount.value);
    const paidInCents = toCents(paidAmount.value);

    const order = await createOrder({
      clientName: clientName.value.trim(),
      description: description.value.trim(),
      deliveryDate: deliveryDate.value || null,
      totalAmount: totalInCents,
      paidAmount: paidInCents,
      status: status.value,
    });

    emit("created", order);
    emit("update:modelValue", false);

    await router.push(`/orders/${order.id}`);
  } catch (error: any) {
    console.error("Erro ao cadastrar encomenda:", error);

    createError.value =
      error.response?.data?.message ||
      "Não foi possível cadastrar a encomenda. Tente novamente.";
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow-y: auto;
  background: rgb(15 23 42 / 55%);
  backdrop-filter: blur(3px);
}

.modal {
  position: relative;
  width: 100%;
  max-width: 520px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  padding: 28px;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  background: #fff;
  color: #1f2937;
  box-shadow: 0 20px 60px rgb(0 0 0 / 18%);
}

.modal h2 {
  margin: 8px 0;
}

.modal > p {
  margin: 0 0 22px;
  color: #6b7280;
  line-height: 1.5;
}

.modal form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.modal label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
}

.modal input,
.modal textarea,
.modal select {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 12px;
  border: 1px solid #d1d5db;
  border-radius: 9px;
  background: #fff;
  color: #1f2937;
  font: inherit;
}

.modal input:focus,
.modal textarea:focus,
.modal select:focus {
  outline: 2px solid #c4b5fd;
  border-color: #8b5cf6;
}

.modal input:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}

.modal label small {
  color: #6b7280;
  font-size: 0.78rem;
  font-weight: 400;
}

.financial-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.modal-close {
  position: absolute;
  top: 14px;
  right: 16px;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
  font-size: 1.8rem;
  line-height: 1;
}

.modal-close:hover {
  background: #f3f4f6;
}

.modal-close:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}

.modal-actions button {
  min-height: 40px;
}

.alert {
  padding: 12px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 0.9rem;
}

@media (max-width: 480px) {
  .modal {
    padding: 22px 18px;
  }

  .financial-fields {
    grid-template-columns: 1fr;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions button {
    width: 100%;
  }
}
</style>
