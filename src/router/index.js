import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import LoginView from "../views/auth/LoginView.vue";
import DashboardView from "../views/dashboard/DashboardView.vue";
import OrdersView from "../views/orders/OrdersView.vue";
import OrderCreateView from "../views/orders/OrderCreateView.vue";
import OrderDetailsView from "../views/orders/OrderDetailsView.vue";
import ProfileView from "../views/profile/ProfileView.vue";
import RegisterView from "../views/auth/RegisterView.vue";
const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: "/login",
            component: LoginView,
        },
        {
            path: "/",
            component: DashboardView,
            meta: {
                auth: true,
            },
        },
        {
            path: "/register",
            component: RegisterView,
        },
        {
            path: "/pieces/search",
            name: "piece-search",
            component: () => import("../views/pieces/PieceSearchView.vue"),
            meta: {
                auth: true,
            },
        },
        {
            path: "/orders",
            component: OrdersView,
            meta: {
                auth: true,
            },
        },
        {
            path: "/orders/new",
            component: OrderCreateView,
            meta: {
                auth: true,
            },
        },
        {
            path: "/orders/:id",
            component: OrderDetailsView,
            meta: {
                auth: true,
            },
        },
        {
            path: "/profile",
            component: ProfileView,
            meta: {
                auth: true,
            },
        },
    ],
});
router.beforeEach(async (to) => {
    const auth = useAuthStore();
    if (auth.token && !auth.user) {
        await auth.loadUser();
    }
    if (to.meta.auth && !auth.isAuthenticated) {
        return "/login";
    }
    if (to.path === "/login" && auth.isAuthenticated) {
        return "/";
    }
});
export default router;
