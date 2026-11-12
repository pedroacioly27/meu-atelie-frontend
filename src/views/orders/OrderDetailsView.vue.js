import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import AppLayout from "../../layouts/AppLayout.vue";
import { getOrder, updateOrder, deleteOrder, } from "../../services/orders.service";
import { createPiece, updatePiece, deletePiece, } from "../../services/pieces.service";
import { createPart, updatePart, deletePart, } from "../../services/parts.service";
const route = useRoute();
const router = useRouter();
const order = ref(null);
// FORMATAÇÃO FINANCEIRA
const currencyFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});
function formatCurrency(amount) {
    if (amount === null || amount === undefined) {
        return "Não informado";
    }
    return currencyFormatter.format(amount / 100);
}
// SALDO RESTANTE
const remainingAmount = computed(() => {
    if (!order.value ||
        order.value.totalAmount === null ||
        order.value.totalAmount === undefined) {
        return null;
    }
    const paidAmount = order.value.paidAmount ?? 0;
    return order.value.totalAmount - paidAmount;
});
// MODAL DE EDIÇÃO DOS DADOS DA ENCOMENDA
const showOrderModal = ref(false);
const editClientName = ref("");
const editDescription = ref("");
const editDeliveryDate = ref("");
const savingOrder = ref(false);
const orderError = ref("");
// MODAL DE EDIÇÃO FINANCEIRA
const showFinanceModal = ref(false);
const editTotalAmount = ref("");
const editPaidAmount = ref("");
const savingFinancial = ref(false);
const financeError = ref("");
// VALIDAÇÃO FINANCEIRA
const financialError = computed(() => {
    if (editTotalAmount.value === "") {
        if (editPaidAmount.value !== "") {
            return "Informe o valor total antes de registrar um pagamento.";
        }
        return "";
    }
    const total = Number(editTotalAmount.value);
    const paid = editPaidAmount.value === "" ? 0 : Number(editPaidAmount.value);
    if (!Number.isFinite(total) || total < 0) {
        return "Informe um valor total válido.";
    }
    if (!Number.isFinite(paid) || paid < 0) {
        return "Informe um valor pago válido.";
    }
    if (paid > total) {
        return "O valor pago não pode ser maior que o valor total.";
    }
    return "";
});
const previewRemainingAmount = computed(() => {
    if (editTotalAmount.value === "") {
        return null;
    }
    const total = Math.round(Number(editTotalAmount.value) * 100);
    const paid = editPaidAmount.value === ""
        ? 0
        : Math.round(Number(editPaidAmount.value) * 100);
    return total - paid;
});
// PEÇA
const showPieceModal = ref(false);
const pieceName = ref("");
const editingPieceId = ref(null);
const savingPiece = ref(false);
const pieceError = ref("");
// PARTE
const showPartModal = ref(false);
const partName = ref("");
const partWeight = ref(null);
const selectedPieceId = ref(null);
const editingPartId = ref(null);
const savingPart = ref(false);
const partError = ref("");
// CARREGAR ENCOMENDA
async function loadOrder() {
    order.value = await getOrder(Number(route.params.id));
}
onMounted(() => {
    loadOrder();
});
// EDITAR DADOS DA ENCOMENDA
function openEditOrder() {
    if (!order.value)
        return;
    editClientName.value = order.value.clientName;
    editDescription.value = order.value.description || "";
    editDeliveryDate.value = order.value.deliveryDate
        ? order.value.deliveryDate.slice(0, 10)
        : "";
    orderError.value = "";
    showOrderModal.value = true;
}
function closeOrderModal() {
    if (savingOrder.value)
        return;
    showOrderModal.value = false;
}
// EDITAR VALORES DA ENCOMENDA
function openEditFinance() {
    if (!order.value)
        return;
    editTotalAmount.value =
        order.value.totalAmount === null || order.value.totalAmount === undefined
            ? ""
            : (order.value.totalAmount / 100).toFixed(2);
    editPaidAmount.value =
        order.value.paidAmount === null || order.value.paidAmount === undefined
            ? ""
            : (order.value.paidAmount / 100).toFixed(2);
    financeError.value = "";
    showFinanceModal.value = true;
}
function closeFinanceModal() {
    if (savingFinancial.value)
        return;
    showFinanceModal.value = false;
}
function toCents(value) {
    if (value === "")
        return undefined;
    return Math.round(Number(value) * 100);
}
async function updateOrderData() {
    if (!order.value || !editClientName.value.trim() || savingOrder.value)
        return;
    savingOrder.value = true;
    orderError.value = "";
    try {
        await updateOrder(order.value.id, {
            clientName: editClientName.value.trim(),
            description: editDescription.value.trim(),
            deliveryDate: editDeliveryDate.value || null,
        });
        showOrderModal.value = false;
        await loadOrder();
    }
    catch (e) {
        orderError.value =
            e.response?.data?.message || "Não foi possível atualizar a encomenda.";
    }
    finally {
        savingOrder.value = false;
    }
}
async function updateOrderFinancialData() {
    if (!order.value || financialError.value || savingFinancial.value)
        return;
    savingFinancial.value = true;
    financeError.value = "";
    try {
        const totalInCents = toCents(editTotalAmount.value);
        const paidInCents = toCents(editPaidAmount.value);
        await updateOrder(order.value.id, {
            totalAmount: totalInCents,
            paidAmount: paidInCents,
        });
        showFinanceModal.value = false;
        await loadOrder();
    }
    catch (e) {
        financeError.value =
            e.response?.data?.message || "Não foi possível atualizar os valores.";
    }
    finally {
        savingFinancial.value = false;
    }
}
// EXCLUIR ENCOMENDA
async function removeOrder() {
    if (!confirm("Excluir esta encomenda? Todas as peças relacionadas também serão excluídas.")) {
        return;
    }
    if (!order.value)
        return;
    try {
        await deleteOrder(order.value.id);
        router.push("/orders");
    }
    catch (e) {
        alert(e.response?.data?.message || "Não foi possível excluir a encomenda.");
    }
}
// ADICIONAR PEÇA
function openCreatePiece() {
    editingPieceId.value = null;
    pieceName.value = "";
    pieceError.value = "";
    showPieceModal.value = true;
}
// EDITAR PEÇA
function openEditPiece(id, name) {
    editingPieceId.value = id;
    pieceName.value = name;
    pieceError.value = "";
    showPieceModal.value = true;
}
// SALVAR PEÇA
async function savePiece() {
    if (!pieceName.value.trim() || savingPiece.value)
        return;
    savingPiece.value = true;
    pieceError.value = "";
    try {
        if (editingPieceId.value !== null) {
            await updatePiece(editingPieceId.value, {
                name: pieceName.value.trim(),
            });
        }
        else {
            await createPiece({
                name: pieceName.value.trim(),
                orderId: Number(route.params.id),
            });
        }
        showPieceModal.value = false;
        pieceName.value = "";
        editingPieceId.value = null;
        await loadOrder();
    }
    catch (e) {
        pieceError.value =
            e.response?.data?.message || "Não foi possível salvar a peça.";
    }
    finally {
        savingPiece.value = false;
    }
}
// EXCLUIR PEÇA
async function removePiece(pieceId) {
    if (!confirm("Excluir esta peça? As partes relacionadas também serão excluídas.")) {
        return;
    }
    try {
        await deletePiece(pieceId);
        await loadOrder();
    }
    catch (e) {
        alert(e.response?.data?.message || "Não foi possível excluir a peça.");
    }
}
// ADICIONAR PARTE
function openCreatePart(pieceId) {
    selectedPieceId.value = pieceId;
    editingPartId.value = null;
    partName.value = "";
    partWeight.value = null;
    partError.value = "";
    showPartModal.value = true;
}
// EDITAR PARTE
function openEditPart(id, name, weight, pieceId) {
    editingPartId.value = id;
    selectedPieceId.value = pieceId;
    partName.value = name;
    partWeight.value = Number(weight);
    partError.value = "";
    showPartModal.value = true;
}
// SALVAR PARTE
async function savePart() {
    if (!partName.value.trim() || partWeight.value === null || savingPart.value) {
        return;
    }
    savingPart.value = true;
    partError.value = "";
    try {
        if (editingPartId.value !== null) {
            await updatePart(editingPartId.value, {
                name: partName.value.trim(),
                weight: partWeight.value,
            });
        }
        else {
            if (selectedPieceId.value === null)
                return;
            await createPart({
                name: partName.value.trim(),
                weight: partWeight.value,
                pieceId: selectedPieceId.value,
            });
        }
        showPartModal.value = false;
        partName.value = "";
        partWeight.value = null;
        selectedPieceId.value = null;
        editingPartId.value = null;
        await loadOrder();
    }
    catch (e) {
        partError.value =
            e.response?.data?.message || "Não foi possível salvar a parte.";
    }
    finally {
        savingPart.value = false;
    }
}
// EXCLUIR PARTE
async function removePart(partId) {
    if (!confirm("Excluir esta parte?"))
        return;
    try {
        await deletePart(partId);
        await loadOrder();
    }
    catch (e) {
        alert(e.response?.data?.message || "Não foi possível excluir a parte.");
    }
}
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['finance-card']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-card']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-card']} */ ;
/** @type {__VLS_StyleScopedClasses['form-divider']} */ ;
/** @type {__VLS_StyleScopedClasses['form-divider']} */ ;
/** @type {__VLS_StyleScopedClasses['remaining-preview']} */ ;
/** @type {__VLS_StyleScopedClasses['remaining-preview']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-cards']} */ ;
/** @type {__VLS_StyleScopedClasses['order-edit-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['order-edit-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['order-edit-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-edit-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['finance-edit-modal']} */ ;
const __VLS_0 = AppLayout || AppLayout;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({}));
const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
var __VLS_5;
const { default: __VLS_6 } = __VLS_3.slots;
if (__VLS_ctx.order) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "details" },
    });
    /** @type {__VLS_StyleScopedClasses['details']} */ ;
    let __VLS_7;
    /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
    RouterLink;
    // @ts-ignore
    const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new __VLS_7({
        to: "/orders",
        ...{ class: "back" },
    }));
    const __VLS_9 = __VLS_8({
        to: "/orders",
        ...{ class: "back" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_8));
    /** @type {__VLS_StyleScopedClasses['back']} */ ;
    const { default: __VLS_12 } = __VLS_10.slots;
    // @ts-ignore
    [order,];
    var __VLS_10;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "detail-head" },
    });
    /** @type {__VLS_StyleScopedClasses['detail-head']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "eyebrow" },
    });
    /** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
    (__VLS_ctx.order.id);
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
    (__VLS_ctx.order.clientName);
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (__VLS_ctx.order.description || "Sem descrição");
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "delivery-date" },
    });
    /** @type {__VLS_StyleScopedClasses['delivery-date']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.order.deliveryDate
        ? __VLS_ctx.order.deliveryDate.split("-").reverse().join("/")
        : "Não definida");
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "action-group" },
    });
    /** @type {__VLS_StyleScopedClasses['action-group']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.openEditOrder) },
        ...{ class: "secondary" },
    });
    /** @type {__VLS_StyleScopedClasses['secondary']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.removeOrder) },
        ...{ class: "danger-outline" },
    });
    /** @type {__VLS_StyleScopedClasses['danger-outline']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "finance-section" },
    });
    /** @type {__VLS_StyleScopedClasses['finance-section']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "section-head" },
    });
    /** @type {__VLS_StyleScopedClasses['section-head']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.openEditFinance) },
        ...{ class: "secondary" },
    });
    /** @type {__VLS_StyleScopedClasses['secondary']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "finance-cards" },
    });
    /** @type {__VLS_StyleScopedClasses['finance-cards']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.article, __VLS_intrinsics.article)({
        ...{ class: "finance-card" },
    });
    /** @type {__VLS_StyleScopedClasses['finance-card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.formatCurrency(__VLS_ctx.order.totalAmount));
    __VLS_asFunctionalElement1(__VLS_intrinsics.article, __VLS_intrinsics.article)({
        ...{ class: "finance-card" },
    });
    /** @type {__VLS_StyleScopedClasses['finance-card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.formatCurrency(__VLS_ctx.order.paidAmount));
    __VLS_asFunctionalElement1(__VLS_intrinsics.article, __VLS_intrinsics.article)({
        ...{ class: "finance-card" },
        ...{ class: (__VLS_ctx.remainingAmount !== null
                ? __VLS_ctx.remainingAmount > 0
                    ? 'finance-pending'
                    : 'finance-paid'
                : 'finance-unknown') },
    });
    /** @type {__VLS_StyleScopedClasses['finance-card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_ctx.formatCurrency(__VLS_ctx.remainingAmount));
    if (__VLS_ctx.remainingAmount !== null) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
        (__VLS_ctx.remainingAmount > 0 ? "Valor a receber" : "Encomenda quitada");
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "section-head" },
    });
    /** @type {__VLS_StyleScopedClasses['section-head']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.openCreatePiece) },
        ...{ class: "primary" },
    });
    /** @type {__VLS_StyleScopedClasses['primary']} */ ;
    if (!__VLS_ctx.order.pieces?.length) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "empty" },
        });
        /** @type {__VLS_StyleScopedClasses['empty']} */ ;
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "piece-list" },
        });
        /** @type {__VLS_StyleScopedClasses['piece-list']} */ ;
        for (const [piece] of __VLS_vFor((__VLS_ctx.order.pieces))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                key: (piece.id),
                ...{ class: "piece-card" },
            });
            /** @type {__VLS_StyleScopedClasses['piece-card']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "piece-info" },
            });
            /** @type {__VLS_StyleScopedClasses['piece-info']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "eyebrow" },
            });
            /** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
            (piece.id);
            __VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({});
            (piece.name);
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "parts" },
            });
            /** @type {__VLS_StyleScopedClasses['parts']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "eyebrow" },
            });
            /** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
            (piece.parts?.length ?? 0);
            if (piece.parts?.length) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                    ...{ class: "parts-list" },
                });
                /** @type {__VLS_StyleScopedClasses['parts-list']} */ ;
                for (const [part] of __VLS_vFor((piece.parts))) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                        key: (part.id),
                        ...{ class: "part-item" },
                    });
                    /** @type {__VLS_StyleScopedClasses['part-item']} */ ;
                    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                        ...{ class: "part-info" },
                    });
                    /** @type {__VLS_StyleScopedClasses['part-info']} */ ;
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
                    (part.name);
                    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
                    (part.weight);
                    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                        ...{ class: "part-actions" },
                    });
                    /** @type {__VLS_StyleScopedClasses['part-actions']} */ ;
                    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                        ...{ onClick: (...[$event]) => {
                                if (!(__VLS_ctx.order))
                                    throw 0;
                                if (!!(!__VLS_ctx.order.pieces?.length))
                                    throw 0;
                                if (!(piece.parts?.length))
                                    throw 0;
                                return (__VLS_ctx.openEditPart(part.id, part.name, part.weight, piece.id));
                                // @ts-ignore
                                [order, order, order, order, order, order, order, order, order, openEditOrder, removeOrder, openEditFinance, formatCurrency, formatCurrency, formatCurrency, remainingAmount, remainingAmount, remainingAmount, remainingAmount, remainingAmount, openCreatePiece, openEditPart,];
                            } },
                        ...{ class: "small-button" },
                    });
                    /** @type {__VLS_StyleScopedClasses['small-button']} */ ;
                    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                        ...{ onClick: (...[$event]) => {
                                if (!(__VLS_ctx.order))
                                    throw 0;
                                if (!!(!__VLS_ctx.order.pieces?.length))
                                    throw 0;
                                if (!(piece.parts?.length))
                                    throw 0;
                                return (__VLS_ctx.removePart(part.id));
                                // @ts-ignore
                                [removePart,];
                            } },
                        ...{ class: "small-danger" },
                    });
                    /** @type {__VLS_StyleScopedClasses['small-danger']} */ ;
                    // @ts-ignore
                    [];
                }
            }
            else {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        if (!(__VLS_ctx.order))
                            throw 0;
                        if (!!(!__VLS_ctx.order.pieces?.length))
                            throw 0;
                        return (__VLS_ctx.openCreatePart(piece.id));
                        // @ts-ignore
                        [openCreatePart,];
                    } },
                ...{ class: "secondary" },
            });
            /** @type {__VLS_StyleScopedClasses['secondary']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "piece-actions" },
            });
            /** @type {__VLS_StyleScopedClasses['piece-actions']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        if (!(__VLS_ctx.order))
                            throw 0;
                        if (!!(!__VLS_ctx.order.pieces?.length))
                            throw 0;
                        return (__VLS_ctx.openEditPiece(piece.id, piece.name));
                        // @ts-ignore
                        [openEditPiece,];
                    } },
                ...{ class: "secondary" },
            });
            /** @type {__VLS_StyleScopedClasses['secondary']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        if (!(__VLS_ctx.order))
                            throw 0;
                        if (!!(!__VLS_ctx.order.pieces?.length))
                            throw 0;
                        return (__VLS_ctx.removePiece(piece.id));
                        // @ts-ignore
                        [removePiece,];
                    } },
                ...{ class: "danger-outline" },
            });
            /** @type {__VLS_StyleScopedClasses['danger-outline']} */ ;
            // @ts-ignore
            [];
        }
    }
    if (__VLS_ctx.showOrderModal) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ onClick: (__VLS_ctx.closeOrderModal) },
            ...{ class: "modal-backdrop" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal order-edit-modal" },
            role: "dialog",
            'aria-modal': "true",
            'aria-labelledby': "edit-order-title",
        });
        /** @type {__VLS_StyleScopedClasses['modal']} */ ;
        /** @type {__VLS_StyleScopedClasses['order-edit-modal']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
            id: "edit-order-title",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.form, __VLS_intrinsics.form)({
            ...{ onSubmit: (__VLS_ctx.updateOrderData) },
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            value: (__VLS_ctx.editClientName),
            type: "text",
            maxlength: "150",
            placeholder: "Nome da cliente",
            required: true,
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.textarea, __VLS_intrinsics.textarea)({
            value: (__VLS_ctx.editDescription),
            rows: "4",
            placeholder: "Descrição da encomenda",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            type: "date",
        });
        (__VLS_ctx.editDeliveryDate);
        __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
        if (__VLS_ctx.orderError) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "alert" },
            });
            /** @type {__VLS_StyleScopedClasses['alert']} */ ;
            (__VLS_ctx.orderError);
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal-actions" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (__VLS_ctx.closeOrderModal) },
            type: "button",
            ...{ class: "secondary" },
            disabled: (__VLS_ctx.savingOrder),
        });
        /** @type {__VLS_StyleScopedClasses['secondary']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ class: "primary" },
            type: "submit",
            disabled: (__VLS_ctx.savingOrder || !__VLS_ctx.editClientName.trim()),
        });
        /** @type {__VLS_StyleScopedClasses['primary']} */ ;
        (__VLS_ctx.savingOrder ? "Salvando..." : "Salvar alterações");
    }
    if (__VLS_ctx.showFinanceModal) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ onClick: (__VLS_ctx.closeFinanceModal) },
            ...{ class: "modal-backdrop" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal finance-edit-modal" },
            role: "dialog",
            'aria-modal': "true",
            'aria-labelledby': "edit-finance-title",
        });
        /** @type {__VLS_StyleScopedClasses['modal']} */ ;
        /** @type {__VLS_StyleScopedClasses['finance-edit-modal']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
            id: "edit-finance-title",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "finance-modal-description" },
        });
        /** @type {__VLS_StyleScopedClasses['finance-modal-description']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.form, __VLS_intrinsics.form)({
            ...{ onSubmit: (__VLS_ctx.updateOrderFinancialData) },
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            type: "number",
            min: "0",
            step: "0.01",
            placeholder: "Ex.: 150.50",
        });
        (__VLS_ctx.editTotalAmount);
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            type: "number",
            min: "0",
            step: "0.01",
            disabled: (__VLS_ctx.editTotalAmount === ''),
            placeholder: "Ex.: 50.00",
        });
        (__VLS_ctx.editPaidAmount);
        __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
        if (__VLS_ctx.editTotalAmount !== '' && !__VLS_ctx.financialError) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "remaining-preview" },
            });
            /** @type {__VLS_StyleScopedClasses['remaining-preview']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
            (__VLS_ctx.formatCurrency(__VLS_ctx.previewRemainingAmount));
        }
        if (__VLS_ctx.financialError) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "alert" },
            });
            /** @type {__VLS_StyleScopedClasses['alert']} */ ;
            (__VLS_ctx.financialError);
        }
        if (__VLS_ctx.financeError) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "alert" },
            });
            /** @type {__VLS_StyleScopedClasses['alert']} */ ;
            (__VLS_ctx.financeError);
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal-actions" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (__VLS_ctx.closeFinanceModal) },
            type: "button",
            ...{ class: "secondary" },
            disabled: (__VLS_ctx.savingFinancial),
        });
        /** @type {__VLS_StyleScopedClasses['secondary']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ class: "primary" },
            type: "submit",
            disabled: (__VLS_ctx.savingFinancial || Boolean(__VLS_ctx.financialError)),
        });
        /** @type {__VLS_StyleScopedClasses['primary']} */ ;
        (__VLS_ctx.savingFinancial ? "Salvando..." : "Salvar valores");
    }
    if (__VLS_ctx.showPieceModal) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal-backdrop" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal" },
        });
        /** @type {__VLS_StyleScopedClasses['modal']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
        (__VLS_ctx.editingPieceId ? "Editar peça" : "Adicionar peça");
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            value: (__VLS_ctx.pieceName),
            type: "text",
            placeholder: "Ex.: Leão Safari",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal-actions" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(__VLS_ctx.order))
                        throw 0;
                    if (!(__VLS_ctx.showPieceModal))
                        throw 0;
                    return (__VLS_ctx.showPieceModal = false);
                    // @ts-ignore
                    [formatCurrency, showOrderModal, closeOrderModal, closeOrderModal, updateOrderData, editClientName, editClientName, editDescription, editDeliveryDate, orderError, orderError, savingOrder, savingOrder, savingOrder, showFinanceModal, closeFinanceModal, closeFinanceModal, updateOrderFinancialData, editTotalAmount, editTotalAmount, editTotalAmount, editPaidAmount, financialError, financialError, financialError, financialError, previewRemainingAmount, financeError, financeError, savingFinancial, savingFinancial, savingFinancial, showPieceModal, showPieceModal, editingPieceId, pieceName,];
                } },
            ...{ class: "secondary" },
        });
        /** @type {__VLS_StyleScopedClasses['secondary']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (__VLS_ctx.savePiece) },
            ...{ class: "primary" },
            disabled: (__VLS_ctx.savingPiece || !__VLS_ctx.pieceName.trim()),
        });
        /** @type {__VLS_StyleScopedClasses['primary']} */ ;
        (__VLS_ctx.savingPiece ? "Salvando..." : "Salvar");
        if (__VLS_ctx.pieceError) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "alert" },
            });
            /** @type {__VLS_StyleScopedClasses['alert']} */ ;
            (__VLS_ctx.pieceError);
        }
    }
    if (__VLS_ctx.showPartModal) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal-backdrop" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal" },
        });
        /** @type {__VLS_StyleScopedClasses['modal']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
        (__VLS_ctx.editingPartId ? "Editar parte" : "Adicionar parte");
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            value: (__VLS_ctx.partName),
            type: "text",
            placeholder: "Ex.: Cabeça",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            type: "number",
            min: "0",
            step: "0.01",
            placeholder: "Ex.: 19",
        });
        (__VLS_ctx.partWeight);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal-actions" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(__VLS_ctx.order))
                        throw 0;
                    if (!(__VLS_ctx.showPartModal))
                        throw 0;
                    return (__VLS_ctx.showPartModal = false);
                    // @ts-ignore
                    [pieceName, savePiece, savingPiece, savingPiece, pieceError, pieceError, showPartModal, showPartModal, editingPartId, partName, partWeight,];
                } },
            ...{ class: "secondary" },
        });
        /** @type {__VLS_StyleScopedClasses['secondary']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (__VLS_ctx.savePart) },
            ...{ class: "primary" },
            disabled: (__VLS_ctx.savingPart || !__VLS_ctx.partName.trim() || __VLS_ctx.partWeight === null),
        });
        /** @type {__VLS_StyleScopedClasses['primary']} */ ;
        (__VLS_ctx.savingPart ? "Salvando..." : "Salvar");
        if (__VLS_ctx.partError) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "alert" },
            });
            /** @type {__VLS_StyleScopedClasses['alert']} */ ;
            (__VLS_ctx.partError);
        }
    }
}
else {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
}
// @ts-ignore
[partName, partWeight, savePart, savingPart, savingPart, partError, partError,];
var __VLS_3;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
