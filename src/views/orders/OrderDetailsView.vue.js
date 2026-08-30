import { ref, onMounted } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import AppLayout from "../../layouts/AppLayout.vue";
import { getOrder, updateOrder, deleteOrder, } from "../../services/orders.service";
import { createPiece, updatePiece, deletePiece, } from "../../services/pieces.service";
import { createPart, updatePart, deletePart, } from "../../services/parts.service";
const route = useRoute();
const router = useRouter();
const order = ref(null);
// ================================
// ENCOMENDA
// ================================
const showOrderModal = ref(false);
const editClientName = ref("");
const editDescription = ref("");
// ================================
// PEÇA
// ================================
const showPieceModal = ref(false);
const pieceName = ref("");
const editingPieceId = ref(null);
// ================================
// PARTE
// ================================
const showPartModal = ref(false);
const partName = ref("");
const partWeight = ref(null);
const selectedPieceId = ref(null);
const editingPartId = ref(null);
// ================================
// CARREGAR ENCOMENDA
// ================================
async function loadOrder() {
    order.value = await getOrder(Number(route.params.id));
}
// ================================
// ON MOUNTED
// ================================
onMounted(() => {
    loadOrder();
});
// ================================
// EDITAR ENCOMENDA
// ================================
function openEditOrder() {
    if (!order.value) {
        return;
    }
    editClientName.value = order.value.clientName;
    editDescription.value = order.value.description || "";
    showOrderModal.value = true;
}
async function updateOrderData() {
    if (!order.value) {
        return;
    }
    if (!editClientName.value.trim()) {
        return;
    }
    await updateOrder(order.value.id, {
        clientName: editClientName.value.trim(),
        description: editDescription.value.trim(),
    });
    showOrderModal.value = false;
    await loadOrder();
}
// ================================
// EXCLUIR ENCOMENDA
// ================================
async function removeOrder() {
    if (!confirm("Excluir esta encomenda? Todas as peças relacionadas também serão excluídas.")) {
        return;
    }
    if (!order.value) {
        return;
    }
    await deleteOrder(order.value.id);
    router.push("/orders");
}
// ================================
// ADICIONAR PEÇA
// ================================
function openCreatePiece() {
    editingPieceId.value = null;
    pieceName.value = "";
    showPieceModal.value = true;
}
// ================================
// EDITAR PEÇA
// ================================
function openEditPiece(id, name) {
    editingPieceId.value = id;
    pieceName.value = name;
    showPieceModal.value = true;
}
// ================================
// SALVAR PEÇA
// ================================
async function savePiece() {
    if (!pieceName.value.trim()) {
        return;
    }
    if (editingPieceId.value) {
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
// ================================
// EXCLUIR PEÇA
// ================================
async function removePiece(pieceId) {
    if (!confirm("Excluir esta peça? As partes relacionadas também serão excluídas.")) {
        return;
    }
    await deletePiece(pieceId);
    await loadOrder();
}
// ================================
// ADICIONAR PARTE
// ================================
function openCreatePart(pieceId) {
    selectedPieceId.value = pieceId;
    editingPartId.value = null;
    partName.value = "";
    partWeight.value = null;
    showPartModal.value = true;
}
// ================================
// EDITAR PARTE
// ================================
function openEditPart(id, name, weight, pieceId) {
    editingPartId.value = id;
    selectedPieceId.value = pieceId;
    partName.value = name;
    partWeight.value = weight;
    showPartModal.value = true;
}
// ================================
// SALVAR PARTE
// ================================
async function savePart() {
    if (!partName.value.trim() || partWeight.value === null) {
        return;
    }
    if (editingPartId.value) {
        await updatePart(editingPartId.value, {
            name: partName.value.trim(),
            weight: partWeight.value,
        });
    }
    else {
        if (selectedPieceId.value === null) {
            return;
        }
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
// ================================
// EXCLUIR PARTE
// ================================
async function removePart(partId) {
    if (!confirm("Excluir esta parte?")) {
        return;
    }
    await deletePart(partId);
    await loadOrder();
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
                                [order, order, order, order, order, openEditOrder, removeOrder, openCreatePiece, openEditPart,];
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
            ...{ class: "modal-backdrop" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal" },
        });
        /** @type {__VLS_StyleScopedClasses['modal']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
            value: (__VLS_ctx.editClientName),
            type: "text",
            placeholder: "Nome do cliente",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.textarea)({
            value: (__VLS_ctx.editDescription),
            rows: "4",
            placeholder: "Descrição da encomenda",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "modal-actions" },
        });
        /** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(__VLS_ctx.order))
                        throw 0;
                    if (!(__VLS_ctx.showOrderModal))
                        throw 0;
                    return (__VLS_ctx.showOrderModal = false);
                    // @ts-ignore
                    [showOrderModal, showOrderModal, editClientName, editDescription,];
                } },
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (__VLS_ctx.updateOrderData) },
            ...{ class: "primary" },
        });
        /** @type {__VLS_StyleScopedClasses['primary']} */ ;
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
                    [updateOrderData, showPieceModal, showPieceModal, editingPieceId, pieceName,];
                } },
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (__VLS_ctx.savePiece) },
            ...{ class: "primary" },
        });
        /** @type {__VLS_StyleScopedClasses['primary']} */ ;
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
                    [savePiece, showPartModal, showPartModal, editingPartId, partName, partWeight,];
                } },
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (__VLS_ctx.savePart) },
            ...{ class: "primary" },
        });
        /** @type {__VLS_StyleScopedClasses['primary']} */ ;
    }
}
else {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
}
// @ts-ignore
[savePart,];
var __VLS_3;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
