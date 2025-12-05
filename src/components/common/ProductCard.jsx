import React from "react";
import { Link } from "react-router-dom";

// Hardcoded for now, or import from config
const API_HOST = "http://localhost:9192";

const currency = (v) => (v ? `₹${v.toLocaleString()}` : "");

export default function ProductCard({ product }) {
  // Logic to extract image path
  // 1. Check 'image' (from new backend update)
  // 2. Check 'thumbnail' (legacy)
  // 3. Check 'images' array (legacy)
  const rawPath =
    product.image ||
    product.thumbnail ||
    (product.images && product.images.length && product.images[0].imagePath) ||
    null;

  // Construct full URL
  let imgSrc = "/placeholder.png";
  if (rawPath) {
    if (rawPath.startsWith("http")) {
      imgSrc = rawPath;
    } else {
      // Ensure single slash
      const cleanPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
      imgSrc = `${API_HOST}${cleanPath}`;
    }
  }

  return (
    <Link
      to={`/product/${product.id}`}
      className="block rounded-xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
    >
      <div className="h-64 bg-white flex items-center justify-center relative overflow-hidden">
        <img
          src={imgSrc}
          alt={product.name}
          className="object-contain w-full h-full p-4 group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "https://via.placeholder.com/300x300?text=No+Image";
          }}
        />
      </div>

      <div className="p-5">
        <div className="text-base font-bold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
          {product.name}
        </div>
        
        {product.shortDescription && (
          <div className="text-xs text-gray-500 mt-1 line-clamp-2 h-8">
            {product.shortDescription}
          </div>
        )}
        
        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="text-xl font-bold text-gray-900">
              {currency(product.sellingPrice)}
            </div>
            {product.mrp && product.mrp > product.sellingPrice && (
              <div className="text-xs text-gray-400 line-through">
                {currency(product.mrp)}
              </div>
            )}
          </div>
          
          {product.mrp && product.mrp > product.sellingPrice && (
            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg">
              {Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100)}% OFF
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}