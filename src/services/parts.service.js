import api from './api';
export async function getPart(id) {
    const { data } = await api.get(`/parts/${id}`);
    return data;
}
export async function createPart(payload) {
    const { data } = await api.post('/parts', payload);
    return data;
}
export async function updatePart(id, payload) {
    const { data } = await api.patch(`/parts/${id}`, payload);
    return data;
}
export async function deletePart(id) {
    await api.delete(`/parts/${id}`);
}
