
<template>
  <AppLayout>
    <div class="orders-page">
      <div class="page-actions">
        <div>
          <span class="eyebrow">Organização</span>
          <h2>Suas encomendas</h2>
          <p>Pesquise pelo nome da cliente e encontre o modelo certo.</p>
        </div>

        <button
          class="primary new-order-button"
          type="button"
          @click="showCreateModal = true"
        >
          <span>+</span>
          Nova encomenda
        </button>
      </div>

      <div class="search">
        <span class="search-icon">⌕</span>
        <input
          v-model="search"
          placeholder="Buscar pelo nome da cliente..."
        />
        <button
          v-if="search"
          class="clear-search"
          type="button"
          aria-label="Limpar pesquisa"
          @click="search = ''"
        >
          ×
        </button>
      </div>

      <section class="filter-section">
        <div class="filter-heading">
          <div>
            <span class="section-eyebrow">Organize sua lista</span>
            <h3>Filtrar encomendas</h3>
          </div>

          <span class="results-count">
            {{ filtered.length }}
            {{ filtered.length === 1 ? "resultado" : "resultados" }}
          </span>
        </div>

        <div class="financial-filters">
          <button
            v-for="filter in financialFilters"
            :key="filter.value"
            type="button"
            class="filter-button"
            :class="{ active: selectedFilter === filter.value }"
            @click="selectedFilter = filter.value"
          >
            {{ filter.label }}
          </button>
        </div>
      </section>

      <div v-if="loading" class="empty">
        <span class="loading-decoration">✿</span>
        Carregando encomendas...
      </div>

      <div v-else-if="!filtered.length" class="empty empty-state">
        <div class="empty-icon">♡</div>
        <strong>Nenhuma encomenda encontrada</strong>
        <span>
          Tente outro nome ou altere o filtro selecionado.
        </span>
      </div>

      <div v-else class="cards">
        <div
          v-for="order in filtered"
          :key="order.id"
          class="order-card"
          :class="getStatusClass(order)"
        >
          <button
            class="delete-order"
            type="button"
            title="Excluir encomenda"
            aria-label="Excluir encomenda"
            @click.stop="openDeleteModal(order)"
          >
            <span class="trash-icon">
              <span class="trash-handle"></span>
              <span class="trash-lid"></span>
              <span class="trash-body"></span>
            </span>
          </button>

          <RouterLink :to="`/orders/${order.id}`" class="order-card-link">
            <div class="card-top">
              <span class="avatar large">
                {{ order.clientName.charAt(0).toUpperCase() }}
              </span>

              <span class="id">
                #{{ String(order.orderNumber).padStart(4, "0") }}
              </span>
            </div>

            <div class="status-label" :class="getStatusClass(order)">
              {{ getStatusLabel(order) }}
            </div>

            <h3>{{ order.clientName }}</h3>

            <p class="order-description">
              {{ order.description || "Sem descrição" }}
            </p>

            <div v-if="order.deliveryDate" class="delivery-info">
              <span class="delivery-icon">♡</span>
              <span>Entrega prevista:</span>
              <strong>{{ formatDate(order.deliveryDate) }}</strong>
            </div>

            <div class="finance-section">
              <div class="finance-heading">
                <span>Resumo financeiro</span>
                <span class="finance-decoration">✿</span>
              </div>

              <div class="finance-row">
                <span>Valor total</span>

                <strong v-if="hasFinancialData(order)">
                  {{ formatCurrency(order.totalAmount) }}
                </strong>

                <span v-else class="finance-not-informed">
                  Não informado
                </span>
              </div>

              <div class="finance-row">
                <span>Valor pago</span>

                <strong v-if="hasFinancialData(order)">
                  {{ formatCurrency(order.paidAmount) }}
                </strong>

                <span v-else class="finance-not-informed">
                  Não informado
                </span>
              </div>

              <div
                v-if="hasFinancialData(order)"
                class="finance-balance"
                :class="getFinancialStatus(order)"
              >
                <span>{{ getFinancialLabel(order) }}</span>

                <strong>
                  {{ formatCurrency(getRemainingAmount(order)) }}
                </strong>
              </div>

              <div v-else class="finance-balance finance-unknown">
                <span>Valores não informados</span>
              </div>
            </div>

            <div class="card-bottom">
              <span>
                {{ order.pieces?.length ?? 0 }}
                {{ order.pieces?.length === 1 ? "peça" : "peças" }}
              </span>

              <b>Ver encomenda <span>→</span></b>
            </div>
          </RouterLink>

          <button
            class="status-button"
            type="button"
            :disabled="updatingOrderId === order.id"
            @click="toggleOrderStatus(order)"
          >
            {{
              updatingOrderId === order.id
                ? "Salvando..."
                : getStatusButtonLabel(order)
            }}
          </button>
        </div>
      </div>

      <!-- MODAL DE REABERTURA -->
      <div
        v-if="showReopenModal"
        class="reopen-modal-backdrop"
        @click.self="closeReopenModal"
      >
        <section
          class="reopen-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reopen-modal-title"
        >
          <div class="reopen-modal-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l3 2" />
            </svg>
          </div>

          <span class="section-eyebrow">Atenção</span>

          <h3 id="reopen-modal-title">Reabrir encomenda?</h3>

          <p class="reopen-modal-description">
            Você está prestes a voltar a encomenda
            <strong v-if="orderToReopen">
              #{{ String(orderToReopen.orderNumber).padStart(4, "0") }}
              — {{ orderToReopen.clientName }}
            </strong>
            para o status pendente.
          </p>

          <div class="reopen-modal-warning">
            <strong>O que vai acontecer:</strong>
            <ul>
              <li>O pagamento final será removido do financeiro.</li>
              <li>O sinal recebido será preservado.</li>
              <li>A encomenda voltará para a lista de pendentes.</li>
            </ul>
          </div>

          <div class="reopen-modal-actions">
            <button
              type="button"
              class="reopen-cancel-button"
              :disabled="updatingOrderId !== null"
              @click="closeReopenModal"
            >
              Cancelar
            </button>

            <button
              type="button"
              class="reopen-confirm-button"
              :disabled="updatingOrderId !== null"
              @click="confirmReopenOrder"
            >
              {{
                updatingOrderId !== null
                  ? "Reabrindo..."
                  : "Sim, reabrir encomenda"
              }}
            </button>
          </div>
        </section>
      </div>

      <!-- MODAL DE EXCLUSÃO -->
      <div
        v-if="showDeleteModal"
        class="reopen-modal-backdrop"
        @click.self="closeDeleteModal"
      >
        <section
          class="reopen-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div class="reopen-modal-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="m19 6-1 14H6L5 6" />
              <path d="M10 11v5M14 11v5" />
            </svg>
          </div>

          <span class="section-eyebrow">Atenção</span>

          <h3 id="delete-modal-title">Excluir encomenda?</h3>

          <p class="reopen-modal-description">
            Você está prestes a excluir a encomenda
            <strong v-if="orderToDelete">
              #{{ String(orderToDelete.orderNumber).padStart(4, "0") }}
              — {{ orderToDelete.clientName }}
            </strong>.
          </p>

          <div class="reopen-modal-warning">
            <strong>O valor recebido foi devolvido à cliente?</strong>

            <p>
              Se houve estorno, o sistema registrará uma saída no financeiro,
              preservando o histórico do recebimento original.
            </p>
          </div>

          <p v-if="deleteError" class="alert">
            {{ deleteError }}
          </p>

          <div class="reopen-modal-actions delete-modal-actions">
            <button
              type="button"
              class="reopen-cancel-button"
              :disabled="deletingOrder"
              @click="closeDeleteModal"
            >
              Cancelar
            </button>

            <button
              type="button"
              class="reopen-confirm-button"
              :disabled="deletingOrder"
              @click="confirmDeleteOrder(false)"
            >
              {{ deletingOrder ? "Excluindo..." : "Não houve estorno" }}
            </button>

            <button
              type="button"
              class="reopen-confirm-button refund-confirm-button"
              :disabled="deletingOrder"
              @click="confirmDeleteOrder(true)"
            >
              {{ deletingOrder ? "Excluindo..." : "Sim, houve estorno" }}
            </button>
          </div>
        </section>
      </div>

      <OrderCreateModal
        v-model="showCreateModal"
        @created="handleOrderCreated"
      />
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { RouterLink } from "vue-router";

import AppLayout from "../../layouts/AppLayout.vue";
import OrderCreateModal from "../../components/OrderCreateModal.vue";

import {
  getOrders,
  deleteOrder,
  updateOrder,
} from "../../services/orders.service";

import type { Order } from "../../types";

type FinancialFilter = "all" | "pending" | "paid" | "unknown";

const orders = ref<Order[]>([]);
const search = ref("");
const loading = ref(true);
const showCreateModal = ref(false);

const selectedFilter = ref<FinancialFilter>("all");
const updatingOrderId = ref<number | null>(null);

// Modal de reabertura
const showReopenModal = ref(false);
const orderToReopen = ref<Order | null>(null);

// Modal de exclusão
const showDeleteModal = ref(false);
const orderToDelete = ref<Order | null>(null);
const deletingOrder = ref(false);
const deleteError = ref("");

const financialFilters: {
  label: string;
  value: FinancialFilter;
}[] = [
  { label: "Todas", value: "all" },
  { label: "Com saldo a receber", value: "pending" },
  { label: "Quitadas", value: "paid" },
  { label: "Valores não informados", value: "unknown" },
];

const filtered = computed(() => {
  return [...orders.value]
    .filter((order) =>
      order.clientName.toLowerCase().includes(search.value.toLowerCase()),
    )
    .filter((order) => {
      if (selectedFilter.value === "all") {
        return true;
      }

      if (selectedFilter.value === "unknown") {
        return !hasFinancialData(order);
      }

      if (selectedFilter.value === "pending") {
        return hasFinancialData(order) && getRemainingAmount(order) > 0;
      }

      if (selectedFilter.value === "paid") {
        return hasFinancialData(order) && getRemainingAmount(order) === 0;
      }

      return true;
    })
    .sort((a, b) => b.id - a.id);
});

onMounted(async () => {
  try {
    orders.value = await getOrders();
  } catch (error) {
    console.error("Erro ao carregar encomendas:", error);
    alert("Não foi possível carregar as encomendas.");
  } finally {
    loading.value = false;
  }
});

function formatDate(date: string): string {
  return date.slice(0, 10).split("-").reverse().join("/");
}

function formatCurrency(amount: number | null): string {
  if (amount === null) {
    return "Não informado";
  }

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(amount / 100);
}

function hasFinancialData(order: Order): boolean {
  return order.totalAmount !== null;
}

function getRemainingAmount(order: Order): number {
  if (order.totalAmount === null) {
    return 0;
  }

  return order.totalAmount - (order.paidAmount ?? 0);
}

function getFinancialStatus(order: Order): string {
  const remainingAmount = getRemainingAmount(order);

  if (remainingAmount === 0) {
    return "finance-paid";
  }

  return "finance-pending";
}

function getFinancialLabel(order: Order): string {
  if (getRemainingAmount(order) === 0) {
    return "Encomenda quitada";
  }

  return "Saldo restante";
}

function getStatusLabel(order: Order): string {
  const labels: Record<Order["status"], string> = {
    PENDING: "Pendente",
    IN_PRODUCTION: "Em produção",
    COMPLETED: "Concluída",
  };

  return labels[order.status];
}

function getStatusClass(order: Order): string {
  return `status-${order.status.toLowerCase()}`;
}

function getStatusButtonLabel(order: Order): string {
  return order.status === "COMPLETED"
    ? "Voltar para pendente"
    : "Marcar como concluída";
}

async function toggleOrderStatus(order: Order) {
  if (updatingOrderId.value !== null) return;

  // Uma encomenda concluída precisa de confirmação antes de ser reaberta.
  if (order.status === "COMPLETED") {
    orderToReopen.value = order;
    showReopenModal.value = true;
    return;
  }

  updatingOrderId.value = order.id;

  try {
    const updatedOrder = await updateOrder(order.id, {
      status: "COMPLETED",
    });

    orders.value = orders.value.map((item) =>
      item.id === updatedOrder.id ? updatedOrder : item,
    );
  } catch (error) {
    console.error("Erro ao atualizar status da encomenda:", error);
    alert("Não foi possível atualizar o status da encomenda.");
  } finally {
    updatingOrderId.value = null;
  }
}

function closeReopenModal() {
  if (updatingOrderId.value !== null) return;

  showReopenModal.value = false;
  orderToReopen.value = null;
}

async function confirmReopenOrder() {
  const order = orderToReopen.value;

  if (!order || updatingOrderId.value !== null) return;

  updatingOrderId.value = order.id;

  try {
    const updatedOrder = await updateOrder(order.id, {
      status: "PENDING",
      reopenMistake: true,
    });

    orders.value = orders.value.map((item) =>
      item.id === updatedOrder.id ? updatedOrder : item,
    );

    showReopenModal.value = false;
    orderToReopen.value = null;
  } catch (error) {
    console.error("Erro ao reabrir encomenda:", error);
    alert("Não foi possível reabrir a encomenda. Tente novamente.");
  } finally {
    updatingOrderId.value = null;
  }
}

function handleOrderCreated(order: Order) {
  orders.value = [
    order,
    ...orders.value.filter((item) => item.id !== order.id),
  ];
}

function openDeleteModal(order: Order) {
  if (deletingOrder.value) return;

  orderToDelete.value = order;
  deleteError.value = "";
  showDeleteModal.value = true;
}

function closeDeleteModal() {
  if (deletingOrder.value) return;

  showDeleteModal.value = false;
  orderToDelete.value = null;
  deleteError.value = "";
}

async function confirmDeleteOrder(refunded: boolean) {
  const order = orderToDelete.value;

  if (!order || deletingOrder.value) return;

  deletingOrder.value = true;
  deleteError.value = "";

  try {
    await deleteOrder(order.id, refunded);

    orders.value = orders.value.filter(
      (item) => item.id !== order.id,
    );

    showDeleteModal.value = false;
    orderToDelete.value = null;
  } catch (error: any) {
    console.error("Erro ao excluir encomenda:", error);

    deleteError.value =
      error.response?.data?.message ||
      "Não foi possível excluir a encomenda. Tente novamente.";
  } finally {
    deletingOrder.value = false;
  }
}
</script>

<style scoped>
.orders-page {
  display: flex;
  flex-direction: column;
  gap: 25px;
  padding-bottom: 28px;
}

/* Cabeçalho */

.page-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.eyebrow,
.section-eyebrow {
  display: inline-block;
  margin-bottom: 6px;
  color: var(--pink-dark, #B96F89);
  font-size: 0.72rem;
  font-weight: 750;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.page-actions h2 {
  margin: 0;
  color: var(--text, #704D4C);
  font-size: 1.7rem;
  font-weight: 800;
  letter-spacing: -0.045em;
}

.page-actions p {
  margin: 7px 0 0;
  color: var(--text-muted, #987777);
  font-size: 0.9rem;
  line-height: 1.5;
}

.new-order-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 45px;
  padding: 11px 19px;
  border: 1px solid transparent;
  border-radius: 13px;
  background: linear-gradient(135deg, var(--pink, #D58BA4), var(--pink-dark, #B96F89));
  color: #fff;
  font-size: 0.88rem;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 5px 13px rgba(185, 111, 137, 0.2);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.new-order-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(185, 111, 137, 0.25);
}

.new-order-button span {
  font-size: 1.3rem;
  line-height: 1;
}

/* Pesquisa */

.search {
  position: relative;
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 51px;
  padding: 0 15px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 15px;
  background: var(--surface, #FFFAFB);
  box-shadow: 0 2px 8px rgba(150, 95, 110, 0.035);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search:focus-within {
  border-color: var(--pink, #D58BA4);
  box-shadow: 0 0 0 3px rgba(213, 139, 164, 0.13);
}

.search-icon {
  color: var(--pink-dark, #B96F89);
  font-size: 1.55rem;
  line-height: 1;
}

.search input {
  flex: 1;
  min-width: 0;
  height: 46px;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text, #704D4C);
  font-size: 0.88rem;
  box-shadow: none;
}

.search input:focus {
  border: none;
  outline: none;
  box-shadow: none;
}

.search input::placeholder {
  color: var(--text-light, #B49B9D);
}

.clear-search {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 50%;
  background: var(--pink-soft, #F1D9E1);
  color: var(--pink-dark, #A96680);
  font-size: 1.15rem;
  cursor: pointer;
  transition: background 0.2s;
}

.clear-search:hover {
  background: var(--pink-light, #F9E5EC);
}

/* Filtros */

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 13px;
  padding: 17px 19px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 17px;
  background: var(--surface, #FFFAFB);
  box-shadow: 0 3px 12px rgba(150, 95, 110, 0.035);
}

.filter-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.section-eyebrow {
  margin-bottom: 4px;
  font-size: 0.65rem;
}

.filter-heading h3 {
  margin: 0;
  color: var(--text, #704D4C);
  font-size: 1rem;
  font-weight: 750;
}

.results-count {
  padding: 5px 10px;
  border-radius: 20px;
  background: var(--pink-light, #F9E5EC);
  color: var(--pink-dark, #A96680);
  font-size: 0.76rem;
  font-weight: 700;
  white-space: nowrap;
}

.financial-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-button {
  padding: 9px 15px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 20px;
  background: var(--surface, #FFFAFB);
  color: var(--text-muted, #987777);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-button:hover {
  border-color: var(--pink, #D58BA4);
  background: var(--pink-light, #F9E5EC);
  color: var(--pink-dark, #A96680);
}

.filter-button.active {
  border-color: var(--pink, #D58BA4);
  background: var(--pink-soft, #F1D9E1);
  color: var(--pink-dark, #92536B);
  font-weight: 750;
}

/* Cartões */

.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 18px;
}

.order-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--border, #EACBD5);
  border-top: 4px solid #D8B4C0;
  border-radius: 19px;
  background: var(--surface, #FFFAFB);
  box-shadow: 0 3px 12px rgba(150, 95, 110, 0.045);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.order-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 9px 23px rgba(150, 95, 110, 0.1);
}

.order-card.status-pending {
  border-top-color: var(--peach, #DDAA69);
}

.order-card.status-in_production {
  border-top-color: var(--lavender, #A99ACB);
}

.order-card.status-completed {
  border-top-color: var(--mint, #91B89B);
}

.order-card-link {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding: 18px 18px 0;
  color: inherit;
  text-decoration: none;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-right: 40px;
}

.avatar.large {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 15px;
  background: var(--pink-light, #F9E5EC);
  color: var(--pink-dark, #A96680);
  font-size: 1.05rem;
  font-weight: 800;
}

.id {
  color: var(--text-light, #B49B9D);
  font-size: 0.78rem;
  font-weight: 700;
}

.status-label {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  margin-top: 14px;
  padding: 5px 11px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 750;
}

.status-label.status-pending {
  background: #F8EBD6;
  color: #98703F;
}

.status-label.status-in_production {
  background: #ECE7F6;
  color: #756394;
}

.status-label.status-completed {
  background: #E4F1E6;
  color: #5D8968;
}

.order-card h3 {
  overflow: hidden;
  margin: 11px 0 0;
  color: var(--text, #704D4C);
  font-size: 1.08rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-description {
  display: -webkit-box;
  min-height: 36px;
  overflow: hidden;
  margin: 5px 0 0;
  color: var(--text-muted, #987777);
  font-size: 0.82rem;
  line-height: 1.5;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

/* Entrega */

.delivery-info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-top: 12px;
  color: var(--text-muted, #987777);
  font-size: 0.77rem;
}

.delivery-info strong {
  color: var(--pink-dark, #A96680);
  font-weight: 750;
}

.delivery-icon {
  margin-right: 2px;
  color: var(--pink-dark, #B96F89);
}

/* Financeiro */

.finance-section {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 16px;
  padding: 13px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 14px;
  background: var(--pink-bg, #FDF6F8);
}

.finance-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 5px;
  color: var(--pink-dark, #A96680);
  font-size: 0.77rem;
  font-weight: 750;
}

.finance-decoration {
  color: var(--pink, #D58BA4);
  font-size: 1rem;
}

.finance-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 4px 0;
  font-size: 0.78rem;
}

.finance-row > span:first-child {
  color: var(--text-muted, #987777);
}

.finance-row strong {
  color: var(--text, #704D4C);
  font-weight: 750;
  text-align: right;
}

.finance-not-informed {
  color: var(--text-light, #B49B9D);
  font-size: 0.75rem;
  text-align: right;
}

.finance-balance {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 7px;
  padding: 10px;
  border: 1px solid;
  border-radius: 10px;
  font-size: 0.77rem;
  font-weight: 700;
}

.finance-balance strong {
  font-size: 0.85rem;
  font-weight: 800;
  text-align: right;
}

.finance-pending {
  border-color: #EACBD5;
  background: var(--pink-light, #F9E5EC);
  color: var(--pink-dark, #A96680);
}

.finance-pending strong {
  color: var(--pink-dark, #A96680);
}

.finance-paid {
  border-color: #C6DEC9;
  background: #EDF6EE;
  color: #5D8968;
}

.finance-paid strong {
  color: #5D8968;
}

.finance-unknown {
  justify-content: center;
  border-color: var(--border, #EACBD5);
  background: #F9EDF1;
  color: var(--text-muted, #987777);
  text-align: center;
}

/* Rodapé */

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding: 15px 0;
  border-top: 1px solid var(--border, #F0DDE3);
  color: var(--text-muted, #987777);
  font-size: 0.77rem;
}

.card-bottom b {
  color: var(--pink-dark, #B96F89);
  font-weight: 750;
  white-space: nowrap;
}

.card-bottom b span {
  display: inline-block;
  margin-left: 3px;
  transition: transform 0.2s;
}

.order-card-link:hover .card-bottom b span {
  transform: translateX(4px);
}

/* Excluir */

.delete-order {
  position: absolute;
  z-index: 2;
  top: 17px;
  right: 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 33px;
  height: 33px;
  padding: 0;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 10px;
  background: var(--surface, #FFFAFB);
  cursor: pointer;
  transition: all 0.2s ease;
}

.delete-order:hover {
  border-color: #E7B7B7;
  background: #FCECEC;
}

.trash-icon {
  position: relative;
  display: block;
  width: 13px;
  height: 15px;
}

.trash-handle {
  position: absolute;
  top: 0;
  left: 4px;
  width: 5px;
  height: 2px;
  border: 1px solid var(--pink-dark, #B96F89);
  border-bottom: 0;
  border-radius: 2px 2px 0 0;
}

.trash-lid {
  position: absolute;
  top: 3px;
  left: 1px;
  width: 11px;
  height: 2px;
  border-radius: 2px;
  background: var(--pink-dark, #B96F89);
}

.trash-body {
  position: absolute;
  top: 5px;
  left: 2px;
  width: 9px;
  height: 10px;
  border: 1.5px solid var(--pink-dark, #B96F89);
  border-top: 0;
  border-radius: 0 0 2px 2px;
}

/* Botão de status */

.status-button {
  width: calc(100% - 36px);
  min-height: 39px;
  margin: 0 18px 17px;
  padding: 9px 12px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 11px;
  background: var(--surface, #FFFAFB);
  color: var(--pink-dark, #A96680);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.status-button:hover:not(:disabled) {
  border-color: var(--pink, #D58BA4);
  background: var(--pink-light, #F9E5EC);
  color: var(--pink-dark, #92536B);
}

.status-button:disabled {
  opacity: 0.6;
  cursor: wait;
}

/* Estados vazios */

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 32px 20px;
  border: 1px dashed var(--border, #EACBD5);
  border-radius: 17px;
  background: var(--surface, #FFFAFB);
  color: var(--text-muted, #987777);
  font-size: 0.86rem;
  text-align: center;
}

.loading-decoration {
  color: var(--pink, #D58BA4);
  font-size: 1.5rem;
}

.empty-state strong {
  color: var(--text, #704D4C);
  font-size: 0.96rem;
}

.empty-state span {
  color: var(--text-muted, #987777);
  font-size: 0.82rem;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  margin-bottom: 3px;
  border-radius: 15px;
  background: var(--pink-light, #F9E5EC);
  color: var(--pink-dark, #B96F89);
  font-size: 1.45rem;
}

/* MODAIS DE REABERTURA E EXCLUSÃO */

.reopen-modal-backdrop {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(65, 39, 52, 0.48);
  backdrop-filter: blur(4px);
}

.reopen-modal {
  width: 100%;
  max-width: 440px;
  padding: 28px;
  border: 1px solid #f2dce5;
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 20px 60px rgba(65, 39, 52, 0.2);
  animation: reopen-modal-enter 0.2s ease-out;
}

@keyframes reopen-modal-enter {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.reopen-modal-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  margin-bottom: 18px;
  border: 1px solid #f2dce5;
  border-radius: 17px;
  background: #fff2f6;
  color: #c96f94;
}

.reopen-modal-icon svg {
  width: 25px;
  height: 25px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.reopen-modal h3 {
  margin: 0;
  color: #604653;
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.reopen-modal-description {
  margin: 10px 0 18px;
  color: #9a7d8a;
  font-size: 0.86rem;
  line-height: 1.6;
}

.reopen-modal-description strong {
  color: #604653;
}

.reopen-modal-warning {
  padding: 15px 16px;
  border: 1px solid #f2dce5;
  border-radius: 15px;
  background: #fff8fa;
  color: #765969;
  font-size: 0.8rem;
  line-height: 1.6;
}

.reopen-modal-warning strong {
  color: #604653;
}

.reopen-modal-warning ul {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 8px 0 0;
  padding-left: 19px;
}

.reopen-modal-warning p {
  margin: 8px 0 0;
}

.reopen-modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 22px;
}

.reopen-modal-actions button {
  min-height: 44px;
  border-radius: 12px;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 750;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s, opacity 0.2s;
}

.reopen-modal-actions button:active:not(:disabled) {
  transform: scale(0.97);
}

.reopen-modal-actions button:disabled {
  opacity: 0.55;
  cursor: wait;
}

.reopen-cancel-button {
  flex: 1;
  border: 1px solid #ead9e0;
  background: #ffffff;
  color: #806b76;
}

.reopen-cancel-button:hover:not(:disabled) {
  background: #fff7fa;
}

.reopen-confirm-button {
  flex: 1.5;
  border: 1px solid #c96f94;
  background: linear-gradient(135deg, #e99bb7, #d77d9f);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(201, 111, 148, 0.18);
}

.reopen-confirm-button:hover:not(:disabled) {
  background: linear-gradient(135deg, #e38eae, #cd7095);
}

.delete-modal-actions {
  flex-wrap: wrap;
}

.delete-modal-actions .reopen-cancel-button {
  flex: 1 1 100%;
}

.delete-modal-actions .reopen-confirm-button {
  flex: 1;
}

.refund-confirm-button {
  border-color: #b96f89;
  background: linear-gradient(135deg, #d58ba4, #b96f89);
}

/* Responsividade */

@media (max-width: 1100px) {
  .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 650px) {
  .orders-page {
    gap: 19px;
  }

  .page-actions {
    align-items: flex-start;
    flex-direction: column;
  }

  .page-actions h2 {
    font-size: 1.45rem;
  }

  .new-order-button {
    width: 100%;
  }

  .filter-section {
    padding: 15px;
  }

  .filter-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 7px;
  }

  .financial-filters {
    gap: 7px;
  }

  .filter-button {
    padding: 8px 11px;
    font-size: 0.75rem;
  }

  .cards {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .order-card-link {
    padding: 16px 16px 0;
  }

  .status-button {
    width: calc(100% - 32px);
    margin: 0 16px 16px;
  }

  .delete-order {
    top: 16px;
    right: 16px;
  }

  .reopen-modal {
    padding: 23px 19px;
    border-radius: 20px;
  }

  .reopen-modal-actions {
    flex-direction: column-reverse;
  }

  .reopen-modal-actions button {
    width: 100%;
    min-height: 46px;
  }
}
</style>
