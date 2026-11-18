
<template>
  <AppLayout>
    <div class="dashboard-page">
      <!-- RESUMO FINANCEIRO -->
      <section class="finance-overview">
        <div class="finance-heading">
          <div>
            <span class="section-eyebrow">Visão geral</span>
            <h2>
              {{ financeTab === "monthly" ? "Resumo financeiro" : "Rendimento anual" }}
            </h2>
            <p class="finance-description">
              {{
                financeTab === "monthly"
                  ? "Acompanhe suas movimentações e encomendas."
                  : "Acompanhe a evolução financeira do seu ateliê."
              }}
            </p>
          </div>

          <div class="dashboard-actions">
            <div v-if="financeTab === 'monthly'" class="month-selector">
              <button type="button" aria-label="Mês anterior" @click="changeMonth(-1)">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <span>{{ currentMonthLabel }}</span>

              <button type="button" aria-label="Próximo mês" @click="changeMonth(1)">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>

            <div v-else class="month-selector year-selector">
              <button type="button" aria-label="Ano anterior" @click="changeYear(-1)">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <span>{{ selectedYear }}</span>

              <button
                type="button"
                aria-label="Próximo ano"
                :disabled="selectedYear >= currentYear"
                @click="changeYear(1)"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>

            <button type="button" class="new-order-button" @click="showCreateModal = true">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Nova encomenda
            </button>
          </div>
        </div>

        <!-- ABAS -->
        <div class="finance-tabs">
          <button
            type="button"
            :class="{ active: financeTab === 'monthly' }"
            @click="changeFinanceTab('monthly')"
          >
            <span class="tab-icon">▦</span>
            Mensal
          </button>

          <button
            type="button"
            :class="{ active: financeTab === 'annual' }"
            @click="changeFinanceTab('annual')"
          >
            <span class="tab-icon">▤</span>
            Anual
          </button>
        </div>

        <!-- RESUMO MENSAL -->
        <template v-if="financeTab === 'monthly'">
          <p v-if="loadingFinanceSummary" class="empty">
            Carregando resumo financeiro...
          </p>

          <p v-else-if="financeError" class="empty error-message">
            {{ financeError }}
          </p>

          <div v-else class="finance-stats">
            <div class="finance-stat income-stat">
              <span class="finance-stat-label">Entradas do mês</span>
              <strong>{{ formatCurrency(financeSummary.totalIncome) }}</strong>
              <small>Valores recebidos</small>
            </div>

            <div class="finance-stat expense-stat">
              <span class="finance-stat-label">Saídas do mês</span>
              <strong>{{ formatCurrency(financeSummary.totalExpense) }}</strong>
              <small>Despesas registradas</small>
            </div>

            <div class="finance-stat balance-stat">
              <span class="finance-stat-label">Saldo do mês</span>
              <strong>{{ formatCurrency(financeSummary.balance) }}</strong>
              <small>Entradas menos saídas</small>
            </div>

            <div class="finance-stat orders-stat">
              <span class="finance-stat-label">Encomendas no mês</span>
              <strong>{{ monthlyOrders.length }}</strong>
              <small>Com entrega prevista</small>
            </div>

            <div class="finance-stat pending-stat">
              <span class="finance-stat-label">Faltam entregar</span>
              <strong>{{ pendingMonthlyOrders.length }}</strong>
              <small>Pendentes ou em produção</small>
            </div>
          </div>
        </template>

        <!-- RESUMO ANUAL -->
        <template v-else>
          <p v-if="loadingAnnualSummary" class="empty">
            Carregando rendimento anual...
          </p>

          <p v-else-if="annualError" class="empty error-message">
            {{ annualError }}
          </p>

          <template v-else>
            <div class="finance-stats annual-stats">
              <div class="finance-stat income-stat">
                <span class="finance-stat-label">Entradas do ano</span>
                <strong>{{ formatCurrency(annualSummary.totalIncome) }}</strong>
                <small>Total recebido no ano</small>
              </div>

              <div class="finance-stat expense-stat">
                <span class="finance-stat-label">Saídas do ano</span>
                <strong>{{ formatCurrency(annualSummary.totalExpense) }}</strong>
                <small>Total de despesas no ano</small>
              </div>

              <div class="finance-stat balance-stat">
                <span class="finance-stat-label">Saldo do ano</span>
                <strong>{{ formatCurrency(annualSummary.balance) }}</strong>
                <small>Entradas menos saídas</small>
              </div>
            </div>

            <!-- GRÁFICO ANUAL -->
            <div class="annual-chart-card">
              <div class="chart-heading">
                <div>
                  <span class="section-eyebrow">Desempenho</span>
                  <h3>Movimentação mês a mês</h3>
                  <p>Comparativo de entradas e saídas em {{ selectedYear }}.</p>
                </div>

                <div class="chart-legend">
                  <span>
                    <i class="legend-dot income-dot"></i>
                    Entradas
                  </span>
                  <span>
                    <i class="legend-dot expense-dot"></i>
                    Saídas
                  </span>
                </div>
              </div>

              <div class="annual-chart">
                <div v-for="month in annualMonths" :key="month.month" class="chart-month">
                  <span class="chart-month-label">{{ month.label }}</span>

                  <div class="chart-bars">
                    <div class="chart-bar-track">
                      <div
                        class="chart-bar income-bar"
                        :style="{ width: getBarWidth(month.totalIncome) }"
                        :title="`Entradas: ${formatCurrency(month.totalIncome)}`"
                      ></div>
                    </div>

                    <div class="chart-bar-track">
                      <div
                        class="chart-bar expense-bar"
                        :style="{ width: getBarWidth(month.totalExpense) }"
                        :title="`Saídas: ${formatCurrency(month.totalExpense)}`"
                      ></div>
                    </div>
                  </div>

                  <div class="chart-values">
                    <span>{{ formatCompactCurrency(month.totalIncome) }}</span>
                    <span>{{ formatCompactCurrency(month.totalExpense) }}</span>
                  </div>
                </div>
              </div>

              <div class="chart-footer">
                <span>
                  <strong>{{ annualMonths.length }}</strong>
                  meses consultados
                </span>

                <span>
                  Maior entrada:
                  <strong>{{ formatCurrency(highestIncomeMonth.totalIncome) }}</strong>
                  <small>({{ highestIncomeMonth.label }})</small>
                </span>
              </div>
            </div>
          </template>
        </template>

        <RouterLink to="/finance" class="finance-link">
          Acessar financeiro <span>→</span>
        </RouterLink>
      </section>

      <!-- CALENDÁRIO -->
      <section class="delivery-section">
        <div class="section-head">
          <div>
            <span class="section-eyebrow">Organização</span>
            <h2>Calendário de entregas</h2>
            <p>Selecione um dia para consultar as encomendas previstas.</p>
          </div>
        </div>

        <div class="calendar-card">
          <DeliveryCalendar
            :delivery-orders="orders"
            :month="selectedMonth"
            :selected-date="selectedDate"
            @update:month="handleMonthChange"
            @select-date="loadDayOrders"
          />
        </div>

        <!-- ENCOMENDAS DO DIA -->
        <div class="day-orders">
          <div class="subsection-head">
            <div>
              <span class="section-eyebrow">Agenda</span>
              <h3>
                Entregas de
                {{ selectedDate.split("-").reverse().join("/") }}
              </h3>
            </div>

            <span class="day-count">
              {{ dayOrders.length }}
              {{ dayOrders.length === 1 ? "encomenda" : "encomendas" }}
            </span>
          </div>

          <p v-if="loadingDayOrders" class="empty">
            Carregando encomendas do dia...
          </p>

          <p v-else-if="dayError" class="empty error-message">
            {{ dayError }}
          </p>

          <p v-else-if="!dayOrders.length" class="empty">
            Nenhuma encomenda com entrega prevista para este dia.
          </p>

          <div v-else class="order-list">
            <div
              v-for="order in dayOrders"
              :key="order.id"
              class="order-row"
              :class="getStatusClass(order)"
            >
              <RouterLink :to="`/orders/${order.id}`" class="order-link">
                <span class="avatar">
                  {{ order.clientName.charAt(0).toUpperCase() }}
                </span>

                <div class="order-info">
                  <strong>{{ order.clientName }}</strong>
                  <small>{{ order.description || "Sem descrição" }}</small>
                </div>

                <span class="count">
                  {{ order.pieces?.length ?? 0 }} peças
                </span>
              </RouterLink>

              <div class="order-actions">
                <button
                  class="status-button"
                  type="button"
                  :disabled="
                    updatingOrderId === order.id ||
                    deletingOrderId === order.id
                  "
                  @click="toggleOrderStatus(order)"
                >
                  {{
                    updatingOrderId === order.id
                      ? "Salvando..."
                      : getStatusButtonLabel(order)
                  }}
                </button>

                <button
                  class="delete-order-button"
                  type="button"
                  :disabled="
                    updatingOrderId === order.id ||
                    deletingOrderId === order.id
                  "
                  aria-label="Excluir encomenda"
                  title="Excluir encomenda"
                  @click="openDeleteModal(order)"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="m19 6-1 14H6L5 6" />
                    <path d="M10 11v5M14 11v5" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ENCOMENDAS DA SEMANA -->
      <section class="weekly-section">
        <div class="section-head">
          <div>
            <span class="section-eyebrow">Planejamento</span>
            <h2>Encomendas da semana</h2>
            <p>Entregas de {{ weekLabel }}.</p>
          </div>

          <RouterLink to="/orders" class="see-all">
            Ver todas <span>→</span>
          </RouterLink>
        </div>

        <div v-if="loadingWeeklyOrders" class="empty">
          Carregando encomendas da semana...
        </div>

        <div v-else-if="!weeklyOrders.length" class="empty">
          Nenhuma encomenda com entrega prevista para esta semana.
        </div>

        <div v-else class="order-list">
          <div
            v-for="order in weeklyOrders"
            :key="order.id"
            class="order-row"
            :class="getStatusClass(order)"
          >
            <RouterLink :to="`/orders/${order.id}`" class="order-link">
              <span class="avatar">
                {{ order.clientName.charAt(0).toUpperCase() }}
              </span>

              <div class="order-info">
                <strong>{{ order.clientName }}</strong>
                <small>{{ order.description || "Sem descrição" }}</small>
              </div>

              <span class="status-label">
                {{ getStatusLabel(order) }}
              </span>

              <span class="count delivery-date">
                {{ formatDeliveryDate(order.deliveryDate) }}
              </span>
            </RouterLink>

            <div class="order-actions">
              <button
                class="status-button"
                type="button"
                :disabled="
                  updatingOrderId === order.id ||
                  deletingOrderId === order.id
                "
                @click="toggleOrderStatus(order)"
              >
                {{
                  updatingOrderId === order.id
                    ? "Salvando..."
                    : getStatusButtonLabel(order)
                }}
              </button>

              <button
                class="delete-order-button"
                type="button"
                :disabled="
                  updatingOrderId === order.id ||
                  deletingOrderId === order.id
                "
                aria-label="Excluir encomenda"
                title="Excluir encomenda"
                @click="openDeleteModal(order)"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="m19 6-1 14H6L5 6" />
                  <path d="M10 11v5M14 11v5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- CONFIRMAÇÃO DE REABERTURA -->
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
              {{ updatingOrderId !== null ? "Reabrindo..." : "Sim, reabrir encomenda" }}
            </button>
          </div>
        </section>
      </div>

      <!-- CONFIRMAÇÃO DE EXCLUSÃO -->
      <div
        v-if="showDeleteModal"
        class="delete-modal-backdrop"
        @click.self="closeDeleteModal"
      >
        <section
          class="delete-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div class="delete-modal-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="m19 6-1 14H6L5 6" />
              <path d="M10 11v5M14 11v5" />
            </svg>
          </div>

          <span class="section-eyebrow">Atenção</span>

          <h3 id="delete-modal-title">Excluir encomenda?</h3>

          <p class="delete-modal-description">
            Você está prestes a excluir a encomenda
            <strong v-if="orderToDelete">
              #{{ String(orderToDelete.orderNumber).padStart(4, "0") }}
              — {{ orderToDelete.clientName }}
            </strong>.
            Essa ação não poderá ser desfeita.
          </p>

          <div class="delete-modal-warning">
            <strong>O pagamento recebido foi devolvido ao cliente?</strong>

            <p>
              Escolha conforme o que aconteceu para manter o financeiro correto.
            </p>

            <ul>
              <li>
                <strong>Sim:</strong>
                será registrado um estorno no financeiro.
              </li>
              <li>
                <strong>Não:</strong>
                o recebimento original será mantido.
              </li>
            </ul>
          </div>

          <div class="delete-modal-actions">
            <button
              type="button"
              class="delete-cancel-button"
              :disabled="deletingOrderId !== null"
              @click="closeDeleteModal"
            >
              Cancelar
            </button>

            <button
              type="button"
              class="delete-no-refund-button"
              :disabled="deletingOrderId !== null"
              @click="confirmDeleteOrder(false)"
            >
              {{
                deletingOrderId !== null
                  ? "Excluindo..."
                  : "Não, manter recebimento"
              }}
            </button>

            <button
              type="button"
              class="delete-refund-button"
              :disabled="deletingOrderId !== null"
              @click="confirmDeleteOrder(true)"
            >
              {{
                deletingOrderId !== null
                  ? "Excluindo..."
                  : "Sim, foi estornado"
              }}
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

import {
  addMonths,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  parseISO,
  isWithinInterval,
  format,
} from "date-fns";

import { ptBR } from "date-fns/locale";

import AppLayout from "../../layouts/AppLayout.vue";
import DeliveryCalendar from "../../components/DeliveryCalendar.vue";
import OrderCreateModal from "../../components/OrderCreateModal.vue";

import {
  getOrders,
  updateOrder,
  deleteOrder,
} from "../../services/orders.service";

import { getTransactionSummary } from "../../services/transactions.service";

import type { Order, TransactionSummary } from "../../types";

type FinanceTab = "monthly" | "annual";

interface AnnualMonth {
  month: number;
  label: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

const today = new Date();

const originMonth = format(today, "yyyy-MM");

const selectedMonth = ref(originMonth);
const selectedDate = ref(format(today, "yyyy-MM-dd"));
const originSelectedDate = ref(selectedDate.value);

const orders = ref<Order[]>([]);
const weeklyOrders = ref<Order[]>([]);
const dayOrders = ref<Order[]>([]);

const loadingDayOrders = ref(false);
const loadingWeeklyOrders = ref(true);
const dayError = ref("");

const showCreateModal = ref(false);
const updatingOrderId = ref<number | null>(null);

const showReopenModal = ref(false);
const orderToReopen = ref<Order | null>(null);

const showDeleteModal = ref(false);
const orderToDelete = ref<Order | null>(null);
const deletingOrderId = ref<number | null>(null);

const financeTab = ref<FinanceTab>("monthly");

const currentYear = today.getFullYear();
const selectedYear = ref(currentYear);

const financeSummary = ref<TransactionSummary>({
  totalIncome: 0,
  totalExpense: 0,
  balance: 0,
});

const annualSummary = ref<TransactionSummary>({
  totalIncome: 0,
  totalExpense: 0,
  balance: 0,
});

const annualMonths = ref<AnnualMonth[]>([]);

const loadingFinanceSummary = ref(true);
const loadingAnnualSummary = ref(false);

const financeError = ref("");
const annualError = ref("");

const currentMonthLabel = computed(() => {
  return format(parseISO(`${selectedMonth.value}-01`), "MMMM 'de' yyyy", {
    locale: ptBR,
  });
});

const monthlyOrders = computed(() => {
  return orders.value.filter((order) => {
    return order.deliveryDate?.startsWith(`${selectedMonth.value}-`);
  });
});

const pendingMonthlyOrders = computed(() => {
  return monthlyOrders.value.filter((order) => {
    return order.status === "PENDING" || order.status === "IN_PRODUCTION";
  });
});

const weekLabel = computed(() => {
  const selectedDay = parseISO(selectedDate.value);

  const start = startOfWeek(selectedDay, { weekStartsOn: 0 });
  const end = endOfWeek(selectedDay, { weekStartsOn: 0 });

  if (
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear()
  ) {
    return `${format(start, "dd")} a ${format(end, "dd/MM")}`;
  }

  return `${format(start, "dd/MM")} a ${format(end, "dd/MM")}`;
});

const highestIncomeMonth = computed(() => {
  if (!annualMonths.value.length) {
    return {
      month: 0,
      label: "—",
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
    };
  }

  return annualMonths.value.reduce((highest, month) => {
    return month.totalIncome > highest.totalIncome ? month : highest;
  }, annualMonths.value[0]);
});

const chartMaximum = computed(() => {
  return Math.max(
    1,
    ...annualMonths.value.flatMap((month) => [
      month.totalIncome,
      month.totalExpense,
    ]),
  );
});

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatCompactCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function getBarWidth(value: number) {
  return `${(value / chartMaximum.value) * 100}%`;
}

function getMonthDateRange(month: string) {
  const date = parseISO(`${month}-01`);

  return {
    startDate: format(startOfMonth(date), "yyyy-MM-dd"),
    endDate: format(endOfMonth(date), "yyyy-MM-dd"),
  };
}

function getYearDateRange(year: number) {
  return {
    startDate: `${year}-01-01`,
    endDate: `${year}-12-31`,
  };
}

async function loadFinanceSummary() {
  loadingFinanceSummary.value = true;
  financeError.value = "";

  try {
    const { startDate, endDate } = getMonthDateRange(selectedMonth.value);

    financeSummary.value = await getTransactionSummary({
      startDate,
      endDate,
    });
  } catch (error) {
    console.error("Erro ao carregar resumo financeiro:", error);
    financeError.value = "Não foi possível carregar o resumo financeiro.";
  } finally {
    loadingFinanceSummary.value = false;
  }
}

async function loadAnnualSummary() {
  loadingAnnualSummary.value = true;
  annualError.value = "";

  try {
    const year = selectedYear.value;
    const { startDate, endDate } = getYearDateRange(year);

    const annualResult = await getTransactionSummary({
      startDate,
      endDate,
    });

    const monthlyResults = await Promise.all(
      Array.from({ length: 12 }, async (_, index) => {
        const monthNumber = index + 1;
        const month = `${year}-${String(monthNumber).padStart(2, "0")}`;
        const range = getMonthDateRange(month);

        const summary = await getTransactionSummary(range);

        return {
          month: monthNumber,
          label: format(parseISO(`${month}-01`), "MMM", {
            locale: ptBR,
          }),
          totalIncome: summary.totalIncome,
          totalExpense: summary.totalExpense,
          balance: summary.balance,
        };
      }),
    );

    annualSummary.value = annualResult;
    annualMonths.value = monthlyResults;
  } catch (error) {
    console.error("Erro ao carregar resumo anual:", error);
    annualError.value = "Não foi possível carregar o rendimento anual.";
  } finally {
    loadingAnnualSummary.value = false;
  }
}

function changeFinanceTab(tab: FinanceTab) {
  financeTab.value = tab;

  if (tab === "annual") {
    void loadAnnualSummary();
  }
}

function changeYear(amount: number) {
  const nextYear = selectedYear.value + amount;

  if (nextYear > currentYear || nextYear < 2000) return;

  selectedYear.value = nextYear;
  void loadAnnualSummary();
}

function getWeekInterval(referenceDate: string = selectedDate.value) {
  const selectedDay = parseISO(referenceDate);

  return {
    start: startOfWeek(selectedDay, { weekStartsOn: 0 }),
    end: endOfWeek(selectedDay, { weekStartsOn: 0 }),
  };
}

async function loadWeeklyOrders(referenceDate: string = selectedDate.value) {
  loadingWeeklyOrders.value = true;

  try {
    const allOrders = await getOrders({
      onlyWithDeliveryDate: true,
    });

    const { start, end } = getWeekInterval(referenceDate);

    weeklyOrders.value = allOrders
      .filter((order) => {
        if (!order.deliveryDate) return false;

        const deliveryDate = parseISO(order.deliveryDate);

        return isWithinInterval(deliveryDate, { start, end });
      })
      .sort((a, b) => a.deliveryDate!.localeCompare(b.deliveryDate!));
  } catch (error) {
    console.error("Erro ao carregar encomendas da semana:", error);
    weeklyOrders.value = [];
  } finally {
    loadingWeeklyOrders.value = false;
  }
}

function formatDeliveryDate(date?: string | null) {
  if (!date) return "";

  return format(parseISO(date), "dd/MM", { locale: ptBR });
}

function getStatusLabel(order: Order) {
  const labels = {
    PENDING: "Pendente",
    IN_PRODUCTION: "Em produção",
    COMPLETED: "Concluída",
  };

  return labels[order.status];
}

function getStatusClass(order: Order) {
  return `status-${order.status.toLowerCase()}`;
}

function getStatusButtonLabel(order: Order) {
  return order.status === "COMPLETED"
    ? "Voltar para pendente"
    : "Marcar como concluída";
}

function handleMonthChange(month: string) {
  if (month === selectedMonth.value) return;

  selectedMonth.value = month;

  if (month === originMonth) {
    void loadDayOrders(originSelectedDate.value);
    void loadFinanceSummary();
    return;
  }

  const firstDay = `${month}-01`;

  void loadDayOrders(firstDay);
  void loadFinanceSummary();
}

function changeMonth(amount: number) {
  const current = parseISO(`${selectedMonth.value}-01`);
  const next = addMonths(current, amount);

  handleMonthChange(format(next, "yyyy-MM"));
}

function updateOrderInLists(updatedOrder: Order) {
  orders.value = orders.value.map((item) =>
    item.id === updatedOrder.id ? updatedOrder : item,
  );

  weeklyOrders.value = weeklyOrders.value.map((item) =>
    item.id === updatedOrder.id ? updatedOrder : item,
  );

  dayOrders.value = dayOrders.value.map((item) =>
    item.id === updatedOrder.id ? updatedOrder : item,
  );
}

function removeOrderFromLists(orderId: number) {
  orders.value = orders.value.filter((item) => item.id !== orderId);

  weeklyOrders.value = weeklyOrders.value.filter(
    (item) => item.id !== orderId,
  );

  dayOrders.value = dayOrders.value.filter(
    (item) => item.id !== orderId,
  );
}

async function refreshFinancialSummaries() {
  await loadFinanceSummary();

  if (financeTab.value === "annual") {
    await loadAnnualSummary();
  }
}

function closeReopenModal() {
  if (updatingOrderId.value !== null) return;

  showReopenModal.value = false;
  orderToReopen.value = null;
}

async function toggleOrderStatus(order: Order) {
  if (
    updatingOrderId.value !== null ||
    deletingOrderId.value !== null
  ) {
    return;
  }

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

    updateOrderInLists(updatedOrder);
    await refreshFinancialSummaries();
  } catch (error) {
    console.error("Erro ao concluir encomenda:", error);
    alert("Não foi possível atualizar o status da encomenda.");
  } finally {
    updatingOrderId.value = null;
  }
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

    updateOrderInLists(updatedOrder);

    showReopenModal.value = false;
    orderToReopen.value = null;

    await refreshFinancialSummaries();
  } catch (error) {
    console.error("Erro ao reabrir encomenda:", error);
    alert("Não foi possível reabrir a encomenda. Tente novamente.");
  } finally {
    updatingOrderId.value = null;
  }
}

/* EXCLUSÃO DE ENCOMENDA */

function openDeleteModal(order: Order) {
  if (
    updatingOrderId.value !== null ||
    deletingOrderId.value !== null
  ) {
    return;
  }

  orderToDelete.value = order;
  showDeleteModal.value = true;
}

function closeDeleteModal() {
  if (deletingOrderId.value !== null) return;

  showDeleteModal.value = false;
  orderToDelete.value = null;
}

async function confirmDeleteOrder(refunded: boolean) {
  const order = orderToDelete.value;

  if (
    !order ||
    deletingOrderId.value !== null ||
    updatingOrderId.value !== null
  ) {
    return;
  }

  deletingOrderId.value = order.id;

  try {
    await deleteOrder(order.id, refunded);

    removeOrderFromLists(order.id);

    showDeleteModal.value = false;
    orderToDelete.value = null;

    await refreshFinancialSummaries();
  } catch (error) {
    console.error("Erro ao excluir encomenda:", error);
    alert("Não foi possível excluir a encomenda. Tente novamente.");
  } finally {
    deletingOrderId.value = null;
  }
}

async function loadDayOrders(date: string) {
  selectedDate.value = date;

  if (date.startsWith(`${originMonth}-`)) {
    originSelectedDate.value = date;
  }

  const month = date.slice(0, 7);

  if (month !== selectedMonth.value) {
    selectedMonth.value = month;
    void loadFinanceSummary();
  }

  loadingDayOrders.value = true;
  dayError.value = "";

  await loadWeeklyOrders(date);

  try {
    dayOrders.value = await getOrders({
      deliveryDate: date,
    });
  } catch (error) {
    console.error("Erro ao carregar encomendas do dia:", error);

    dayOrders.value = [];
    dayError.value = "Não foi possível carregar as encomendas deste dia.";
  } finally {
    loadingDayOrders.value = false;
  }
}

function handleOrderCreated(order: Order) {
  if (order.deliveryDate) {
    orders.value = [
      order,
      ...orders.value.filter((item) => item.id !== order.id),
    ].sort((a, b) => b.id - a.id);

    if (order.deliveryDate === selectedDate.value) {
      dayOrders.value = [
        order,
        ...dayOrders.value.filter((item) => item.id !== order.id),
      ];
    }

    const { start, end } = getWeekInterval();

    weeklyOrders.value = orders.value
      .filter((item) => {
        if (!item.deliveryDate) return false;

        return isWithinInterval(parseISO(item.deliveryDate), {
          start,
          end,
        });
      })
      .sort((a, b) => a.deliveryDate!.localeCompare(b.deliveryDate!));
  }

  void loadFinanceSummary();

  if (financeTab.value === "annual") {
    void loadAnnualSummary();
  }
}

onMounted(async () => {
  void loadFinanceSummary();

  try {
    const data = await getOrders({
      onlyWithDeliveryDate: true,
    });

    orders.value = data.sort((a, b) => b.id - a.id);

    await loadDayOrders(selectedDate.value);
  } catch (error) {
    console.error("Erro ao carregar encomendas:", error);
  }
});
</script>


<style scoped>
.dashboard-page {
  --pink: #e58ead;
  --pink-dark: #c96f94;
  --pink-light: #fceaf1;
  --pink-soft: #fff5f8;
  --text: #604653;
  --text-soft: #9a7d8a;
  --border: #f2dce5;
  --white: #ffffff;

  display: flex;
  flex-direction: column;
  gap: 32px;
  padding-bottom: 30px;
  color: var(--text);
}

/* RESUMO FINANCEIRO */

.finance-overview {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.finance-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.finance-heading h2,
.section-head h2 {
  margin: 0;
  color: var(--text);
  font-size: 1.35rem;
  font-weight: 750;
  letter-spacing: -0.045em;
}

.finance-description {
  margin: 6px 0 0;
  color: var(--text-soft);
  font-size: 0.84rem;
}

.section-eyebrow {
  display: inline-block;
  margin-bottom: 6px;
  color: var(--pink-dark);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

/* AÇÕES DO TOPO */

.dashboard-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.new-order-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 46px;
  padding: 0 17px;
  border: 1px solid var(--pink-dark);
  border-radius: 14px;
  background: linear-gradient(135deg, #e99bb7, #d77d9f);
  box-shadow: 0 4px 12px rgba(201, 111, 148, 0.2);
  color: #ffffff;
  font-size: 0.82rem;
  font-weight: 750;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.new-order-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 16px rgba(201, 111, 148, 0.27);
}

.new-order-button:active {
  transform: scale(0.97);
}

.new-order-button svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
}

/* SELETORES */

.month-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 7px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--white);
  box-shadow: 0 3px 12px rgba(190, 112, 145, 0.06);
}

.month-selector span {
  min-width: 140px;
  color: var(--text);
  font-size: 0.87rem;
  font-weight: 750;
  text-align: center;
  text-transform: capitalize;
}

.month-selector button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: none;
  border-radius: 11px;
  background: var(--pink-soft);
  color: var(--pink-dark);
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

.month-selector button:hover:not(:disabled) {
  background: #f9dce8;
  transform: scale(1.05);
}

.month-selector button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.month-selector button:active:not(:disabled) {
  transform: scale(0.94);
}

.month-selector svg {
  display: block;
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* ABAS */

.finance-tabs {
  display: flex;
  gap: 7px;
  width: fit-content;
  padding: 5px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: #fff8fa;
}

.finance-tabs button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 112px;
  padding: 10px 17px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--text-soft);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.finance-tabs button.active {
  background: #ffffff;
  color: var(--pink-dark);
  box-shadow: 0 2px 8px rgba(190, 112, 145, 0.11);
}

.tab-icon {
  font-size: 16px;
}

/* CARTÕES FINANCEIROS */

.finance-stats {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
}

.finance-stat {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 9px;
  grid-column: span 2;
  min-width: 0;
  min-height: 142px;
  padding: 21px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 21px;
  background: var(--white);
  box-shadow: 0 5px 18px rgba(190, 112, 145, 0.055);
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}

.finance-stat:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(190, 112, 145, 0.11);
}

.finance-stat::after {
  position: absolute;
  top: -27px;
  right: -23px;
  width: 95px;
  height: 95px;
  border-radius: 50%;
  background: var(--stat-decoration, #fceaf1);
  opacity: 0.7;
  content: "";
  pointer-events: none;
}

.finance-stat-label {
  position: relative;
  z-index: 1;
  color: var(--text-soft);
  font-size: 0.8rem;
  font-weight: 700;
}

.finance-stat strong {
  position: relative;
  z-index: 1;
  overflow-wrap: anywhere;
  color: var(--stat-color, var(--text));
  font-size: clamp(1.35rem, 2vw, 1.75rem);
  font-weight: 800;
  letter-spacing: -0.055em;
}

.finance-stat small {
  position: relative;
  z-index: 1;
  color: var(--text-soft);
  font-size: 0.74rem;
}

.income-stat {
  --stat-color: #559b78;
  --stat-decoration: #ddf4e7;
  border-top: 3px solid #9bd5b1;
}

.expense-stat {
  --stat-color: #d4778d;
  --stat-decoration: #fce3ea;
  border-top: 3px solid #eba9bc;
}

.balance-stat {
  --stat-color: #b56f9a;
  --stat-decoration: #f4dff0;
  border-top: 3px solid #ddb1d5;
}

.orders-stat {
  --stat-color: #8b78b8;
  --stat-decoration: #eae4fa;
  border-top: 3px solid #c5b7e8;
}

.pending-stat {
  --stat-color: #c18a4d;
  --stat-decoration: #fff0d9;
  border-top: 3px solid #f0cb91;
}

/* GRÁFICO ANUAL */

.annual-chart-card {
  padding: 23px;
  border: 1px solid var(--border);
  border-radius: 21px;
  background: var(--white);
  box-shadow: 0 5px 18px rgba(190, 112, 145, 0.045);
}

.chart-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 25px;
}

.chart-heading h3 {
  margin: 0;
  color: var(--text);
  font-size: 1.05rem;
  font-weight: 750;
}

.chart-heading p {
  margin: 6px 0 0;
  color: var(--text-soft);
  font-size: 0.78rem;
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 13px;
  padding-top: 4px;
}

.chart-legend span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-soft);
  font-size: 0.72rem;
  white-space: nowrap;
}

.legend-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.income-dot {
  background: #83c5a0;
}

.expense-dot {
  background: #e7a0b5;
}

.annual-chart {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.chart-month {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr) 105px;
  align-items: center;
  gap: 13px;
}

.chart-month-label {
  color: var(--text-soft);
  font-size: 0.75rem;
  font-weight: 750;
  text-transform: capitalize;
}

.chart-bars {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.chart-bar-track {
  width: 100%;
  height: 9px;
  overflow: hidden;
  border-radius: 20px;
  background: #f8f0f3;
}

.chart-bar {
  height: 100%;
  min-width: 0;
  border-radius: 20px;
  transition: width 0.35s ease;
}

.income-bar {
  background: linear-gradient(90deg, #a8d9b9, #72b88f);
}

.expense-bar {
  background: linear-gradient(90deg, #f1c2d0, #df8fa9);
}

.chart-values {
  display: flex;
  flex-direction: column;
  gap: 3px;
  text-align: right;
  font-size: 0.68rem;
  font-weight: 650;
}

.chart-values span:first-child {
  color: #559b78;
}

.chart-values span:last-child {
  color: #d4778d;
}

.chart-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  margin-top: 23px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
  color: var(--text-soft);
  font-size: 0.74rem;
}

.chart-footer strong {
  color: var(--text);
  font-weight: 750;
}

.chart-footer small {
  color: var(--text-soft);
}

/* LINK FINANCEIRO */

.finance-link {
  align-self: flex-end;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  border: 1px solid #f2dce5;
  border-radius: 12px;
  background: var(--pink-soft);
  color: var(--pink-dark);
  font-size: 0.81rem;
  font-weight: 750;
  text-decoration: none;
  transition: background 0.2s, transform 0.2s;
}

.finance-link:hover {
  background: #f9dce8;
  transform: translateY(-1px);
}

/* CALENDÁRIO E SEÇÕES */

.delivery-section,
.weekly-section {
  display: flex;
  flex-direction: column;
  gap: 17px;
  min-width: 0;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.section-head p {
  margin: 6px 0 0;
  color: var(--text-soft);
  font-size: 0.84rem;
  line-height: 1.5;
}

.calendar-card {
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 22px;
  background: var(--white);
  box-shadow: 0 5px 20px rgba(190, 112, 145, 0.055);
}

/* ENCOMENDAS DO DIA */

.day-orders {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 21px;
  border: 1px solid var(--border);
  border-radius: 22px;
  background: var(--white);
  box-shadow: 0 5px 20px rgba(190, 112, 145, 0.045);
}

.subsection-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.subsection-head h3 {
  margin: 0;
  color: var(--text);
  font-size: 1.05rem;
  font-weight: 750;
  letter-spacing: -0.025em;
}

.day-count {
  padding: 7px 12px;
  border: 1px solid #f4d6e2;
  border-radius: 30px;
  background: #fff0f5;
  color: var(--pink-dark);
  font-size: 0.74rem;
  font-weight: 750;
  white-space: nowrap;
}

/* LISTA DE ENCOMENDAS */

.order-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-row {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  padding: 13px 15px;
  border: 1px solid #f2e5ea;
  border-left: 4px solid #e9c5d3;
  border-radius: 16px;
  background: #fffcfd;
  transition: border-color 0.2s, background 0.2s, transform 0.2s, box-shadow 0.2s;
}

.order-row:hover {
  transform: translateY(-2px);
  border-color: #ebcbd8;
  box-shadow: 0 5px 15px rgba(190, 112, 145, 0.07);
}

.order-link {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
  gap: 12px;
  color: inherit;
  text-decoration: none;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border: 1px solid #f3d5e0;
  border-radius: 14px;
  background: linear-gradient(145deg, #fff0f5, #f9dfea);
  color: #bc7291;
  font-size: 1rem;
  font-weight: 800;
}

.order-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  gap: 5px;
}

.order-info strong,
.order-info small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-info strong {
  color: var(--text);
  font-size: 0.88rem;
  font-weight: 750;
}

.order-info small {
  color: var(--text-soft);
  font-size: 0.77rem;
}

.count {
  flex-shrink: 0;
  color: var(--text-soft);
  font-size: 0.76rem;
  font-weight: 650;
  white-space: nowrap;
}

/* STATUS */

.order-row.status-pending {
  border-left-color: #e8b46d;
  background: #fffcf7;
}

.order-row.status-in_production {
  border-left-color: #b7a4df;
  background: #fcfaff;
}

.order-row.status-completed {
  border-left-color: #92c9a5;
  background: #fafdFA;
}

.status-label {
  padding: 6px 11px;
  border-radius: 30px;
  font-size: 0.71rem;
  font-weight: 750;
  white-space: nowrap;
}

.status-pending .status-label {
  background: #fff0d9;
  color: #a87939;
}

.status-in_production .status-label {
  background: #eee8fc;
  color: #806aae;
}

.status-completed .status-label {
  background: #e4f5e9;
  color: #548e65;
}

/* AÇÕES DA ENCOMENDA */

.order-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex: 0 0 auto;
  margin-left: auto;
}

.status-button {
  flex-shrink: 0;
  padding: 8px 13px;
  border: 1px solid #f0d5df;
  border-radius: 11px;
  background: var(--white);
  color: var(--pink-dark);
  font-size: 0.73rem;
  font-weight: 750;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, transform 0.2s;
}

.status-button:hover:not(:disabled) {
  border-color: #e6a9bf;
  background: #fff0f5;
  transform: translateY(-1px);
}

.status-button:active:not(:disabled) {
  transform: scale(0.97);
}

.status-button:disabled {
  opacity: 0.55;
  cursor: wait;
}

/* BOTÃO DE EXCLUIR */

.delete-order-button {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid #f0d5df;
  border-radius: 11px;
  background: #ffffff;
  color: #c8798d;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, transform 0.2s;
}

.delete-order-button:hover:not(:disabled) {
  border-color: #e6a9b9;
  background: #fff0f3;
  transform: translateY(-1px);
}

.delete-order-button:active:not(:disabled) {
  transform: scale(0.95);
}

.delete-order-button:disabled {
  opacity: 0.45;
  cursor: wait;
}

.delete-order-button svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* LISTA SEMANAL */

.weekly-section .section-head {
  margin-bottom: 1px;
}

.see-all {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  border-radius: 11px;
  background: var(--pink-soft);
  color: var(--pink-dark);
  font-size: 0.8rem;
  font-weight: 750;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.2s, transform 0.2s;
}

.see-all:hover {
  background: #f9dce8;
  transform: translateY(-1px);
}

.delivery-date {
  min-width: 48px;
  text-align: right;
}

/* ESTADOS VAZIOS E ERROS */

.empty {
  margin: 0;
  padding: 23px 18px;
  border: 1px dashed #ebcbd8;
  border-radius: 16px;
  background: #fffafc;
  color: var(--text-soft);
  font-size: 0.83rem;
  line-height: 1.5;
  text-align: center;
}

.error-message {
  border-color: #e8b8c1;
  background: #fff8f8;
  color: #b66a78;
}

/* MODAL DE REABERTURA */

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

/* MODAL DE EXCLUSÃO */

.delete-modal-backdrop {
  position: fixed;
  z-index: 1001;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(65, 39, 52, 0.48);
  backdrop-filter: blur(4px);
}

.delete-modal {
  width: 100%;
  max-width: 440px;
  padding: 28px;
  border: 1px solid #f2dce5;
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 20px 60px rgba(65, 39, 52, 0.2);
  animation: reopen-modal-enter 0.2s ease-out;
}

.delete-modal-icon {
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

.delete-modal-icon svg {
  width: 25px;
  height: 25px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.delete-modal h3 {
  margin: 0;
  color: #604653;
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.delete-modal-description {
  margin: 10px 0 18px;
  color: #9a7d8a;
  font-size: 0.86rem;
  line-height: 1.6;
}

.delete-modal-description strong {
  color: #604653;
}

.delete-modal-warning {
  padding: 15px 16px;
  border: 1px solid #f2dce5;
  border-radius: 15px;
  background: #fff8fa;
  color: #765969;
  font-size: 0.8rem;
  line-height: 1.6;
}

.delete-modal-warning strong {
  color: #604653;
}

.delete-modal-warning p {
  margin: 7px 0 0;
}

.delete-modal-warning ul {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 8px 0 0;
  padding-left: 19px;
}

.delete-modal-actions {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-top: 22px;
}

.delete-modal-actions button {
  min-height: 44px;
  border-radius: 12px;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 750;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s, opacity 0.2s;
}

.delete-modal-actions button:active:not(:disabled) {
  transform: scale(0.97);
}

.delete-modal-actions button:disabled {
  opacity: 0.55;
  cursor: wait;
}

.delete-cancel-button {
  border: 1px solid #ead9e0;
  background: #ffffff;
  color: #806b76;
}

.delete-cancel-button:hover:not(:disabled) {
  background: #fff7fa;
}

.delete-no-refund-button {
  border: 1px solid #e6a9bf;
  background: #fff5f8;
  color: #b76d8b;
}

.delete-no-refund-button:hover:not(:disabled) {
  background: #fceaf1;
}

.delete-refund-button {
  border: 1px solid #c96f94;
  background: linear-gradient(135deg, #e99bb7, #d77d9f);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(201, 111, 148, 0.18);
}

.delete-refund-button:hover:not(:disabled) {
  background: linear-gradient(135deg, #e38eae, #cd7095);
}

/* RESPONSIVIDADE */

@media (max-width: 1050px) {
  .finance-stats {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  .finance-stat {
    grid-column: span 3;
  }

  .finance-stat:last-child {
    grid-column: span 6;
  }

  .annual-stats .finance-stat {
    grid-column: span 2;
  }
}

@media (max-width: 700px) {
  .dashboard-page {
    gap: 25px;
  }

  .finance-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .dashboard-actions {
    width: 100%;
    align-items: stretch;
    flex-direction: column;
  }

  .month-selector {
    width: 100%;
    justify-content: space-between;
  }

  .new-order-button {
    width: 100%;
    min-height: 45px;
  }

  .finance-tabs {
    width: 100%;
  }

  .finance-tabs button {
    flex: 1;
  }

  .finance-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 11px;
  }

  .finance-stat {
    grid-column: span 1;
    min-height: 125px;
    padding: 15px;
    border-radius: 17px;
  }

  .finance-stat:last-child {
    grid-column: span 2;
  }

  .annual-stats .finance-stat,
  .annual-stats .finance-stat:last-child {
    grid-column: span 2;
  }

  .finance-stat strong {
    font-size: 1.35rem;
  }

  .finance-stat-label {
    font-size: 0.74rem;
  }

  .finance-stat small {
    font-size: 0.69rem;
  }

  .annual-chart-card {
    padding: 17px 13px;
    border-radius: 18px;
  }

  .chart-heading {
    flex-direction: column;
    gap: 12px;
  }

  .chart-month {
    grid-template-columns: 34px minmax(0, 1fr) 83px;
    gap: 8px;
  }

  .chart-values {
    font-size: 0.62rem;
  }

  .chart-footer {
    flex-direction: column;
  }

  .section-head {
    align-items: flex-start;
  }

  .section-head h2 {
    font-size: 1.17rem;
  }

  .calendar-card {
    padding: 12px;
    border-radius: 18px;
  }

  .day-orders {
    padding: 15px;
    border-radius: 18px;
  }

  .order-row {
    flex-wrap: wrap;
    padding: 12px;
  }

  .order-link {
    flex-wrap: wrap;
  }

  .order-info {
    flex-basis: calc(100% - 58px);
  }

  .order-actions {
    width: 100%;
    justify-content: flex-end;
    margin-left: 0;
  }

  .order-actions .status-button {
    flex: 0 1 auto;
    width: auto;
    min-height: 40px;
  }

  .order-actions .delete-order-button {
    width: 42px;
    height: 40px;
  }

  .status-label {
    margin-left: auto;
  }

  .delivery-date {
    margin-left: auto;
  }

  .see-all {
    padding: 7px 9px;
    font-size: 0.74rem;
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

  .delete-modal {
    padding: 23px 19px;
    border-radius: 20px;
  }

  .delete-modal-actions button {
    width: 100%;
    min-height: 46px;
  }
}

@media (max-width: 380px) {
  .finance-stats {
    grid-template-columns: 1fr;
  }

  .finance-stat,
  .finance-stat:last-child,
  .annual-stats .finance-stat,
  .annual-stats .finance-stat:last-child {
    grid-column: span 1;
  }

  .finance-stat {
    min-height: 110px;
  }

  .subsection-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .chart-month {
    grid-template-columns: 30px minmax(0, 1fr) 75px;
    gap: 6px;
  }
}
</style>
