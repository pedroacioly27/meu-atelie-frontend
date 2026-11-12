import { ref, computed, onMounted } from "vue";
import { RouterLink } from "vue-router";
import { startOfWeek, endOfWeek, parseISO, isWithinInterval, format, } from "date-fns";
import { ptBR } from "date-fns/locale";
import AppLayout from "../../layouts/AppLayout.vue";
import DeliveryCalendar from "../../components/DeliveryCalendar.vue";
import OrderCreateModal from "../../components/OrderCreateModal.vue";
import { useAuthStore } from "../../stores/auth";
import { getOrders, updateOrder } from "../../services/orders.service";
const auth = useAuthStore();
const orders = ref([]);
const weeklyOrders = ref([]);
const selectedDate = ref(new Date().toLocaleDateString("en-CA"));
const dayOrders = ref([]);
const loading = ref(true);
const loadingDayOrders = ref(false);
const loadingWeeklyOrders = ref(true);
const dayError = ref("");
const showCreateModal = ref(false);
const updatingOrderId = ref(null);
const totalPieces = computed(() => {
    return orders.value.reduce((sum, order) => sum + (order.pieces?.length || 0), 0);
});
const latestOrder = computed(() => {
    return [...orders.value].sort((a, b) => b.id - a.id)[0];
});
const deliveryDates = computed(() => {
    return [
        ...new Set(orders.value
            .map((order) => order.deliveryDate)
            .filter((date) => Boolean(date))),
    ];
});
const weekLabel = computed(() => {
    const selectedDay = parseISO(selectedDate.value);
    const start = startOfWeek(selectedDay, { weekStartsOn: 0 });
    const end = endOfWeek(selectedDay, { weekStartsOn: 0 });
    if (start.getMonth() === end.getMonth() &&
        start.getFullYear() === end.getFullYear()) {
        return `${format(start, "dd")} a ${format(end, "dd/MM")}`;
    }
    return `${format(start, "dd/MM")} a ${format(end, "dd/MM")}`;
});
function getWeekInterval(referenceDate = selectedDate.value) {
    const selectedDay = parseISO(referenceDate);
    return {
        start: startOfWeek(selectedDay, { weekStartsOn: 0 }),
        end: endOfWeek(selectedDay, { weekStartsOn: 0 }),
    };
}
async function loadWeeklyOrders(referenceDate = selectedDate.value) {
    loadingWeeklyOrders.value = true;
    try {
        const allOrders = await getOrders({
            onlyWithDeliveryDate: true,
        });
        const { start, end } = getWeekInterval(referenceDate);
        weeklyOrders.value = allOrders
            .filter((order) => {
            if (!order.deliveryDate)
                return false;
            const deliveryDate = parseISO(order.deliveryDate);
            return isWithinInterval(deliveryDate, { start, end });
        })
            .sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate));
    }
    catch (error) {
        console.error("Erro ao carregar encomendas da semana:", error);
        weeklyOrders.value = [];
    }
    finally {
        loadingWeeklyOrders.value = false;
    }
}
function formatDeliveryDate(date) {
    if (!date)
        return "";
    return format(parseISO(date), "dd/MM", { locale: ptBR });
}
function getStatusLabel(order) {
    const labels = {
        PENDING: "Pendente",
        IN_PRODUCTION: "Em produção",
        COMPLETED: "Concluída",
    };
    return labels[order.status];
}
function getStatusClass(order) {
    return `status-${order.status.toLowerCase()}`;
}
function getStatusButtonLabel(order) {
    return order.status === "COMPLETED"
        ? "Voltar para pendente"
        : "Marcar como concluída";
}
async function toggleOrderStatus(order) {
    if (updatingOrderId.value !== null)
        return;
    const newStatus = order.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    updatingOrderId.value = order.id;
    try {
        const updatedOrder = await updateOrder(order.id, {
            status: newStatus,
        });
        // Atualiza a lista semanal
        weeklyOrders.value = weeklyOrders.value.map((item) => item.id === updatedOrder.id ? updatedOrder : item);
        if (newStatus === "COMPLETED") {
            // Remove das listas de acompanhamento
            orders.value = orders.value.filter((item) => item.id !== updatedOrder.id);
            dayOrders.value = dayOrders.value.filter((item) => item.id !== updatedOrder.id);
        }
        else {
            // Reinsere na lista que alimenta o calendário
            orders.value = [
                updatedOrder,
                ...orders.value.filter((item) => item.id !== updatedOrder.id),
            ];
            // Reinsere nas entregas do dia, se corresponder à data selecionada
            if (updatedOrder.deliveryDate === selectedDate.value) {
                dayOrders.value = [
                    updatedOrder,
                    ...dayOrders.value.filter((item) => item.id !== updatedOrder.id),
                ];
            }
        }
    }
    catch (error) {
        console.error("Erro ao atualizar status da encomenda:", error);
        alert("Não foi possível atualizar o status da encomenda.");
    }
    finally {
        updatingOrderId.value = null;
    }
}
async function loadDayOrders(date) {
    selectedDate.value = date;
    loadingDayOrders.value = true;
    dayError.value = "";
    await loadWeeklyOrders(date);
    try {
        dayOrders.value = await getOrders({
            deliveryDate: date,
            hideCompleted: true,
        });
    }
    catch (error) {
        console.error("Erro ao carregar encomendas do dia:", error);
        dayOrders.value = [];
        dayError.value = "Não foi possível carregar as encomendas deste dia.";
    }
    finally {
        loadingDayOrders.value = false;
    }
}
function handleOrderCreated(order) {
    if (order.deliveryDate) {
        weeklyOrders.value = [
            ...weeklyOrders.value.filter((item) => item.id !== order.id),
            order,
        ]
            .filter((item) => {
            if (!item.deliveryDate)
                return false;
            const { start, end } = getWeekInterval();
            return isWithinInterval(parseISO(item.deliveryDate), { start, end });
        })
            .sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate));
    }
    if (order.status !== "COMPLETED" && order.deliveryDate) {
        orders.value = [
            order,
            ...orders.value.filter((item) => item.id !== order.id),
        ];
    }
    if (order.deliveryDate === selectedDate.value &&
        order.status !== "COMPLETED") {
        dayOrders.value = [
            order,
            ...dayOrders.value.filter((item) => item.id !== order.id),
        ];
    }
}
onMounted(async () => {
    try {
        const data = await getOrders({
            hideCompleted: true,
            onlyWithDeliveryDate: true,
        });
        orders.value = data.sort((a, b) => b.id - a.id);
        await loadDayOrders(selectedDate.value);
    }
    catch (error) {
        console.error("Erro ao carregar encomendas:", error);
    }
    finally {
        loading.value = false;
    }
});
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['order-info']} */ ;
/** @type {__VLS_StyleScopedClasses['order-info']} */ ;
/** @type {__VLS_StyleScopedClasses['order-info']} */ ;
/** @type {__VLS_StyleScopedClasses['order-row']} */ ;
/** @type {__VLS_StyleScopedClasses['order-row']} */ ;
/** @type {__VLS_StyleScopedClasses['order-row']} */ ;
/** @type {__VLS_StyleScopedClasses['status-pending']} */ ;
/** @type {__VLS_StyleScopedClasses['status-label']} */ ;
/** @type {__VLS_StyleScopedClasses['status-in_production']} */ ;
/** @type {__VLS_StyleScopedClasses['status-label']} */ ;
/** @type {__VLS_StyleScopedClasses['status-completed']} */ ;
/** @type {__VLS_StyleScopedClasses['status-label']} */ ;
/** @type {__VLS_StyleScopedClasses['status-button']} */ ;
/** @type {__VLS_StyleScopedClasses['status-button']} */ ;
/** @type {__VLS_StyleScopedClasses['order-row']} */ ;
/** @type {__VLS_StyleScopedClasses['order-link']} */ ;
/** @type {__VLS_StyleScopedClasses['status-button']} */ ;
/** @type {__VLS_StyleScopedClasses['status-label']} */ ;
const __VLS_0 = AppLayout || AppLayout;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({}));
const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
var __VLS_5;
const { default: __VLS_6 } = __VLS_3.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "welcome" },
});
/** @type {__VLS_StyleScopedClasses['welcome']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "eyebrow" },
});
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
(__VLS_ctx.auth.user?.name?.split(" ")[0] || "artesã(o)");
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (...[$event]) => {
            return (__VLS_ctx.showCreateModal = true);
            // @ts-ignore
            [auth, showCreateModal,];
        } },
    ...{ class: "primary" },
    type: "button",
});
/** @type {__VLS_StyleScopedClasses['primary']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "stats" },
});
/** @type {__VLS_StyleScopedClasses['stats']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "stat" },
});
/** @type {__VLS_StyleScopedClasses['stat']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
(__VLS_ctx.orders.length);
__VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "stat" },
});
/** @type {__VLS_StyleScopedClasses['stat']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
(__VLS_ctx.totalPieces);
__VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "stat" },
});
/** @type {__VLS_StyleScopedClasses['stat']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
(__VLS_ctx.latestOrder?.clientName || "—");
__VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
(__VLS_ctx.latestOrder?.description || "Nenhuma ainda");
__VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
    ...{ class: "delivery-section" },
});
/** @type {__VLS_StyleScopedClasses['delivery-section']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "section-head" },
});
/** @type {__VLS_StyleScopedClasses['section-head']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
const __VLS_7 = DeliveryCalendar;
// @ts-ignore
const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new __VLS_7({
    ...{ 'onSelectDate': {} },
    deliveryDates: (__VLS_ctx.deliveryDates),
}));
const __VLS_9 = __VLS_8({
    ...{ 'onSelectDate': {} },
    deliveryDates: (__VLS_ctx.deliveryDates),
}, ...__VLS_functionalComponentArgsRest(__VLS_8));
let __VLS_12;
const __VLS_13 = {
    /** @type {typeof __VLS_12.selectDate} */
    onSelectDate: (__VLS_ctx.loadDayOrders),
};
var __VLS_10;
var __VLS_11;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "day-orders" },
});
/** @type {__VLS_StyleScopedClasses['day-orders']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({});
(__VLS_ctx.selectedDate.split("-").reverse().join("/"));
if (__VLS_ctx.loadingDayOrders) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
}
else if (__VLS_ctx.dayError) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
    (__VLS_ctx.dayError);
}
else if (!__VLS_ctx.dayOrders.length) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
}
else {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "order-list" },
    });
    /** @type {__VLS_StyleScopedClasses['order-list']} */ ;
    for (const [order] of __VLS_vFor((__VLS_ctx.dayOrders))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (order.id),
            ...{ class: "order-row" },
            ...{ class: (__VLS_ctx.getStatusClass(order)) },
        });
        /** @type {__VLS_StyleScopedClasses['order-row']} */ ;
        let __VLS_14;
        /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
        RouterLink;
        // @ts-ignore
        const __VLS_15 = __VLS_asFunctionalComponent1(__VLS_14, new __VLS_14({
            to: (`/orders/${order.id}`),
            ...{ class: "order-link" },
        }));
        const __VLS_16 = __VLS_15({
            to: (`/orders/${order.id}`),
            ...{ class: "order-link" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_15));
        /** @type {__VLS_StyleScopedClasses['order-link']} */ ;
        const { default: __VLS_19 } = __VLS_17.slots;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "avatar" },
        });
        /** @type {__VLS_StyleScopedClasses['avatar']} */ ;
        (order.clientName.charAt(0).toUpperCase());
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "order-info" },
        });
        /** @type {__VLS_StyleScopedClasses['order-info']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
        (order.clientName);
        __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
        (order.description || "Sem descrição");
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "count" },
        });
        /** @type {__VLS_StyleScopedClasses['count']} */ ;
        (order.pieces?.length ?? 0);
        // @ts-ignore
        [orders, totalPieces, latestOrder, latestOrder, deliveryDates, loadDayOrders, selectedDate, loadingDayOrders, dayError, dayError, dayOrders, dayOrders, getStatusClass,];
        var __VLS_17;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    if (!!(__VLS_ctx.loadingDayOrders))
                        throw 0;
                    if (!!(__VLS_ctx.dayError))
                        throw 0;
                    if (!!(!__VLS_ctx.dayOrders.length))
                        throw 0;
                    return (__VLS_ctx.toggleOrderStatus(order));
                    // @ts-ignore
                    [toggleOrderStatus,];
                } },
            ...{ class: "status-button" },
            type: "button",
            disabled: (__VLS_ctx.updatingOrderId === order.id),
        });
        /** @type {__VLS_StyleScopedClasses['status-button']} */ ;
        (__VLS_ctx.updatingOrderId === order.id
            ? "Salvando..."
            : __VLS_ctx.getStatusButtonLabel(order));
        // @ts-ignore
        [updatingOrderId, updatingOrderId, getStatusButtonLabel,];
    }
}
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "section-head" },
});
/** @type {__VLS_StyleScopedClasses['section-head']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
(__VLS_ctx.weekLabel);
let __VLS_20;
/** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
RouterLink;
// @ts-ignore
const __VLS_21 = __VLS_asFunctionalComponent1(__VLS_20, new __VLS_20({
    to: "/orders",
}));
const __VLS_22 = __VLS_21({
    to: "/orders",
}, ...__VLS_functionalComponentArgsRest(__VLS_21));
const { default: __VLS_25 } = __VLS_23.slots;
// @ts-ignore
[weekLabel,];
var __VLS_23;
if (__VLS_ctx.loadingWeeklyOrders) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
}
else if (!__VLS_ctx.weeklyOrders.length) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
}
else {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "order-list" },
    });
    /** @type {__VLS_StyleScopedClasses['order-list']} */ ;
    for (const [order] of __VLS_vFor((__VLS_ctx.weeklyOrders))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (order.id),
            ...{ class: "order-row" },
            ...{ class: (__VLS_ctx.getStatusClass(order)) },
        });
        /** @type {__VLS_StyleScopedClasses['order-row']} */ ;
        let __VLS_26;
        /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
        RouterLink;
        // @ts-ignore
        const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new __VLS_26({
            to: (`/orders/${order.id}`),
            ...{ class: "order-link" },
        }));
        const __VLS_28 = __VLS_27({
            to: (`/orders/${order.id}`),
            ...{ class: "order-link" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_27));
        /** @type {__VLS_StyleScopedClasses['order-link']} */ ;
        const { default: __VLS_31 } = __VLS_29.slots;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "avatar" },
        });
        /** @type {__VLS_StyleScopedClasses['avatar']} */ ;
        (order.clientName.charAt(0).toUpperCase());
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "order-info" },
        });
        /** @type {__VLS_StyleScopedClasses['order-info']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
        (order.clientName);
        __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
        (order.description || "Sem descrição");
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "status-label" },
        });
        /** @type {__VLS_StyleScopedClasses['status-label']} */ ;
        (__VLS_ctx.getStatusLabel(order));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "count" },
        });
        /** @type {__VLS_StyleScopedClasses['count']} */ ;
        (__VLS_ctx.formatDeliveryDate(order.deliveryDate));
        // @ts-ignore
        [getStatusClass, loadingWeeklyOrders, weeklyOrders, weeklyOrders, getStatusLabel, formatDeliveryDate,];
        var __VLS_29;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    if (!!(__VLS_ctx.loadingWeeklyOrders))
                        throw 0;
                    if (!!(!__VLS_ctx.weeklyOrders.length))
                        throw 0;
                    return (__VLS_ctx.toggleOrderStatus(order));
                    // @ts-ignore
                    [toggleOrderStatus,];
                } },
            ...{ class: "status-button" },
            type: "button",
            disabled: (__VLS_ctx.updatingOrderId === order.id),
        });
        /** @type {__VLS_StyleScopedClasses['status-button']} */ ;
        (__VLS_ctx.updatingOrderId === order.id
            ? "Salvando..."
            : __VLS_ctx.getStatusButtonLabel(order));
        // @ts-ignore
        [updatingOrderId, updatingOrderId, getStatusButtonLabel,];
    }
}
const __VLS_32 = OrderCreateModal;
// @ts-ignore
const __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new __VLS_32({
    ...{ 'onCreated': {} },
    modelValue: (__VLS_ctx.showCreateModal),
}));
const __VLS_34 = __VLS_33({
    ...{ 'onCreated': {} },
    modelValue: (__VLS_ctx.showCreateModal),
}, ...__VLS_functionalComponentArgsRest(__VLS_33));
let __VLS_37;
const __VLS_38 = {
    /** @type {typeof __VLS_37.created} */
    onCreated: (__VLS_ctx.handleOrderCreated),
};
var __VLS_35;
var __VLS_36;
// @ts-ignore
[showCreateModal, handleOrderCreated,];
var __VLS_3;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
