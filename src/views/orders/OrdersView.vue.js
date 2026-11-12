import { ref, computed, onMounted } from "vue";
import { RouterLink } from "vue-router";
import AppLayout from "../../layouts/AppLayout.vue";
import OrderCreateModal from "../../components/OrderCreateModal.vue";
import { getOrders, deleteOrder } from "../../services/orders.service";
const orders = ref([]);
const search = ref("");
const loading = ref(true);
const showCreateModal = ref(false);
const selectedFilter = ref("all");
const financialFilters = [
    { label: "Todas", value: "all" },
    { label: "Com saldo a receber", value: "pending" },
    { label: "Quitadas", value: "paid" },
    { label: "Valores não informados", value: "unknown" },
];
const filtered = computed(() => {
    return [...orders.value]
        .filter((order) => order.clientName.toLowerCase().includes(search.value.toLowerCase()))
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
    }
    catch (error) {
        console.error("Erro ao carregar encomendas:", error);
        alert("Não foi possível carregar as encomendas.");
    }
    finally {
        loading.value = false;
    }
});
function formatDate(date) {
    return date.slice(0, 10).split("-").reverse().join("/");
}
function formatCurrency(amount) {
    if (amount === null) {
        return "Não informado";
    }
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(amount / 100);
}
function hasFinancialData(order) {
    return order.totalAmount !== null;
}
function getRemainingAmount(order) {
    if (order.totalAmount === null) {
        return 0;
    }
    return order.totalAmount - (order.paidAmount ?? 0);
}
function getFinancialStatus(order) {
    const remainingAmount = getRemainingAmount(order);
    if (remainingAmount === 0) {
        return "finance-paid";
    }
    return "finance-pending";
}
function getFinancialLabel(order) {
    if (getRemainingAmount(order) === 0) {
        return "Encomenda quitada";
    }
    return "Saldo restante";
}
function handleOrderCreated(order) {
    orders.value = [
        order,
        ...orders.value.filter((item) => item.id !== order.id),
    ];
}
async function removeOrder(id) {
    const confirmed = confirm("Tem certeza que deseja excluir esta encomenda?");
    if (!confirmed)
        return;
    try {
        await deleteOrder(id);
        orders.value = orders.value.filter((order) => order.id !== id);
    }
    catch (error) {
        console.error("Erro ao excluir encomenda:", error);
        alert("Não foi possível excluir a encomenda.");
    }
}
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['delivery-info']} */ ;
/** @type {__VLS_StyleScopedClasses['filter-button']} */ ;
/** @type {__VLS_StyleScopedClasses['filter-button']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-row']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-row']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-balance']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-pending']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-paid']} */ ;
/** @type {__VLS_StyleScopedClasses['financial-filters']} */ ;
/** @type {__VLS_StyleScopedClasses['filter-button']} */ ;
const __VLS_0 = AppLayout || AppLayout;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({}));
const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
var __VLS_5;
const { default: __VLS_6 } = __VLS_3.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "page-actions" },
});
/** @type {__VLS_StyleScopedClasses['page-actions']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "eyebrow" },
});
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (...[$event]) => {
            return (__VLS_ctx.showCreateModal = true);
            // @ts-ignore
            [showCreateModal,];
        } },
    ...{ class: "primary" },
    type: "button",
});
/** @type {__VLS_StyleScopedClasses['primary']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "search" },
});
/** @type {__VLS_StyleScopedClasses['search']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.input)({
    placeholder: "Buscar pelo nome da cliente...",
});
(__VLS_ctx.search);
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "financial-filters" },
});
/** @type {__VLS_StyleScopedClasses['financial-filters']} */ ;
for (const [filter] of __VLS_vFor((__VLS_ctx.financialFilters))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                return (__VLS_ctx.selectedFilter = filter.value);
                // @ts-ignore
                [search, financialFilters, selectedFilter,];
            } },
        key: (filter.value),
        type: "button",
        ...{ class: "filter-button" },
        ...{ class: ({ active: __VLS_ctx.selectedFilter === filter.value }) },
    });
    /** @type {__VLS_StyleScopedClasses['filter-button']} */ ;
    /** @type {__VLS_StyleScopedClasses['active']} */ ;
    (filter.label);
    // @ts-ignore
    [selectedFilter,];
}
if (__VLS_ctx.loading) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
}
else if (!__VLS_ctx.filtered.length) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
}
else {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "cards" },
    });
    /** @type {__VLS_StyleScopedClasses['cards']} */ ;
    for (const [order] of __VLS_vFor((__VLS_ctx.filtered))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (order.id),
            ...{ class: "order-card" },
        });
        /** @type {__VLS_StyleScopedClasses['order-card']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    if (!!(__VLS_ctx.loading))
                        throw 0;
                    if (!!(!__VLS_ctx.filtered.length))
                        throw 0;
                    return (__VLS_ctx.removeOrder(order.id));
                    // @ts-ignore
                    [loading, filtered, filtered, removeOrder,];
                } },
            ...{ class: "delete-order" },
            type: "button",
            title: "Excluir encomenda",
        });
        /** @type {__VLS_StyleScopedClasses['delete-order']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "trash-icon" },
        });
        /** @type {__VLS_StyleScopedClasses['trash-icon']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "trash-handle" },
        });
        /** @type {__VLS_StyleScopedClasses['trash-handle']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "trash-lid" },
        });
        /** @type {__VLS_StyleScopedClasses['trash-lid']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "trash-body" },
        });
        /** @type {__VLS_StyleScopedClasses['trash-body']} */ ;
        let __VLS_7;
        /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
        RouterLink;
        // @ts-ignore
        const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new __VLS_7({
            to: (`/orders/${order.id}`),
            ...{ class: "order-card-link" },
        }));
        const __VLS_9 = __VLS_8({
            to: (`/orders/${order.id}`),
            ...{ class: "order-card-link" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_8));
        /** @type {__VLS_StyleScopedClasses['order-card-link']} */ ;
        const { default: __VLS_12 } = __VLS_10.slots;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "card-top" },
        });
        /** @type {__VLS_StyleScopedClasses['card-top']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "avatar large" },
        });
        /** @type {__VLS_StyleScopedClasses['avatar']} */ ;
        /** @type {__VLS_StyleScopedClasses['large']} */ ;
        (order.clientName.charAt(0).toUpperCase());
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "id" },
        });
        /** @type {__VLS_StyleScopedClasses['id']} */ ;
        (order.id);
        __VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({});
        (order.clientName);
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
        (order.description || "Sem descrição");
        if (order.deliveryDate) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "delivery-info" },
            });
            /** @type {__VLS_StyleScopedClasses['delivery-info']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
            (__VLS_ctx.formatDate(order.deliveryDate));
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "finance-section" },
        });
        /** @type {__VLS_StyleScopedClasses['finance-section']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "finance-row" },
        });
        /** @type {__VLS_StyleScopedClasses['finance-row']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        if (__VLS_ctx.hasFinancialData(order)) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
            (__VLS_ctx.formatCurrency(order.totalAmount));
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "finance-not-informed" },
            });
            /** @type {__VLS_StyleScopedClasses['finance-not-informed']} */ ;
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "finance-row" },
        });
        /** @type {__VLS_StyleScopedClasses['finance-row']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        if (__VLS_ctx.hasFinancialData(order)) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
            (__VLS_ctx.formatCurrency(order.paidAmount));
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "finance-not-informed" },
            });
            /** @type {__VLS_StyleScopedClasses['finance-not-informed']} */ ;
        }
        if (__VLS_ctx.hasFinancialData(order)) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "finance-balance" },
                ...{ class: (__VLS_ctx.getFinancialStatus(order)) },
            });
            /** @type {__VLS_StyleScopedClasses['finance-balance']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_ctx.getFinancialLabel(order));
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
            (__VLS_ctx.formatCurrency(__VLS_ctx.getRemainingAmount(order)));
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "finance-balance finance-unknown" },
            });
            /** @type {__VLS_StyleScopedClasses['finance-balance']} */ ;
            /** @type {__VLS_StyleScopedClasses['finance-unknown']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "card-bottom" },
        });
        /** @type {__VLS_StyleScopedClasses['card-bottom']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        (order.pieces?.length ?? 0);
        __VLS_asFunctionalElement1(__VLS_intrinsics.b, __VLS_intrinsics.b)({});
        // @ts-ignore
        [formatDate, hasFinancialData, hasFinancialData, hasFinancialData, formatCurrency, formatCurrency, formatCurrency, getFinancialStatus, getFinancialLabel, getRemainingAmount,];
        var __VLS_10;
        // @ts-ignore
        [];
    }
}
const __VLS_13 = OrderCreateModal;
// @ts-ignore
const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new __VLS_13({
    ...{ 'onCreated': {} },
    modelValue: (__VLS_ctx.showCreateModal),
}));
const __VLS_15 = __VLS_14({
    ...{ 'onCreated': {} },
    modelValue: (__VLS_ctx.showCreateModal),
}, ...__VLS_functionalComponentArgsRest(__VLS_14));
let __VLS_18;
const __VLS_19 = {
    /** @type {typeof __VLS_18.created} */
    onCreated: (__VLS_ctx.handleOrderCreated),
};
var __VLS_16;
var __VLS_17;
// @ts-ignore
[showCreateModal, handleOrderCreated,];
var __VLS_3;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
