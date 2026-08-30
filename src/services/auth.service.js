import api from './api';
export async function login(email, password) {
    const { data } = await api.post('/auth/login', {
        email,
        password,
    });
    return data;
}
export async function getMe() {
    const { data } = await api.get('/users/me');
    return data;
}
