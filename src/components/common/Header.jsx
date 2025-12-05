import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart, Search, Menu, Heart, User,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext"; // ✅ Import Auth Context
import { productAPI } from "../../services/api";

const Header = () => {
  // ✅ FIX: Deconstruct cartCount from context
  const { role, isAuthenticated, logout, cartCount } = useAuth();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const suggestRef = useRef();
  const profileRef = useRef();

  const highlightMatch = (text) => {
    if (!search.trim()) return text;
    const regex = new RegExp(search, "gi");
    return text.replace(regex, (match) => `<mark class="bg-yellow-200 px-1 rounded">${match}</mark>`);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setSuggestions([]);
      setShowSuggest(false);
      return;
    }
    const delay = setTimeout(async () => {
      try {
        const res = await productAPI.search(search);
        const list = res.data?.data || res.data || [];
        setSuggestions(Array.isArray(list) ? list.slice(0, 6) : []);
        setShowSuggest(true);
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [search]);

  const handleEnter = (e) => {
    if (e.key === "Enter" && search.trim()) {
        navigate(`/products?search=${search}`);
        setShowSuggest(false);
    }
  };

  useEffect(() => {
    const close = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (suggestRef.current && !suggestRef.current.contains(e.target)) setShowSuggest(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const renderProfileMenu = () => (
    <div className="absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-2xl border p-2 z-50 animate-fadeSlide">
      <div className="px-4 py-2 text-gray-500 text-xs font-semibold">Account</div>
      <Link to="/profile" className="block px-4 py-2 hover:bg-gray-100 rounded-lg transition">My Profile</Link>
      {role === "CUSTOMER" && (
        <>
          <Link to="/orders" className="block px-4 py-2 hover:bg-gray-100 rounded-lg">Orders</Link>
          <Link to="/addresses" className="block px-4 py-2 hover:bg-gray-100 rounded-lg">Addresses</Link>
        </>
      )}
      {role === "SHOPKEEPER" && (
        <>
          <Link to="/vendor/home" className="block px-4 py-2 hover:bg-gray-100 rounded-lg">Dashboard</Link>
          <Link to="/vendor/shops" className="block px-4 py-2 hover:bg-gray-100 rounded-lg">My Shops</Link>
          <Link to="/vendor/coupons" className="block px-4 py-2 hover:bg-gray-100 rounded-lg">Coupons</Link>
        </>
      )}
      {role === "ADMIN" && (
        <>
          <Link to="/admin/users" className="block px-4 py-2 hover:bg-gray-100 rounded-lg">Users</Link>
          <Link to="/admin/logs" className="block px-4 py-2 hover:bg-gray-100 rounded-lg">Admin Logs</Link>
        </>
      )}
      <button onClick={logout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg">Logout</button>
    </div>
  );

  return (
    <header className={`sticky top-0 z-50 w-full transition-all ${scrolled ? "backdrop-blur-2xl bg-white/60 shadow-md py-3" : "py-5"}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-11 h-11 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition">
              <span className="font-bold text-xl">M</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">Mega<span className="text-indigo-600">Mart</span></span>
          </Link>

          <div className="relative hidden md:block w-full max-w-xl" ref={suggestRef}>
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setShowSuggest(true); }}
              onKeyDown={handleEnter}
              placeholder="Search for luxury products..."
              className="w-full bg-gray-100 border border-gray-200 rounded-2xl py-3 px-12 focus:bg-white focus:ring-4 focus:ring-indigo-500/20 shadow-sm transition-all"
            />
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            {showSuggest && suggestions.length > 0 && (
              <div className="absolute w-full mt-2 bg-white border rounded-xl shadow-xl max-h-80 overflow-auto z-50 p-2">
                {suggestions.map((item) => (
                  <div key={item.id} onClick={() => { navigate(`/product/${item.id}`); setShowSuggest(false); }} className="flex items-center gap-4 px-3 py-3 rounded-lg hover:bg-gray-100 cursor-pointer transition">
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-800" dangerouslySetInnerHTML={{ __html: highlightMatch(item.name) }} />
                      <span className="text-sm font-bold text-green-600">₹{item.sellingPrice}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-6">
            {!isAuthenticated && (
              <>
                <Link to="/login" className="font-semibold hover:text-indigo-600 transition">Log In</Link>
                <Link to="/register" className="bg-indigo-600 text-white px-6 py-2.5 rounded-full font-bold hover:bg-indigo-700 shadow-md transition">Sign Up</Link>
              </>
            )}

            {isAuthenticated && role === "CUSTOMER" && (
              <>
                <Link to="/wishlist" className="hover:text-red-500 transition"><Heart size={22} /></Link>
                <Link to="/cart" className="relative hover:text-indigo-600 transition">
                  <ShoppingCart size={22} />
                  {/* ✅ Badge uses cartCount directly from context */}
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-white">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {isAuthenticated && (
              <div className="relative" ref={profileRef}>
                <button className="p-2 hover:bg-gray-100 rounded-full transition" onClick={(e) => { e.stopPropagation(); setProfileOpen(!profileOpen); }}>
                  <User size={22} className="text-gray-700" />
                </button>
                {profileOpen && renderProfileMenu()}
              </div>
            )}

            {/* Mobile Menu Button */}
            <button className="md:hidden">
              <Menu size={24} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;