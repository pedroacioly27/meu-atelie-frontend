<template>
  <AppLayout>
    <div class="page-actions">
      <div>
        <span class="eyebrow">Organização</span>
        <h2>Suas encomendas</h2>
        <p>Pesquise pelo nome da cliente e encontre o modelo certo.</p>
      </div>

      <button class="primary" type="button" @click="showCreateModal = true">
        + Nova encomenda
      </button>
    </div>

    <div class="search">
      <span>⌕</span>
      <input v-model="search" placeholder="Buscar pelo nome da cliente..." />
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

    <div v-if="loading" class="empty">Carregando...</div>

    <div v-else-if="!filtered.length" class="empty">
      <strong>Nenhuma encomenda encontrada</strong>
      <span> Tente outro nome ou altere o filtro selecionado. </span>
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
          @click.stop="removeOrder(order.id)"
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

            <span class="id"> #{{ order.id }} </span>
          </div>

          <div class="status-label" :class="getStatusClass(order)">
            {{ getStatusLabel(order) }}
          </div>

          <h3>{{ order.clientName }}</h3>

          <p>
            {{ order.description || "Sem descrição" }}
          </p>

          <div v-if="order.deliveryDate" class="delivery-info">
            <span>Entrega:</span>
            <strong>
              {{ formatDate(order.deliveryDate) }}
            </strong>
          </div>

          <div class="finance-section">
            <div class="finance-row">
              <span>Valor total</span>

              <strong v-if="hasFinancialData(order)">
                {{ formatCurrency(order.totalAmount) }}
              </strong>

              <span v-else class="finance-not-informed"> Não informado </span>
            </div>

            <div class="finance-row">
              <span>Valor pago</span>

              <strong v-if="hasFinancialData(order)">
                {{ formatCurrency(order.paidAmount) }}
              </strong>

              <span v-else class="finance-not-informed"> Não informado </span>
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
            <span> {{ order.pieces?.length ?? 0 }} peça(s) </span>

            <b>Ver encomenda →</b>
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

    <OrderCreateModal v-model="showCreateModal" @created="handleOrderCreated" />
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

  const newStatus: Order["status"] =
    order.status === "COMPLETED" ? "PENDING" : "COMPLETED";

  updatingOrderId.value = order.id;

  try {
    const updatedOrder = await updateOrder(order.id, {
      status: newStatus,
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

function handleOrderCreated(order: Order) {
  orders.value = [
    order,
    ...orders.value.filter((item) => item.id !== order.id),
  ];
}

async function removeOrder(id: number) {
  const confirmed = confirm("Tem certeza que deseja excluir esta encomenda?");

  if (!confirmed) return;

  try {
    await deleteOrder(id);

    orders.value = orders.value.filter((order) => order.id !== id);
  } catch (error) {
    console.error("Erro ao excluir encomenda:", error);
    alert("Não foi possível excluir a encomenda.");
  }
}
</script>

<style scoped>
.delivery-info {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
  color: #475569;
  font-size: 0.85rem;
}

.delivery-info strong {
  color: #166534;
}

.financial-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 18px 0;
}

.filter-button {
  padding: 9px 15px;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  background: #fff;
  color: #64748b;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-button:hover {
  border-color: #86efac;
  color: #166534;
}

.filter-button.active {
  border-color: #86efac;
  background: #dcfce7;
  color: #166534;
  font-weight: 600;
}

.finance-section {
  margin-top: 16px;
  padding: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fafafa;
}

.finance-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 5px 0;
  font-size: 0.85rem;
}

.finance-row > span:first-child {
  color: #64748b;
}

.finance-row strong {
  color: #334155;
  text-align: right;
}

.finance-not-informed {
  color: #9ca3af;
  font-size: 0.8rem;
  text-align: right;
}

.finance-balance {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
  padding: 10px 12px;
  border: 1px solid;
  border-radius: 9px;
  font-size: 0.85rem;
}

.finance-balance strong {
  font-size: 0.95rem;
  text-align: right;
}

.finance-pending {
  border-color: #a7f3d0;
  background: #ecfdf5;
  color: #047857;
}

.finance-pending strong {
  color: #047857;
}

.finance-paid {
  border-color: #86efac;
  background: #dcfce7;
  color: #166534;
}

.finance-paid strong {
  color: #166534;
}

.finance-unknown {
  justify-content: center;
  border-color: #d1fae5;
  background: #f0fdf4;
  color: #6b7280;
  text-align: center;
}

/* Status das encomendas */

.order-card.status-pending {
  border-top: 4px solid #f59e0b;
}

.order-card.status-in_production {
  border-top: 4px solid #3b82f6;
}

.order-card.status-completed {
  border-top: 4px solid #16a34a;
}

.status-label {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  margin-top: 12px;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-label.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.status-label.status-in_production {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-label.status-completed {
  background: #dcfce7;
  color: #166534;
}

.status-button {
  width: calc(100% - 32px);
  margin: 15px 16px 16px;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 9px;
  background: #fff;
  color: #475569;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.status-button:hover:not(:disabled) {
  border-color: #86efac;
  background: #f0fdf4;
  color: #166534;
}

.status-button:disabled {
  opacity: 0.6;
  cursor: wait;
}

@media (max-width: 600px) {
  .financial-filters {
    gap: 6px;
  }

  .filter-button {
    padding: 8px 11px;
    font-size: 0.8rem;
  }
}
</style>
