import { ref, computed, onMounted, } from 'vue';
import { RouterLink, } from 'vue-router';
import AppLayout from '../../layouts/AppLayout.vue';
import { getOrders, deleteOrder, } from '../../services/orders.service';
const orders = ref([]);
const search = ref('');
const loading = ref(true);
const filtered = computed(() => {
    return orders.value.filter((order) => order.clientName
        .toLowerCase()
        .includes(search.value.toLowerCase()));
});
onMounted(async () => {
    try {
        orders.value = await getOrders();
    }
    finally {
        loading.value = false;
    }
});
async function removeOrder(id) {
    const confirmed = confirm('Tem certeza que deseja excluir esta encomenda?');
    if (!confirmed) {
        return;
    }
    try {
        await deleteOrder(id);
        orders.value = orders.value.filter((order) => order.id !== id);
    }
    catch (error) {
        alert('Não foi possível excluir a encomenda.');
    }
}
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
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
let __VLS_7;
/** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
RouterLink;
// @ts-ignore
const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new __VLS_7({
    ...{ class: "primary" },
    to: "/orders/new",
}));
const __VLS_9 = __VLS_8({
    ...{ class: "primary" },
    to: "/orders/new",
}, ...__VLS_functionalComponentArgsRest(__VLS_8));
/** @type {__VLS_StyleScopedClasses['primary']} */ ;
const { default: __VLS_12 } = __VLS_10.slots;
var __VLS_10;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "search" },
});
/** @type {__VLS_StyleScopedClasses['search']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.input)({
    placeholder: "Buscar pelo nome da cliente...",
});
(__VLS_ctx.search);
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
                    [search, loading, filtered, filtered, removeOrder,];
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
        let __VLS_13;
        /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
        RouterLink;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new __VLS_13({
            to: (`/orders/${order.id}`),
            ...{ class: "order-card-link" },
        }));
        const __VLS_15 = __VLS_14({
            to: (`/orders/${order.id}`),
            ...{ class: "order-card-link" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        /** @type {__VLS_StyleScopedClasses['order-card-link']} */ ;
        const { default: __VLS_18 } = __VLS_16.slots;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "card-top" },
        });
        /** @type {__VLS_StyleScopedClasses['card-top']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "avatar large" },
        });
        /** @type {__VLS_StyleScopedClasses['avatar']} */ ;
        /** @type {__VLS_StyleScopedClasses['large']} */ ;
        (order.clientName
            .charAt(0)
            .toUpperCase());
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "id" },
        });
        /** @type {__VLS_StyleScopedClasses['id']} */ ;
        (order.id);
        __VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({});
        (order.clientName);
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
        (order.description
            || 'Sem descrição');
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "card-bottom" },
        });
        /** @type {__VLS_StyleScopedClasses['card-bottom']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        (order.pieces?.length ?? 0);
        __VLS_asFunctionalElement1(__VLS_intrinsics.b, __VLS_intrinsics.b)({});
        // @ts-ignore
        [];
        var __VLS_16;
        // @ts-ignore
        [];
    }
}
// @ts-ignore
[];
var __VLS_3;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
