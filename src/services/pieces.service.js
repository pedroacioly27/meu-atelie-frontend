import api from "./api";
export async function getPiece(id) {
    const { data } = await api.get(`/pieces/${id}`);
    return data;
}
export async function createPiece(payload) {
    const { data } = await api.post("/pieces", payload);
    return data;
}
export async function getPieces() {
    const response = await api.get("/pieces");
    return response.data;
}
export async function searchPieces(pieceName) {
    const response = await api.get("/pieces", {
        params: {
            pieceName,
        },
    });
    return response.data;
}
export async function updatePiece(id, payload) {
    const { data } = await api.patch(`/pieces/${id}`, payload);
    return data;
}
export async function deletePiece(id) {
    await api.delete(`/pieces/${id}`);
}
