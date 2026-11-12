<template>
  <AppLayout>
    <div class="welcome">
      <div>
        <span class="eyebrow">Resumo</span>

        <h2>
          Olá,
          {{ auth.user?.name?.split(" ")[0] || "artesã(o)" }}
          👋
        </h2>

        <p>Tenha suas medidas sempre à mão.</p>
      </div>

      <button class="primary" type="button" @click="showCreateModal = true">
        + Nova encomenda
      </button>
    </div>

    <div class="stats">
      <div class="stat">
        <span>Encomendas</span>
        <strong>{{ orders.length }}</strong>
        <small>Cadastradas</small>
      </div>

      <div class="stat">
        <span>Peças</span>
        <strong>{{ totalPieces }}</strong>
        <small>Nas encomendas</small>
      </div>

      <div class="stat">
        <span>Última encomenda</span>
        <strong>{{ latestOrder?.clientName || "—" }}</strong>
        <small>{{ latestOrder?.description || "Nenhuma ainda" }}</small>
      </div>
    </div>

    <section class="delivery-section">
      <div class="section-head">
        <div>
          <h2>Calendário de entregas</h2>
          <p>Selecione um dia para consultar as encomendas previstas.</p>
        </div>
      </div>

      <DeliveryCalendar
        :delivery-orders="orders"
        @select-date="loadDayOrders"
      />

      <div class="day-orders">
        <h3>
          Entregas de
          {{ selectedDate.split("-").reverse().join("/") }}
        </h3>

        <p v-if="loadingDayOrders" class="empty">
          Carregando encomendas do dia...
        </p>

        <p v-else-if="dayError" class="empty">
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

    <div class="section-head">
      <div>
        <h2>Encomendas da semana</h2>
        <p>Entregas de {{ weekLabel }}.</p>
      </div>

      <RouterLink to="/orders">Ver todas →</RouterLink>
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

          <span class="count">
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

    <OrderCreateModal
      v-model="showCreateModal"
      @created="handleOrderCreated"
    />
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

    // Atualiza a lista semanal.
    weeklyOrders.value = weeklyOrders.value.map((item) =>
      item.id === updatedOrder.id ? updatedOrder : item,
    );

    // Mantém a encomenda no calendário, alterando apenas seu status.
    orders.value = orders.value.map((item) =>
      item.id === updatedOrder.id ? updatedOrder : item,
    );

    // Mantém a encomenda na lista do dia selecionado.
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
    // Não usamos hideCompleted: todas as encomendas serão exibidas.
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
    // Atualiza a lista semanal.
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

    // Todas as encomendas com data alimentam o calendário,
    // inclusive as concluídas.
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

    // Carrega todas as encomendas com data, sem excluir concluídas.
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
.order-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e5e7eb;
  border-left: 4px solid #d1d5db;
  border-radius: 12px;
  background: #fff;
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

.order-info small {
  color: #64748b;
  font-size: 0.85rem;
}

.order-row.status-pending {
  border-left-color: #f59e0b;
  background: #fffbeb;
}

.order-row.status-in_production {
  border-left-color: #3b82f6;
  background: #eff6ff;
}

.order-row.status-completed {
  border-left-color: #16a34a;
  background: #f0fdf4;
}

.status-label {
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.status-pending .status-label {
  background: #fef3c7;
  color: #92400e;
}

.status-in_production .status-label {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-completed .status-label {
  background: #dcfce7;
  color: #166534;
}

.status-button {
  flex-shrink: 0;
  padding: 8px 11px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #fff;
  color: #475569;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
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
  .order-row {
    flex-wrap: wrap;
  }

  .order-link {
    flex-wrap: wrap;
  }

  .status-button {
    width: 100%;
  }

  .status-label {
    margin-left: auto;
  }
}
</style>