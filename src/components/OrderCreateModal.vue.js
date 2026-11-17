import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { createOrder } from "../services/orders.service";
const props = defineProps();
const emit = defineEmits();
const router = useRouter();
const clientName = ref("");
const description = ref("");
const deliveryDate = ref("");
const totalAmount = ref("");
const paidAmount = ref("");
const saving = ref(false);
const createError = ref("");
const financialError = computed(() => {
    if (totalAmount.value === "") {
        if (paidAmount.value !== "") {
            return "Informe o valor total antes de registrar um pagamento.";
        }
        return "";
    }
    const total = Number(totalAmount.value);
    const paid = paidAmount.value === "" ? 0 : Number(paidAmount.value);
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
watch(() => props.modelValue, (isOpen) => {
    if (isOpen) {
        clientName.value = "";
        description.value = "";
        deliveryDate.value = "";
        totalAmount.value = "";
        paidAmount.value = "";
        createError.value = "";
    }
});
function closeModal() {
    if (saving.value)
        return;
    emit("update:modelValue", false);
}
function toCents(value) {
    if (value === "")
        return undefined;
    return Math.round(Number(value) * 100);
}
async function createNewOrder() {
    if (!clientName.value.trim() || saving.value)
        return;
    if (financialError.value)
        return;
    saving.value = true;
    createError.value = "";
    try {
        const totalInCents = toCents(totalAmount.value);
        const paidInCents = toCents(paidAmount.value);
        const order = await createOrder({
            clientName: clientName.value.trim(),
            description: description.value.trim(),
            deliveryDate: deliveryDate.value || null,
            totalAmount: totalInCents,
            paidAmount: paidInCents,
        });
        emit("created", order);
        emit("update:modelValue", false);
        await router.push(`/orders/${order.id}`);
    }
    catch (error) {
        console.error("Erro ao cadastrar encomenda:", error);
        createError.value =
            error.response?.data?.message ||
                "Não foi possível cadastrar a encomenda. Tente novamente.";
    }
    finally {
        saving.value = false;
    }
}
const __VLS_ctx = {
    ...{},
    ...{},
    ...{},
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-close']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-close']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['modal']} */ ;
/** @type {__VLS_StyleScopedClasses['financial-fields']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
if (__VLS_ctx.modelValue) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onClick: (__VLS_ctx.closeModal) },
        ...{ class: "modal-backdrop" },
    });
    /** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "modal" },
        role: "dialog",
        'aria-modal': "true",
        'aria-labelledby': "create-order-title",
    });
    /** @type {__VLS_StyleScopedClasses['modal']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.closeModal) },
        ...{ class: "modal-close" },
        type: "button",
        'aria-label': "Fechar",
        disabled: (__VLS_ctx.saving),
    });
    /** @type {__VLS_StyleScopedClasses['modal-close']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "eyebrow" },
    });
    /** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        id: "create-order-title",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.form, __VLS_intrinsics.form)({
        ...{ onSubmit: (__VLS_ctx.createNewOrder) },
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
        value: (__VLS_ctx.clientName),
        type: "text",
        required: true,
        maxlength: "150",
        placeholder: "Ex.: Maria Silva",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.textarea)({
        value: (__VLS_ctx.description),
        rows: "4",
        placeholder: "Ex.: Aniversário, tema safari...",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
        type: "date",
    });
    (__VLS_ctx.deliveryDate);
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "financial-fields" },
    });
    /** @type {__VLS_StyleScopedClasses['financial-fields']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
        type: "number",
        min: "0",
        step: "0.01",
        placeholder: "Ex.: 150,00",
    });
    (__VLS_ctx.totalAmount);
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
        type: "number",
        min: "0",
        step: "0.01",
        placeholder: "Ex.: 50,00",
        disabled: (__VLS_ctx.totalAmount === ''),
    });
    (__VLS_ctx.paidAmount);
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
    if (__VLS_ctx.financialError) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "alert" },
        });
        /** @type {__VLS_StyleScopedClasses['alert']} */ ;
        (__VLS_ctx.financialError);
    }
    if (__VLS_ctx.createError) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "alert" },
        });
        /** @type {__VLS_StyleScopedClasses['alert']} */ ;
        (__VLS_ctx.createError);
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "modal-actions" },
    });
    /** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.closeModal) },
        ...{ class: "secondary" },
        type: "button",
        disabled: (__VLS_ctx.saving),
    });
    /** @type {__VLS_StyleScopedClasses['secondary']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ class: "primary" },
        type: "submit",
        disabled: (__VLS_ctx.saving || !__VLS_ctx.clientName.trim()),
    });
    /** @type {__VLS_StyleScopedClasses['primary']} */ ;
    (__VLS_ctx.saving ? "Salvando..." : "Cadastrar encomenda");
}
// @ts-ignore
[modelValue, closeModal, closeModal, closeModal, saving, saving, saving, saving, createNewOrder, clientName, clientName, description, deliveryDate, totalAmount, totalAmount, paidAmount, financialError, financialError, createError, createError,];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
