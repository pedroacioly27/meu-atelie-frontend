import api from './api';
export async function getOrders() {
    const { data } = await api.get('/orders');
    return data;
}
export async function getOrder(id) {
    const { data } = await api.get(`/orders/${id}`);
    return data;
}
export async function createOrder(payload) {
    const { data } = await api.post('/orders', payload);
    return data;
}
export async function updateOrder(id, payload) {
    const { data } = await api.patch(`/orders/${id}`, payload);
    return data;
}
export async function deleteOrder(id) {
    await api.delete(`/orders/${id}`);
}
