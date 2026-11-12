<script setup lang="ts">
import { computed, ref } from "vue";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";

import { ptBR } from "date-fns/locale";

import type { Order } from "../types";

const props = defineProps<{
  deliveryOrders: Pick<Order, "id" | "deliveryDate" | "status">[];
}>();

const emit = defineEmits<{
  selectDate: [date: string];
}>();

const currentMonth = ref(new Date());
const selectedDate = ref(format(new Date(), "yyyy-MM-dd"));

const monthLabel = computed(() =>
  format(currentMonth.value, "MMMM yyyy", { locale: ptBR }),
);

const days = computed(() => {
  const start = startOfWeek(startOfMonth(currentMonth.value), {
    weekStartsOn: 0,
  });

  const end = endOfWeek(endOfMonth(currentMonth.value), {
    weekStartsOn: 0,
  });

  return eachDayOfInterval({ start, end });
});

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function selectDay(day: Date) {
  selectedDate.value = format(day, "yyyy-MM-dd");
  emit("selectDate", selectedDate.value);
}

function previousMonth() {
  currentMonth.value = subMonths(currentMonth.value, 1);
}

function nextMonth() {
  currentMonth.value = addMonths(currentMonth.value, 1);
}

function isSelected(day: Date) {
  return selectedDate.value === format(day, "yyyy-MM-dd");
}

function isToday(day: Date) {
  return isSameDay(day, new Date());
}

function belongsToCurrentMonth(day: Date) {
  return isSameMonth(day, currentMonth.value);
}

// Retorna todas as encomendas previstas para o dia.
function getDayOrders(day: Date) {
  const date = format(day, "yyyy-MM-dd");

  return props.deliveryOrders.filter(
    (order) => order.deliveryDate === date,
  );
}

// Define a cor de cada bolinha conforme o status.
function getDotClass(status: Order["status"]) {
  return status === "COMPLETED"
    ? "dot-completed"
    : "dot-active";
}

// Texto acessível para o dia.
function getDayLabel(day: Date) {
  const dayOrders = getDayOrders(day);

  const completed = dayOrders.filter(
    (order) => order.status === "COMPLETED",
  ).length;

  const active = dayOrders.length - completed;

  return `${format(day, "dd/MM")}: ${dayOrders.length} encomenda(s), ${active} pendente(s) ou em produção e ${completed} concluída(s).`;
}
</script>

<template>
  <section class="calendar">
    <header class="calendar-header">
      <button
        type="button"
        aria-label="Mês anterior"
        @click="previousMonth"
      >
        ‹
      </button>

      <h2>{{ monthLabel }}</h2>

      <button
        type="button"
        aria-label="Próximo mês"
        @click="nextMonth"
      >
        ›
      </button>
    </header>

    <div class="calendar-grid">
      <div
        v-for="weekday in weekDays"
        :key="weekday"
        class="weekday"
      >
        {{ weekday }}
      </div>

      <button
        v-for="day in days"
        :key="format(day, 'yyyy-MM-dd')"
        type="button"
        class="calendar-day"
        :class="{
          'other-month': !belongsToCurrentMonth(day),
          selected: isSelected(day),
          today: isToday(day),
          'has-delivery': getDayOrders(day).length > 0,
        }"
        :aria-label="getDayLabel(day)"
        @click="selectDay(day)"
      >
        <span class="day-number">
          {{ format(day, "d") }}
        </span>

        <span
          v-if="getDayOrders(day).length"
          class="delivery-dots"
        >
          <span
            v-for="order in getDayOrders(day)"
            :key="order.id"
            class="delivery-dot"
            :class="getDotClass(order.status)"
          />
        </span>
      </button>
    </div>

    <div class="calendar-legend">
      <span class="legend-item">
        <span class="legend-dot dot-active"></span>
        Pendente / Em produção
      </span>

      <span class="legend-item">
        <span class="legend-dot dot-completed"></span>
        Concluída
      </span>
    </div>

    <p class="calendar-legend-description">
      Cada bolinha representa uma encomenda.
    </p>
  </section>
</template>

<style scoped>
.calendar {
  width: 100%;
  max-width: 560px;
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #fff;
  color: #1f2937;
  box-sizing: border-box;
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.calendar-header h2 {
  margin: 0;
  font-size: 1.15rem;
  text-transform: capitalize;
}

.calendar-header button {
  width: 36px;
  height: 36px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  color: #1f2937;
  cursor: pointer;
  font-size: 1.5rem;
}

.calendar-header button:hover {
  background: #f3f4f6;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
}

.weekday {
  padding: 8px 0;
  color: #6b7280;
  text-align: center;
  font-size: 0.8rem;
}

.calendar-day {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  min-width: 0;
  aspect-ratio: 1;
  padding: 8px 2px 15px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: #f9fafb;
  color: #1f2937;
  cursor: pointer;
}

.calendar-day:hover {
  border-color: #9ca3af;
}

.calendar-day.other-month {
  color: #9ca3af;
  background: #fff;
}

.calendar-day.today {
  border-color: #64748b;
  font-weight: 700;
}

.calendar-day.selected {
  background: #334155;
  color: #fff;
}

.day-number {
  line-height: 1.2;
}

.delivery-dots {
  position: absolute;
  bottom: 4px;
  left: 2px;
  right: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 3px;
  max-height: 15px;
  overflow: hidden;
}

.delivery-dot,
.legend-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  flex-shrink: 0;
  border-radius: 50%;
}

.dot-active {
  background: #eab308;
}

.dot-completed {
  background: #16a34a;
}

.calendar-day.selected .dot-active {
  background: #facc15;
}

.calendar-day.selected .dot-completed {
  background: #4ade80;
}

.calendar-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin: 16px 0 0;
  color: #6b7280;
  font-size: 0.8rem;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.calendar-legend-description {
  margin: 8px 0 0;
  color: #94a3b8;
  font-size: 0.75rem;
}

@media (max-width: 480px) {
  .calendar {
    padding: 12px;
  }

  .calendar-grid {
    gap: 3px;
  }

  .calendar-day {
    border-radius: 7px;
    padding-top: 7px;
  }

  .delivery-dots {
    gap: 2px;
  }

  .delivery-dot,
  .legend-dot {
    width: 5px;
    height: 5px;
  }

  .calendar-legend {
    gap: 10px;
    font-size: 0.75rem;
  }
}
</style>