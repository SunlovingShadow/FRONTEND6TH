// src/pages/ProductsPage.jsx
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import ProductCard from "../components/common/ProductCard";
import { productAPI } from "../services/api";

const ProductsPage = () => {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // get query params
  const params = new URLSearchParams(location.search);
  const category = params.get("category") || params.get("categoryId") || null;
  const search = params.get("search") || null;
  const page = params.get("page") || 0;
  const size = params.get("size") || 24;

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const queryParams = { page, size };
    if (category) queryParams.category = category;
    if (search) queryParams.q = search;

    productAPI
      .getAll(queryParams)
      .then((res) => {
        if (!mounted) return;
        // your backend likely wraps data in { success, data, ... }
        const payload = res?.data?.data ?? res?.data ?? [];
        setProducts(Array.isArray(payload) ? payload : []);
        // If backend also returns total count, setCount(...) here
        if (res?.data?.total !== undefined) setCount(res.data.total);
      })
      .catch((err) => {
        console.error("Failed to fetch products:", err);
        if (mounted) setProducts([]);
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [category, search, page, size]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Products</h1>
        <div className="text-sm text-gray-600">
          {count || products.length} results
        </div>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductsPage;