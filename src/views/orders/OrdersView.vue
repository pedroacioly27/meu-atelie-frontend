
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

      <div class="filter-section">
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
      </div>

      <div v-if="loading" class="empty">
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
.orders-page {
  display: flex;
  flex-direction: column;
  gap: 23px;
  padding-bottom: 24px;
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
  color: #B96F89;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.page-actions h2 {
  margin: 0;
  color: #704D4C;
  font-size: 1.65rem;
  font-weight: 750;
  letter-spacing: -0.035em;
}

.page-actions p {
  margin: 7px 0 0;
  color: #987777;
  font-size: 0.9rem;
}

.new-order-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 44px;
  padding: 11px 18px;
  border: none;
  border-radius: 12px;
  background: #D58BA4;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 650;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

.new-order-button:hover {
  background: #B96F89;
  transform: translateY(-1px);
}

.new-order-button span {
  font-size: 1.25rem;
  line-height: 1;
}

/* Pesquisa */

.search {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 14px;
  border: 1px solid #EACBD5;
  border-radius: 13px;
  background: #FFFAFB;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search:focus-within {
  border-color: #D58BA4;
  box-shadow: 0 0 0 3px rgba(213, 139, 164, 0.13);
}

.search-icon {
  color: #B96F89;
  font-size: 1.5rem;
  line-height: 1;
}

.search input {
  flex: 1;
  min-width: 0;
  height: 44px;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #704D4C;
  font-size: 0.88rem;
  box-shadow: none;
}

.search input:focus {
  border: none;
  outline: none;
  box-shadow: none;
}

.search input::placeholder {
  color: #B49B9D;
}

.clear-search {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 27px;
  height: 27px;
  border: none;
  border-radius: 50%;
  background: #F1D9E1;
  color: #A96680;
  font-size: 1.15rem;
  cursor: pointer;
}

/* Filtros */

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.section-eyebrow {
  margin-bottom: 4px;
  font-size: 0.67rem;
}

.filter-heading h3 {
  margin: 0;
  color: #704D4C;
  font-size: 1rem;
  font-weight: 700;
}

.results-count {
  color: #987777;
  font-size: 0.8rem;
  white-space: nowrap;
}

.financial-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-button {
  padding: 9px 15px;
  border: 1px solid #EACBD5;
  border-radius: 20px;
  background: #FFFAFB;
  color: #987777;
  font-size: 0.82rem;
  font-weight: 550;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-button:hover {
  border-color: #D58BA4;
  color: #A96680;
}

.filter-button.active {
  border-color: #D58BA4;
  background: #F1D9E1;
  color: #92536B;
  font-weight: 700;
}

/* Cartões */

.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 17px;
}

.order-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid #EACBD5;
  border-top: 4px solid #D8B4C0;
  border-radius: 17px;
  background: #FFFAFB;
  transition: transform 0.2s, box-shadow 0.2s;
}

.order-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(150, 95, 110, 0.08);
}

.order-card.status-pending {
  border-top-color: #DDAA69;
}

.order-card.status-in_production {
  border-top-color: #A99ACB;
}

.order-card.status-completed {
  border-top-color: #91B89B;
}

.order-card-link {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding: 17px 17px 0;
  color: inherit;
  text-decoration: none;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.avatar.large {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 43px;
  height: 43px;
  border: 1px solid #EACBD5;
  border-radius: 14px;
  background: #F9E5EC;
  color: #A96680;
  font-size: 1.05rem;
  font-weight: 750;
}

.id {
  color: #B49B9D;
  font-size: 0.78rem;
  font-weight: 600;
}

.status-label {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  margin-top: 13px;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 0.73rem;
  font-weight: 650;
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
  color: #704D4C;
  font-size: 1.08rem;
  font-weight: 750;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-description {
  display: -webkit-box;
  min-height: 36px;
  overflow: hidden;
  margin: 5px 0 0;
  color: #987777;
  font-size: 0.82rem;
  line-height: 1.45;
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
  color: #987777;
  font-size: 0.78rem;
}

.delivery-info strong {
  color: #A96680;
  font-weight: 700;
}

.delivery-icon {
  margin-right: 2px;
  color: #B96F89;
}

/* Financeiro do cartão */

.finance-section {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 15px;
  padding: 12px;
  border: 1px solid #EACBD5;
  border-radius: 12px;
  background: #FDF6F8;
}

.finance-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
  color: #A96680;
  font-size: 0.77rem;
  font-weight: 700;
}

.finance-decoration {
  color: #D58BA4;
  font-size: 1rem;
}

.finance-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 4px 0;
  font-size: 0.79rem;
}

.finance-row > span:first-child {
  color: #987777;
}

.finance-row strong {
  color: #704D4C;
  font-weight: 700;
  text-align: right;
}

.finance-not-informed {
  color: #B49B9D;
  font-size: 0.76rem;
  text-align: right;
}

.finance-balance {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 7px;
  padding: 9px 10px;
  border: 1px solid;
  border-radius: 9px;
  font-size: 0.78rem;
  font-weight: 650;
}

.finance-balance strong {
  font-size: 0.86rem;
  font-weight: 750;
  text-align: right;
}

.finance-pending {
  border-color: #EACBD5;
  background: #F9E5EC;
  color: #A96680;
}

.finance-pending strong {
  color: #A96680;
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
  border-color: #EACBD5;
  background: #F9EDF1;
  color: #987777;
  text-align: center;
}

/* Rodapé do cartão */

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding: 15px 0;
  border-top: 1px solid #F0DDE3;
  color: #987777;
  font-size: 0.78rem;
}

.card-bottom b {
  color: #B96F89;
  font-weight: 700;
  white-space: nowrap;
}

.card-bottom b span {
  margin-left: 3px;
  transition: margin 0.2s;
}

.order-card-link:hover .card-bottom b span {
  margin-left: 7px;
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
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid #EACBD5;
  border-radius: 9px;
  background: #FFFAFB;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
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
  border: 1px solid #B96F89;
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
  background: #B96F89;
}

.trash-body {
  position: absolute;
  top: 5px;
  left: 2px;
  width: 9px;
  height: 10px;
  border: 1.5px solid #B96F89;
  border-top: 0;
  border-radius: 0 0 2px 2px;
}

/* Botão de status */

.status-button {
  width: calc(100% - 34px);
  min-height: 38px;
  margin: 0 17px 16px;
  padding: 9px 12px;
  border: 1px solid #EACBD5;
  border-radius: 9px;
  background: #FFFAFB;
  color: #A96680;
  font-size: 0.79rem;
  font-weight: 650;
  cursor: pointer;
  transition: all 0.2s ease;
}

.status-button:hover:not(:disabled) {
  border-color: #D58BA4;
  background: #F9E5EC;
  color: #92536B;
}

.status-button:disabled {
  opacity: 0.6;
  cursor: wait;
}

/* Estado vazio */

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 28px 20px;
  border: 1px dashed #EACBD5;
  border-radius: 15px;
  background: #FFFAFB;
  color: #987777;
  font-size: 0.86rem;
  text-align: center;
}

.empty-state strong {
  color: #704D4C;
  font-size: 0.95rem;
}

.empty-state span {
  color: #987777;
  font-size: 0.82rem;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 43px;
  height: 43px;
  margin-bottom: 3px;
  border-radius: 14px;
  background: #F9E5EC;
  color: #B96F89;
  font-size: 1.4rem;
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
    font-size: 1.4rem;
  }

  .new-order-button {
    width: 100%;
  }

  .filter-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }

  .financial-filters {
    gap: 7px;
  }

  .filter-button {
    padding: 8px 11px;
    font-size: 0.76rem;
  }

  .cards {
    grid-template-columns: 1fr;
    gap: 13px;
  }

  .order-card-link {
    padding: 15px 15px 0;
  }

  .status-button {
    width: calc(100% - 30px);
    margin: 0 15px 15px;
  }

  .delete-order {
    top: 15px;
    right: 15px;
  }
}
</style>
