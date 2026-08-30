# Biscuit Manager - Frontend

Frontend Vue 3 + TypeScript para o sistema de gerenciamento de encomendas e medidas de biscuit.

## Stack

- Vue 3
- TypeScript
- Vue Router
- Pinia
- Axios
- Vite

## Executar

```bash
npm install
npm run dev
```

Crie `.env` a partir de `.env.example`:

```env
VITE_API_URL=http://localhost:3000
```

## Rotas

- `/login`
- `/dashboard`
- `/orders`
- `/orders/new`
- `/orders/:id`
- `/profile`

O frontend espera o backend NestJS com autenticação JWT e os endpoints `/auth/login`, `/users/me`, `/orders`, `/pieces` e `/parts`.
