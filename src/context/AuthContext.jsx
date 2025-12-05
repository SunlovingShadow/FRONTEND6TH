import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI, cartAPI } from '../services/api';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // ✅ NEW: Centralized Cart Count State
    const [cartCount, setCartCount] = useState(0);

    // ✅ NEW: Function to fetch latest count from Backend
    const refreshCartCount = async () => {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token) {
            setCartCount(0);
            return;
        }
        try {
            const res = await cartAPI.get();
            
            // Handle ApiResponse wrapper: backend sends { success: true, data: { items: [...] } }
            // or sometimes directly { items: [...] } depending on the controller
            const cartData = res.data?.data || res.data;
            const items = cartData?.items || [];
            
            // Calculate total quantity (sum of all item quantities)
            const totalQty = items.reduce((acc, item) => acc + item.quantity, 0);
            setCartCount(totalQty);
        } catch (err) {
            console.error("Failed to load cart count", err);
            // If 404 or other error, assume empty
            if (err.response && err.response.status !== 401) {
                 setCartCount(0);
            }
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');

        if (token) {
            try {
                const decoded = jwtDecode(token);
                const userId = decoded.userId || decoded.sub;
                // Fallback roles logic
                const userRole = decoded.role || decoded.authorities?.[0] || 'CUSTOMER';

                setUser({ id: userId, username: decoded.username });
                setRole(userRole);

                localStorage.setItem('userId', userId);
                localStorage.setItem('role', userRole);
                
                // ✅ Fetch cart count on initial load (only for customers)
                if(userRole === 'CUSTOMER') {
                    refreshCartCount();
                }

            } catch (err) {
                console.error('Token decode error:', err);
                localStorage.removeItem('token');
                sessionStorage.removeItem('token');
                localStorage.removeItem('userId');
                localStorage.removeItem('role');
            }
        }
        setLoading(false);
    }, []);

    const login = async (credentials) => {
        try {
            const res = await authAPI.login(credentials);
            const token = res.data.data;
            
            const decoded = jwtDecode(token);
            const userRole = decoded.role || 'CUSTOMER';
            const userId = decoded.userId || decoded.sub;

            if (credentials.rememberMe) localStorage.setItem('token', token);
            else sessionStorage.setItem('token', token);

            localStorage.setItem('userId', userId);
            localStorage.setItem('role', userRole);

            setUser({ id: userId, username: decoded.username });
            setRole(userRole);
            
            // ✅ Refresh cart immediately on login
            if(userRole === 'CUSTOMER') {
                await refreshCartCount();
            }

            return { success: true, role: userRole };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const logout = () => {
        localStorage.clear();
        sessionStorage.clear();
        setUser(null);
        setRole(null);
        setCartCount(0); // ✅ Reset count on logout
        window.location.href = '/';
    };

    const register = async (data) => {
        try {
            await authAPI.register(data);
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Failed' };
        }
    };

    const value = {
        user, role, loading,
        login, register, logout,
        isAuthenticated: !!user,
        isCustomer: role === 'CUSTOMER',
        isShopkeeper: role === 'SHOPKEEPER',
        isAdmin: role === 'ADMIN',
        
        // ✅ Expose cart data to the app
        cartCount,
        refreshCartCount
    };

    return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};