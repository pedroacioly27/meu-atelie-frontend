
<template>
  <AppLayout>
    <div class="dashboard-page">
      <div class="welcome">
        <div class="welcome-content">
          <span class="eyebrow">Resumo</span>

          <h2>
            Olá,
            {{ auth.user?.name?.split(" ")[0] || "artesã(o)" }}
            👋
          </h2>

          <p>Tenha suas medidas sempre à mão.</p>
        </div>

        <button class="primary new-order-button" type="button" @click="showCreateModal = true">
          <span>+</span>
          Nova encomenda
        </button>
      </div>

      <div class="stats">
        <div class="stat">
          <div class="stat-icon orders-icon">
            <span>♡</span>
          </div>

          <div class="stat-content">
            <span>Encomendas</span>
            <strong>{{ orders.length }}</strong>
            <small>Cadastradas</small>
          </div>
        </div>

        <div class="stat">
          <div class="stat-icon pieces-icon">
            <span>✿</span>
          </div>

          <div class="stat-content">
            <span>Peças</span>
            <strong>{{ totalPieces }}</strong>
            <small>Nas encomendas</small>
          </div>
        </div>

        <div class="stat latest-stat">
          <div class="stat-icon latest-icon">
            <span>♡</span>
          </div>

          <div class="stat-content">
            <span>Última encomenda</span>
            <strong>{{ latestOrder?.clientName || "—" }}</strong>
            <small>{{ latestOrder?.description || "Nenhuma ainda" }}</small>
          </div>
        </div>
      </div>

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
            @select-date="loadDayOrders"
          />
        </div>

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
        </div>
      </section>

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
      </section>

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
  startOfWeek,
  endOfWeek,
  parseISO,
  isWithinInterval,
  format,
} from "date-fns";

import { ptBR } from "date-fns/locale";

import AppLayout from "../../layouts/AppLayout.vue";
import DeliveryCalendar from "../../components/DeliveryCalendar.vue";
import OrderCreateModal from "../../components/OrderCreateModal.vue";

import { useAuthStore } from "../../stores/auth";
import { getOrders, updateOrder } from "../../services/orders.service";

import type { Order } from "../../types";

const auth = useAuthStore();

const orders = ref<Order[]>([]);
const weeklyOrders = ref<Order[]>([]);

const selectedDate = ref(new Date().toLocaleDateString("en-CA"));
const dayOrders = ref<Order[]>([]);

const loading = ref(true);
const loadingDayOrders = ref(false);
const loadingWeeklyOrders = ref(true);
const dayError = ref("");

const showCreateModal = ref(false);
const updatingOrderId = ref<number | null>(null);

const totalPieces = computed(() => {
  return orders.value.reduce(
    (sum, order) => sum + (order.pieces?.length || 0),
    0,
  );
});

const latestOrder = computed(() => {
  return [...orders.value].sort((a, b) => b.id - a.id)[0];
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
      .sort((a, b) =>
        a.deliveryDate!.localeCompare(b.deliveryDate!),
      );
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

async function toggleOrderStatus(order: Order) {
  if (updatingOrderId.value !== null) return;

  const newStatus: Order["status"] =
    order.status === "COMPLETED" ? "PENDING" : "COMPLETED";

  updatingOrderId.value = order.id;

  try {
    const updatedOrder = await updateOrder(order.id, {
      status: newStatus,
    });

    weeklyOrders.value = weeklyOrders.value.map((item) =>
      item.id === updatedOrder.id ? updatedOrder : item,
    );

    orders.value = orders.value.map((item) =>
      item.id === updatedOrder.id ? updatedOrder : item,
    );

    dayOrders.value = dayOrders.value.map((item) =>
      item.id === updatedOrder.id ? updatedOrder : item,
    );
  } catch (error) {
    console.error("Erro ao atualizar status da encomenda:", error);
    alert("Não foi possível atualizar o status da encomenda.");
  } finally {
    updatingOrderId.value = null;
  }
}

async function loadDayOrders(date: string) {
  selectedDate.value = date;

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
    weeklyOrders.value = [
      ...weeklyOrders.value.filter((item) => item.id !== order.id),
      order,
    ]
      .filter((item) => {
        if (!item.deliveryDate) return false;

        const { start, end } = getWeekInterval();

        return isWithinInterval(parseISO(item.deliveryDate), { start, end });
      })
      .sort((a, b) =>
        a.deliveryDate!.localeCompare(b.deliveryDate!),
      );

    orders.value = [
      order,
      ...orders.value.filter((item) => item.id !== order.id),
    ].sort((a, b) => b.id - a.id);
  }

  if (order.deliveryDate === selectedDate.value) {
    dayOrders.value = [
      order,
      ...dayOrders.value.filter((item) => item.id !== order.id),
    ];
  }
}

onMounted(async () => {
  try {
    const data = await getOrders({
      onlyWithDeliveryDate: true,
    });

    orders.value = data.sort((a, b) => b.id - a.id);

    await loadDayOrders(selectedDate.value);
  } catch (error) {
    console.error("Erro ao carregar encomendas:", error);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding-bottom: 24px;
}

/* Boas-vindas */

.welcome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 26px 28px;
  border: 1px solid #EACBD5;
  border-radius: 20px;
  background: linear-gradient(115deg, #FFFAFB 0%, #F9EDF1 100%);
}

.welcome-content {
  min-width: 0;
}

.eyebrow,
.section-eyebrow {
  display: inline-block;
  margin-bottom: 7px;
  color: #B96F89;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.welcome h2 {
  margin: 0;
  color: #704D4C;
  font-size: 1.75rem;
  font-weight: 750;
  letter-spacing: -0.04em;
}

.welcome p {
  margin: 7px 0 0;
  color: #987777;
  font-size: 0.93rem;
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

/* Indicadores */

.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
  min-height: 112px;
  padding: 19px;
  border: 1px solid #EACBD5;
  border-radius: 17px;
  background: #FFFAFB;
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 20px rgba(150, 95, 110, 0.07);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  font-size: 1.5rem;
}

.orders-icon {
  background: #F9E5EC;
  color: #B96F89;
}

.pieces-icon {
  background: #F5E9DF;
  color: #B48770;
}

.latest-icon {
  background: #F1D9E1;
  color: #A96680;
}

.stat-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 3px;
}

.stat-content > span {
  color: #987777;
  font-size: 0.82rem;
  font-weight: 550;
}

.stat-content strong {
  overflow: hidden;
  color: #704D4C;
  font-size: 1.65rem;
  font-weight: 750;
  letter-spacing: -0.04em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.latest-stat .stat-content strong {
  font-size: 1.15rem;
}

.stat-content small {
  overflow: hidden;
  color: #A58D8E;
  font-size: 0.76rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Seções */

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

.section-head h2 {
  margin: 0;
  color: #704D4C;
  font-size: 1.25rem;
  font-weight: 750;
  letter-spacing: -0.025em;
}

.section-head p {
  margin: 5px 0 0;
  color: #987777;
  font-size: 0.86rem;
}

.section-eyebrow {
  margin-bottom: 5px;
  font-size: 0.68rem;
}

/* Calendário */

.calendar-card {
  padding: 18px;
  border: 1px solid #EACBD5;
  border-radius: 17px;
  background: #FFFAFB;
}

.day-orders {
  display: flex;
  flex-direction: column;
  gap: 13px;
  padding: 19px;
  border: 1px solid #EACBD5;
  border-radius: 17px;
  background: #FFFAFB;
}

.subsection-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.subsection-head h3 {
  margin: 0;
  color: #704D4C;
  font-size: 1.02rem;
  font-weight: 700;
}

.day-count {
  padding: 6px 11px;
  border-radius: 20px;
  background: #F9E5EC;
  color: #B96F89;
  font-size: 0.76rem;
  font-weight: 650;
  white-space: nowrap;
}

/* Listas de encomendas */

.order-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 15px;
  border: 1px solid #EACBD5;
  border-left: 4px solid #D8B4C0;
  border-radius: 13px;
  background: #FFFAFB;
  transition: transform 0.2s, box-shadow 0.2s;
}

.order-row:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 13px rgba(150, 95, 110, 0.06);
}

.order-link {
  display: flex;
  align-items: center;
  flex: 1;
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
  width: 40px;
  height: 40px;
  border: 1px solid #EACBD5;
  border-radius: 13px;
  background: #F9E5EC;
  color: #A96680;
  font-size: 1rem;
  font-weight: 750;
}

.order-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  gap: 4px;
}

.order-info strong,
.order-info small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-info strong {
  color: #704D4C;
  font-size: 0.9rem;
  font-weight: 700;
}

.order-info small {
  color: #987777;
  font-size: 0.8rem;
}

.count {
  flex-shrink: 0;
  color: #987777;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
}

/* Status */

.order-row.status-pending {
  border-left-color: #DDAA69;
  background: #FFFCF7;
}

.order-row.status-in_production {
  border-left-color: #A99ACB;
  background: #FBF9FF;
}

.order-row.status-completed {
  border-left-color: #91B89B;
  background: #F8FCF8;
}

.status-label {
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 0.73rem;
  font-weight: 650;
  white-space: nowrap;
}

.status-pending .status-label {
  background: #F8EBD6;
  color: #98703F;
}

.status-in_production .status-label {
  background: #ECE7F6;
  color: #756394;
}

.status-completed .status-label {
  background: #E4F1E6;
  color: #5D8968;
}

/* Botão de status */

.status-button {
  flex-shrink: 0;
  padding: 8px 12px;
  border: 1px solid #EACBD5;
  border-radius: 9px;
  background: #FFFAFB;
  color: #A96680;
  font-size: 0.75rem;
  font-weight: 650;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.status-button:hover:not(:disabled) {
  border-color: #D58BA4;
  background: #F9E5EC;
  color: #A96680;
}

.status-button:disabled {
  opacity: 0.6;
  cursor: wait;
}

/* Lista semanal */

.weekly-section .section-head {
  margin-bottom: 1px;
}

.see-all {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #B96F89;
  font-size: 0.85rem;
  font-weight: 650;
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.2s;
}

.see-all:hover {
  color: #92536B;
}

.delivery-date {
  min-width: 48px;
  text-align: right;
}

/* Mensagens */

.empty {
  margin: 0;
  padding: 20px;
  border: 1px dashed #EACBD5;
  border-radius: 13px;
  background: #FFFAFB;
  color: #987777;
  font-size: 0.86rem;
  text-align: center;
}

.error-message {
  border-color: #E7B7B7;
  color: #A65F5F;
}

/* Responsividade */

@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .latest-stat {
    grid-column: 1 / -1;
  }
}

@media (max-width: 600px) {
  .dashboard-page {
    gap: 22px;
  }

  .welcome {
    align-items: flex-start;
    flex-direction: column;
    padding: 21px;
  }

  .welcome h2 {
    font-size: 1.45rem;
  }

  .new-order-button {
    width: 100%;
  }

  .stats {
    grid-template-columns: 1fr;
    gap: 11px;
  }

  .stat {
    min-height: 88px;
    padding: 15px;
  }

  .latest-stat {
    grid-column: auto;
  }

  .section-head {
    align-items: flex-start;
  }

  .section-head h2 {
    font-size: 1.12rem;
  }

  .calendar-card {
    padding: 10px;
  }

  .day-orders {
    padding: 15px;
  }

  .order-row {
    flex-wrap: wrap;
    padding: 12px;
  }

  .order-link {
    flex-wrap: wrap;
  }

  .order-info {
    flex-basis: calc(100% - 55px);
  }

  .status-button {
    width: 100%;
    min-height: 36px;
  }

  .status-label {
    margin-left: auto;
  }

  .delivery-date {
    margin-left: auto;
  }

  .see-all {
    font-size: 0.78rem;
  }
}
</style>
