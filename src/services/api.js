// src/services/api.js
import axios from "axios";

const API_URL = "http://localhost:9192/api";

// Export API_HOST for image URLs (removes /api suffix)
export const API_HOST = API_URL.replace(/\/api\/?$/, "");

const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// ═══════════════════════════════════════════════════════════
// REQUEST INTERCEPTOR - Attach JWT Token
// ═══════════════════════════════════════════════════════════
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token") || sessionStorage.getItem("token");

        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// ═══════════════════════════════════════════════════════════
// RESPONSE INTERCEPTOR - Handle Errors Globally
// ═══════════════════════════════════════════════════════════
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (!error.response) return Promise.reject(error);

        const status = error.response.status;

        if (status === 401) {
            try {
                const currentPath = window?.location?.pathname || "";
                localStorage.removeItem("token");
                sessionStorage.removeItem("token");

                if (!currentPath.startsWith("/login")) {
                    window.location.replace("/login");
                }
            } catch (e) {
                // ignore
            }
        }

        return Promise.reject(error);
    }
);

// ═══════════════════════════════════════════════════════════
// AUTH API
// ═══════════════════════════════════════════════════════════
export const authAPI = {
    login: (credentials) => api.post("/auth/login", credentials),
    register: (userData) => api.post("/auth/register", userData),
    me: () => api.get("/auth/me"),
    checkUsername: (username) => api.get("/auth/check-username", { params: { username } }),
    checkEmail: (email) => api.get("/auth/check-email", { params: { email } }),
    checkPhone: (phone) => api.get("/auth/check-phone", { params: { phone } }),
};

// ═══════════════════════════════════════════════════════════
// CATEGORY API
// ═══════════════════════════════════════════════════════════
export const categoryAPI = {
    getAll: () => api.get("/categories"),
    getById: (id) => api.get(`/categories/${id}`),
    create: (data) => api.post("/categories", data),
    update: (id, data) => api.put(`/categories/${id}`, data),
    remove: (id) => api.delete(`/categories/${id}`),
};

// ═══════════════════════════════════════════════════════════
// PRODUCT API
// ═══════════════════════════════════════════════════════════
export const productAPI = {
    getAll: (params) => api.get("/products", { params }),
    getById: (id) => api.get(`/products/${id}`),
    getImages: (productId) => api.get(`/products/${productId}/images`),
    search: (query, categoryId, page = 0, size = 20) =>
        api.get("/products/search", { params: { q: query, categoryId, page, size } }),
    searchSuggestions: (query) =>
        api.get("/products/search/suggest", { params: { q: query } }),
    getByShop: (shopId) => api.get(`/products/shop/${shopId}`),
};

// ═══════════════════════════════════════════════════════════
// PRODUCT IMAGE API
// ═══════════════════════════════════════════════════════════
export const productImageAPI = {
    upload: (productId, file) => {
        const formData = new FormData();
        formData.append("file", file);
        return api.post(`/products/${productId}/images/upload`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    },
    addManual: (productId, data) => api.post(`/products/${productId}/images`, data),
    getImages: (productId) => api.get(`/products/${productId}/images`),
    update: (imageId, data) => api.put(`/product-images/${imageId}`, data),
    delete: (imageId) => api.delete(`/product-images/${imageId}`),
    setPrimary: (imageId, productId) =>
        api.patch(`/product-images/${imageId}/primary`, null, { params: { productId } }),
};

// ═══════════════════════════════════════════════════════════
// VARIANT API
// ═══════════════════════════════════════════════════════════
export const variantAPI = {
    // Groups
    getGroups: (productId) => api.get(`/products/${productId}/variants/groups`),
    createGroup: (productId, data) => api.post(`/products/${productId}/variants/groups`, data),
    updateGroup: (productId, groupId, data) =>
        api.put(`/products/${productId}/variants/groups/${groupId}`, data),
    deleteGroup: (productId, groupId) =>
        api.delete(`/products/${productId}/variants/groups/${groupId}`),

    // Values
    getValues: (productId, groupId) =>
        api.get(`/products/${productId}/variants/groups/${groupId}/values`),
    createValue: (productId, groupId, data) =>
        api.post(`/products/${productId}/variants/groups/${groupId}/values`, data),
    updateValue: (productId, valueId, data) =>
        api.put(`/products/${productId}/variants/values/${valueId}`, data),
    deleteValue: (productId, valueId) =>
        api.delete(`/products/${productId}/variants/values/${valueId}`),

    // Stock
    upsertStock: (productId, valueId, data) =>
        api.post(`/products/${productId}/variants/values/${valueId}/stock`, data),
    getStock: (productId) => api.get(`/products/${productId}/variants/stock`),
};

// ═══════════════════════════════════════════════════════════
// CART API
// ═══════════════════════════════════════════════════════════
export const cartAPI = {
    get: () => api.get("/cart"),
    addItem: (productId, quantity) => api.post("/cart/items", { productId, quantity }),
    updateItem: (itemId, quantity) => api.put(`/cart/items/${itemId}`, { quantity }),
    removeItem: (itemId) => api.delete(`/cart/items/${itemId}`),
    clear: () => api.delete("/cart"),
    validate: () => api.get("/cart/validate"),
};

// ═══════════════════════════════════════════════════════════
// ORDER API
// ═══════════════════════════════════════════════════════════
export const orderAPI = {
    checkout: (orderData) => api.post("/orders/checkout", orderData),
    getAll: () => api.get("/orders"),
    getById: (orderId) => api.get(`/orders/${orderId}`),
    cancel: (orderId) => api.put(`/orders/${orderId}/cancel`),
};

// ═══════════════════════════════════════════════════════════
// PAYMENT API
// ═══════════════════════════════════════════════════════════
export const paymentAPI = {
    process: (paymentData) => api.post("/payments", paymentData),
    getByOrderId: (orderId) => api.get(`/payments/order/${orderId}`),
};

// ═══════════════════════════════════════════════════════════
// WISHLIST API
// ═══════════════════════════════════════════════════════════
export const wishlistAPI = {
    get: (userId) => api.get(`/wishlist/${userId}`),
    add: (userId, productId) => api.post("/wishlist/add", { userId, productId }),
    remove: (userId, productId) =>
        api.delete("/wishlist/remove", { data: { userId, productId } }),
    moveToCart: (userId, productId) =>
        api.post(`/wishlist/${userId}/${productId}/move-to-cart`),
};

// ═══════════════════════════════════════════════════════════
// REVIEW API
// ═══════════════════════════════════════════════════════════
export const reviewAPI = {
    add: (userId, reviewData) => api.post(`/reviews/${userId}`, reviewData),
    getByProduct: (productId, sortBy = "newest") => {
        const endpoints = {
            newest: `/reviews/newest/${productId}`,
            highest: `/reviews/rating/high/${productId}`,
            lowest: `/reviews/rating/low/${productId}`,
        };
        return api.get(endpoints[sortBy] || endpoints.newest);
    },
    getAvgRating: (productId) => api.get(`/reviews/avg/${productId}`),
    delete: (reviewId, userId) => api.delete(`/reviews/${reviewId}/user/${userId}`),
};

// ═══════════════════════════════════════════════════════════
// RETURN API
// ═══════════════════════════════════════════════════════════
export const returnAPI = {
    request: (returnData) => api.post("/returns", returnData),
    getUserReturns: () => api.get("/returns"),
    getByOrderId: (orderId) => api.get(`/returns/order/${orderId}`),
};

// ═══════════════════════════════════════════════════════════
// COUPON API
// ═══════════════════════════════════════════════════════════
export const couponAPI = {
    validate: (code, cartTotal) =>
        api.get("/coupons/validate", { params: { code, cartTotal } }),
    getActive: () => api.get("/coupons/active"),
};

// ═══════════════════════════════════════════════════════════
// ADDRESS API
// ═══════════════════════════════════════════════════════════
export const addressAPI = {
    getAll: (userId) => api.get("/addresses", { params: { userId } }),
    getById: (addressId, userId) =>
        api.get(`/addresses/${addressId}`, { params: { userId } }),
    create: (userId, addressData) =>
        api.post("/addresses", addressData, { params: { userId } }),
    update: (addressId, userId, addressData) =>
        api.put(`/addresses/${addressId}`, addressData, { params: { userId } }),
    delete: (addressId, userId) =>
        api.delete(`/addresses/${addressId}`, { params: { userId } }),
    setDefault: (addressId, userId) =>
        api.patch(`/addresses/${addressId}/default`, null, { params: { userId } }),
};

// ═══════════════════════════════════════════════════════════
// USER API
// ═══════════════════════════════════════════════════════════
export const userAPI = {
    getProfile: (userId) => api.get(`/users/${userId}`),
    update: (userId, userData) => api.put(`/users/${userId}`, userData),
};

// ═══════════════════════════════════════════════════════════
// SHOP API
// ═══════════════════════════════════════════════════════════
export const shopAPI = {
    getMyShops: () => api.get("/shops/my"),
    getById: (shopId) => api.get(`/shops/${shopId}`),
    create: (data) => api.post("/shops", data),
    update: (shopId, data) => api.put(`/shops/${shopId}`, data),
    delete: (shopId) => api.delete(`/shops/${shopId}`),
};

// ═══════════════════════════════════════════════════════════
// INVENTORY API (New)
// ═══════════════════════════════════════════════════════════
export const inventoryAPI = {
    get: (productId) => api.get(`/inventory/${productId}`),
    // We use 'init' to set the absolute quantity (overwrite)
    update: (productId, quantity) => 
        api.post(`/inventory/${productId}/init`, null, { params: { quantity } }),
};

// ═══════════════════════════════════════════════════════════
// ADMIN API
// ═══════════════════════════════════════════════════════════
export const adminAPI = {
    users: {
        getAll: () => api.get("/admin/users"),
        getById: (userId) => api.get(`/admin/users/${userId}`),
        updateStatus: (userId, status) =>
            api.patch(`/admin/users/${userId}/status`, null, { params: { status } }),
        delete: (userId) => api.delete(`/admin/users/${userId}`),
    },
    shops: {
        getAll: () => api.get("/admin/shops"),
        getPending: () => api.get("/admin/shops/pending"),
        approve: (shopId) => api.patch(`/admin/shops/${shopId}/approve`),
        reject: (shopId) => api.patch(`/admin/shops/${shopId}/reject`),
        delete: (shopId) => api.delete(`/admin/shops/${shopId}`),
    },
    coupons: {
        getAll: () => api.get("/admin/coupons"),
        create: (couponData) => api.post("/admin/coupons", couponData),
        update: (id, couponData) => api.put(`/admin/coupons/${id}`, couponData),
        delete: (id) => api.delete(`/admin/coupons/${id}`),
    },
    logs: {
        get: (limit = 20) => api.get("/admin/logs", { params: { limit } }),
    },
};

// ═══════════════════════════════════════════════════════════
// SHOPKEEPER API
// ═══════════════════════════════════════════════════════════
export const shopkeeperAPI = {
    shop: {
        getMyShops: () => api.get("/shops/my"),
        create: (shopData) => api.post("/shops", shopData),
        getById: (shopId) => api.get(`/shops/${shopId}`),
        update: (shopId, shopData) => api.put(`/shops/${shopId}`, shopData),
        delete: (shopId) => api.delete(`/shops/${shopId}`),
    },
    products: {
        create: (productData) => api.post("/products", productData),
        update: (productId, productData) => api.put(`/products/${productId}`, productData),
        delete: (productId) => api.delete(`/products/${productId}`),
    },
    coupons: {
        getByShop: (shopId) => api.get(`/coupons/shop/${shopId}`),
        create: (couponData) => api.post("/coupons/create", couponData),
        update: (id, couponData) => api.put(`/coupons/${id}`, couponData),
        delete: (id) => api.delete(`/coupons/${id}`),
    },
};

export default api;