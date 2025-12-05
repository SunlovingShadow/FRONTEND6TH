import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Trash2, Plus, Minus, Tag, ShoppingBag, ArrowRight, 
    Truck, AlertCircle, ShieldCheck, RotateCcw, X, Check,
    Store, Image as ImageIcon
} from 'lucide-react';
import { cartAPI, couponAPI } from '../services/api';
import { useAuth } from '../context/AuthContext'; // ✅ Import Auth Context

// Helper for backend images
const BASE_URL = "http://localhost:9192";
const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${BASE_URL}${cleanPath}`;
};

const CartPage = () => {
    const navigate = useNavigate();
    const { refreshCartCount } = useAuth(); // ✅ Get refresh function

    // State
    const [cart, setCart] = useState({ items: [], total: 0 });
    const [loading, setLoading] = useState(true);
    const [couponCode, setCouponCode] = useState('');
    const [couponData, setCouponData] = useState(null);
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [couponApplied, setCouponApplied] = useState(false);
    const [couponError, setCouponError] = useState('');
    const [applyingCoupon, setApplyingCoupon] = useState(false);
    const [updatingItem, setUpdatingItem] = useState(null);
    const [removingItem, setRemovingItem] = useState(null);

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token') || sessionStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            const response = await cartAPI.get();
            // Handle ApiResponse wrapper
            const cartData = response.data?.data || response.data;

            setCart({
                items: cartData?.items || [],
                total: cartData?.total || 0
            });
        } catch (error) {
            console.error('Error fetching cart:', error);
            if (error.response?.status === 401) {
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    // Group items by shop
    const itemsByShop = cart.items.reduce((acc, item) => {
        const shopId = item.shopId || 'unknown';
        if (!acc[shopId]) {
            acc[shopId] = {
                shopName: item.shopName || 'Shop',
                items: []
            };
        }
        acc[shopId].items.push(item);
        return acc;
    }, {});

    const updateQuantity = async (itemId, newQuantity) => {
        if (newQuantity < 1 || newQuantity > 10) return;

        setUpdatingItem(itemId);
        try {
            // Using itemId (from backend 'id')
            await cartAPI.updateItem(itemId, newQuantity);

            // Optimistic update
            setCart(prev => ({
                ...prev,
                items: prev.items.map(item =>
                    item.id === itemId 
                        ? { ...item, quantity: newQuantity } 
                        : item
                )
            }));

            // ✅ Refresh Header Badge
            refreshCartCount();

            // Re-validate coupon if applied
            if (couponApplied) {
                await validateCouponSilently(couponCode);
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            fetchCart(); // Revert on error
        } finally {
            setUpdatingItem(null);
        }
    };

    const removeItem = async (itemId) => {
        setRemovingItem(itemId);
        try {
            await cartAPI.removeItem(itemId);
            
            setCart(prev => ({
                ...prev,
                items: prev.items.filter(item => item.id !== itemId)
            }));

            // ✅ Refresh Header Badge
            refreshCartCount();

            if (couponApplied && cart.items.length <= 1) {
                removeCoupon();
            } else if (couponApplied) {
                await validateCouponSilently(couponCode);
            }
        } catch (error) {
            console.error('Error removing item:', error);
        } finally {
            setRemovingItem(null);
        }
    };

    const validateCouponSilently = async (code) => {
        try {
            const response = await couponAPI.validate(code, subtotal);
            if (response.data) {
                const discount = response.data.discountType === 'PERCENT'
                    ? Math.min((subtotal * response.data.discountValue) / 100, response.data.maxDiscount || Infinity)
                    : response.data.discountValue;
                setCouponDiscount(discount);
                setCouponData(response.data);
            }
        } catch {
            removeCoupon();
        }
    };

    const applyCoupon = async () => {
        if (!couponCode.trim()) {
            setCouponError('Please enter a coupon code');
            return;
        }

        setCouponError('');
        setApplyingCoupon(true);
        
        try {
            const response = await couponAPI.validate(couponCode, subtotal);

            if (response.data?.data || response.data) {
                const coupon = response.data.data || response.data;
                
                let discount = 0;
                if (coupon.discountType === 'PERCENT') {
                    discount = (subtotal * coupon.discountValue) / 100;
                } else {
                    discount = coupon.discountValue;
                }

                setCouponDiscount(discount);
                setCouponData(coupon);
                setCouponApplied(true);
            }
        } catch (error) {
            console.error('Error applying coupon:', error);
            setCouponError(error.response?.data?.message || 'Invalid or expired coupon');
        } finally {
            setApplyingCoupon(false);
        }
    };

    const removeCoupon = () => {
        setCouponCode('');
        setCouponDiscount(0);
        setCouponApplied(false);
        setCouponData(null);
        setCouponError('');
    };

    const clearCart = async () => {
        if (!window.confirm('Remove all items from cart?')) return;

        try {
            await cartAPI.clear();
            setCart({ items: [], total: 0 });
            removeCoupon();
            // ✅ Refresh Header Badge
            refreshCartCount();
        } catch (error) {
            console.error('Error clearing cart:', error);
        }
    };

    // Calculate totals
    const subtotal = cart.items.reduce((sum, item) => {
        const price = item.currentPrice || item.priceAtAdd;
        return sum + (price * item.quantity);
    }, 0);

    const totalMRP = cart.items.reduce((sum, item) => {
        return sum + ((item.mrp || item.priceAtAdd) * item.quantity);
    }, 0);

    const productDiscount = totalMRP - subtotal;
    const deliveryFee = subtotal >= 500 ? 0 : 40;
    const total = subtotal - couponDiscount + deliveryFee;
    const totalSavings = productDiscount + couponDiscount + (subtotal >= 500 ? 40 : 0);

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-accent border-t-transparent mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading your cart...</p>
                </div>
            </div>
        );
    }

    if (cart.items.length === 0) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-4">
                <div className="text-center max-w-md">
                    <div className="w-40 h-40 bg-gradient-to-br from-gray-100 to-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                        <ShoppingBag size={72} className="text-gray-300" />
                    </div>
                    <h2 className="text-3xl font-display font-bold text-gray-900 mb-4">Your cart is empty</h2>
                    <p className="text-gray-600 mb-8 leading-relaxed">Looks like you haven't added anything to your cart yet.</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 mx-auto"
                    >
                        Start Shopping <ArrowRight size={20} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background pb-20">
            <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-display font-bold text-gray-900">Shopping Cart</h1>
                            <p className="text-gray-600 mt-1">{cart.items.length} items</p>
                        </div>
                        <button
                            onClick={clearCart}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                        >
                            <Trash2 size={18} /> Clear Cart
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* Free Delivery Bar */}
                        {subtotal < 500 && (
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-100">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                        <Truck size={20} className="text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-gray-900">Add ₹{(500 - subtotal).toLocaleString()} more for FREE delivery!</p>
                                    </div>
                                </div>
                                <div className="w-full bg-blue-200 rounded-full h-2.5 overflow-hidden">
                                    <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min((subtotal / 500) * 100, 100)}%` }} />
                                </div>
                            </div>
                        )}

                        {Object.entries(itemsByShop).map(([shopId, shopData]) => (
                            <div key={shopId} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                                    <Store size={20} className="text-gray-500" />
                                    <span className="font-bold text-gray-900">{shopData.shopName}</span>
                                </div>

                                <div className="divide-y divide-gray-100">
                                    {shopData.items.map((item) => (
                                        <div 
                                            key={item.id} 
                                            className={`p-6 flex gap-6 transition-all ${removingItem === item.id ? 'opacity-50 scale-95' : ''}`}
                                        >
                                            {/* Product Image Handling */}
                                            <div 
                                                onClick={() => navigate(`/product/${item.productId}`)}
                                                className="w-28 h-28 bg-gray-50 rounded-xl flex-shrink-0 cursor-pointer overflow-hidden border border-gray-100 flex items-center justify-center"
                                            >
                                                {getImageUrl(item.imagePath) ? (
                                                    <img
                                                        src={getImageUrl(item.imagePath)}
                                                        alt={item.productName}
                                                        className="w-full h-full object-contain p-2 hover:scale-110 transition-transform"
                                                        onError={(e) => e.target.style.display = 'none'} // Hide broken img
                                                    />
                                                ) : (
                                                    <ImageIcon className="text-gray-300" size={32} />
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start gap-4">
                                                    <div className="flex-1 min-w-0">
                                                        <h3 
                                                            className="text-lg font-bold text-gray-900 truncate cursor-pointer hover:text-indigo-600"
                                                            onClick={() => navigate(`/product/${item.productId}`)}
                                                        >
                                                            {item.productName}
                                                        </h3>
                                                    </div>
                                                    <button
                                                        onClick={() => removeItem(item.id)}
                                                        disabled={removingItem === item.id}
                                                        className="p-2 text-gray-400 hover:text-red-500 rounded-lg transition-all"
                                                    >
                                                        <Trash2 size={20} />
                                                    </button>
                                                </div>

                                                <div className="flex items-center gap-3 mt-3">
                                                    <span className="text-2xl font-bold text-gray-900">
                                                        ₹{(item.currentPrice || item.priceAtAdd).toLocaleString()}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between mt-4">
                                                    <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                            disabled={item.quantity <= 1 || updatingItem === item.id}
                                                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white disabled:opacity-50"
                                                        >
                                                            <Minus size={18} />
                                                        </button>
                                                        <span className="w-12 text-center font-bold text-lg text-gray-900">
                                                            {updatingItem === item.id ? "..." : item.quantity}
                                                        </span>
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                            disabled={item.quantity >= 10 || updatingItem === item.id}
                                                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white disabled:opacity-50"
                                                        >
                                                            <Plus size={18} />
                                                        </button>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm text-gray-500">Subtotal</p>
                                                        <p className="text-xl font-bold text-gray-900">
                                                            ₹{((item.currentPrice || item.priceAtAdd) * item.quantity).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 sticky top-28 overflow-hidden">
                            <div className="p-6 border-b border-gray-100">
                                <h2 className="text-xl font-display font-bold text-gray-900">Order Summary</h2>
                            </div>
                            <div className="p-6">
                                <div className="mb-6">
                                    <label className="block text-sm font-bold text-gray-700 mb-3">
                                        <Tag size={16} className="inline mr-2" /> Apply Coupon
                                    </label>
                                    
                                    {couponApplied ? (
                                        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex justify-between items-center">
                                            <span className="text-green-700 font-bold">{couponCode} applied!</span>
                                            <button onClick={removeCoupon} className="text-green-600 hover:bg-green-100 p-1 rounded">
                                                <X size={18} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={couponCode}
                                                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                                placeholder="Enter code"
                                                className="flex-1 px-4 py-3 border rounded-xl outline-none focus:border-indigo-500 uppercase font-mono"
                                            />
                                            <button
                                                onClick={applyCoupon}
                                                disabled={!couponCode.trim() || applyingCoupon}
                                                className="px-5 py-3 bg-gray-900 text-white rounded-xl font-bold"
                                            >
                                                Apply
                                            </button>
                                        </div>
                                    )}
                                    {couponError && <p className="text-red-500 text-sm mt-2">{couponError}</p>}
                                </div>

                                <div className="space-y-4 py-6 border-t border-gray-100">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span>₹{subtotal.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between text-green-600 font-medium">
                                        <span>Discount</span>
                                        <span>-₹{couponDiscount.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Delivery Fee</span>
                                        <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center py-6 border-t border-gray-100">
                                    <span className="text-lg font-bold">Total</span>
                                    <span className="text-3xl font-bold">₹{total.toLocaleString()}</span>
                                </div>

                                <button
                                    onClick={() => navigate('/checkout', { state: { couponCode: couponApplied ? couponCode : null, couponDiscount } })}
                                    className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                                >
                                    Proceed to Checkout <ArrowRight size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;