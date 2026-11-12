import { computed, ref } from 'vue';
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, subMonths, } from 'date-fns';
import { ptBR } from 'date-fns/locale';
const props = defineProps();
const emit = defineEmits();
const currentMonth = ref(new Date());
const selectedDate = ref(format(new Date(), 'yyyy-MM-dd'));
const monthLabel = computed(() => format(currentMonth.value, 'MMMM yyyy', { locale: ptBR }));
const days = computed(() => {
    const start = startOfWeek(startOfMonth(currentMonth.value), {
        weekStartsOn: 0,
    });
    const end = endOfWeek(endOfMonth(currentMonth.value), {
        weekStartsOn: 0,
    });
    return eachDayOfInterval({ start, end });
});
const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
function selectDay(day) {
    selectedDate.value = format(day, 'yyyy-MM-dd');
    emit('selectDate', selectedDate.value);
}
function previousMonth() {
    currentMonth.value = subMonths(currentMonth.value, 1);
}
function nextMonth() {
    currentMonth.value = addMonths(currentMonth.value, 1);
}
function isSelected(day) {
    return selectedDate.value === format(day, 'yyyy-MM-dd');
}
function isToday(day) {
    return isSameDay(day, new Date());
}
function belongsToCurrentMonth(day) {
    return isSameMonth(day, currentMonth.value);
}
function hasDelivery(day) {
    const date = format(day, 'yyyy-MM-dd');
    return props.deliveryDates.includes(date);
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
/** @type {__VLS_StyleScopedClasses['calendar-header']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar-header']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar-header']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar-day']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar-day']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar-day']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar-day']} */ ;
/** @type {__VLS_StyleScopedClasses['delivery-dot']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar-day']} */ ;
/** @type {__VLS_StyleScopedClasses['selected']} */ ;
/** @type {__VLS_StyleScopedClasses['delivery-dot']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['calendar-day']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
    ...{ class: "calendar" },
});
/** @type {__VLS_StyleScopedClasses['calendar']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
    ...{ class: "calendar-header" },
});
/** @type {__VLS_StyleScopedClasses['calendar-header']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.previousMonth) },
    type: "button",
    'aria-label': "Mês anterior",
});
__VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
(__VLS_ctx.monthLabel);
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.nextMonth) },
    type: "button",
    'aria-label': "Próximo mês",
});
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "calendar-grid" },
});
/** @type {__VLS_StyleScopedClasses['calendar-grid']} */ ;
for (const [weekday] of __VLS_vFor((__VLS_ctx.weekDays))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        key: (weekday),
        ...{ class: "weekday" },
    });
    /** @type {__VLS_StyleScopedClasses['weekday']} */ ;
    (weekday);
    // @ts-ignore
    [previousMonth, monthLabel, nextMonth, weekDays,];
}
for (const [day] of __VLS_vFor((__VLS_ctx.days))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                return (__VLS_ctx.selectDay(day));
                // @ts-ignore
                [days, selectDay,];
            } },
        key: (__VLS_ctx.format(day, 'yyyy-MM-dd')),
        type: "button",
        ...{ class: "calendar-day" },
        ...{ class: ({
                'other-month': !__VLS_ctx.belongsToCurrentMonth(day),
                selected: __VLS_ctx.isSelected(day),
                today: __VLS_ctx.isToday(day),
                'has-delivery': __VLS_ctx.hasDelivery(day),
            }) },
    });
    /** @type {__VLS_StyleScopedClasses['calendar-day']} */ ;
    /** @type {__VLS_StyleScopedClasses['selected']} */ ;
    /** @type {__VLS_StyleScopedClasses['today']} */ ;
    /** @type {__VLS_StyleScopedClasses['other-month']} */ ;
    /** @type {__VLS_StyleScopedClasses['has-delivery']} */ ;
    (__VLS_ctx.format(day, 'd'));
    if (__VLS_ctx.hasDelivery(day)) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
            ...{ class: "delivery-dot" },
            'aria-label': "Possui encomendas para entrega",
        });
        /** @type {__VLS_StyleScopedClasses['delivery-dot']} */ ;
    }
    // @ts-ignore
    [format, format, belongsToCurrentMonth, isSelected, isToday, hasDelivery, hasDelivery,];
}
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: "calendar-legend" },
});
/** @type {__VLS_StyleScopedClasses['calendar-legend']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span)({
    ...{ class: "legend-dot" },
});
/** @type {__VLS_StyleScopedClasses['legend-dot']} */ ;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
