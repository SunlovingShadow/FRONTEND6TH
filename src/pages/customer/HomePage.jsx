import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Smartphone,
  Watch,
  Headphones,
  Monitor,
  Shirt,
  Home as HomeIcon,
  Star,
  Heart,
  Zap,
  Truck,
  ShieldCheck,
  RefreshCcw,
} from "lucide-react";

const HomePage = () => {
  const navigate = useNavigate();

  // Fake timer
  const [timeLeft, setTimeLeft] = useState(4 * 60 * 60 + 32 * 60 + 15);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return {
      h: h.toString().padStart(2, "0"),
      m: m.toString().padStart(2, "0"),
      s: s.toString().padStart(2, "0"),
    };
  };

  const time = formatTime(timeLeft);

  // Temporary products
  const products = [
    {
      id: 1,
      name: "Sony WH-1000XM5",
      price: 24999,
      category: "Audio",
      rating: 4.8,
      img: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 2,
      name: "Nike Air Jordan 1",
      price: 13995,
      category: "Fashion",
      rating: 4.9,
      img: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 3,
      name: "Nordic Sofa Set",
      price: 45999,
      category: "Home",
      rating: 4.7,
      img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 4,
      name: "Apple Watch Ultra",
      price: 89900,
      category: "Electronics",
      rating: 4.9,
      img: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=500&q=80",
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20">

      {/* ---------------- HERO SECTION ---------------- */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[550px]">
          
          {/* Left big banner */}
          <div className="md:col-span-8 relative rounded-[2rem] overflow-hidden bg-[#0A0A0A] group cursor-pointer shadow-card">
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80"
              alt="Hero"
              className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent"></div>

            <div className="absolute bottom-10 left-10 max-w-lg">
              <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-600 text-white text-xs font-bold mb-4">
                NEW COLLECTION
              </span>

              <h1 className="text-4xl md:text-6xl text-white font-display font-bold mb-4">
                Experience <br /> True Luxury.
              </h1>

              <p className="text-gray-200 text-lg mb-8">
                Upgrade your lifestyle with our premium selection.
              </p>

              <button
                onClick={() => navigate("/products")}
                className="bg-white text-black px-8 py-3.5 rounded-full font-bold hover:bg-gray-200 shadow-lg"
              >
                Shop Now
              </button>
            </div>
          </div>

          {/* Right stacked banners */}
          <div className="md:col-span-4 flex flex-col gap-6">

            <div className="flex-1 relative rounded-[2rem] overflow-hidden bg-[#F3F4F6] p-8 group shadow-soft cursor-pointer">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Summer Fits</h3>
              <p className="text-gray-500 mb-4">Up to 40% Off</p>
              <span className="underline decoration-indigo-600 font-bold">Explore</span>

              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80"
                className="absolute top-0 right-0 h-full w-1/2 object-cover group-hover:scale-110 transition-transform"
                alt="Fashion"
              />
            </div>

            <div className="flex-1 relative rounded-[2rem] overflow-hidden bg-black p-8 group shadow-soft cursor-pointer">
              <h3 className="text-2xl font-bold text-white mb-2">Gaming</h3>
              <p className="text-purple-400 mb-4 font-medium">New Arrivals</p>

              <img
                src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80"
                className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform"
                alt="Gaming"
              />

              <div className="absolute inset-0 bg-gradient-to-tr from-black/90 via-black/30 to-transparent"></div>
            </div>

          </div>
        </div>
      </section>

      {/* ---------------- BEST SELLERS ---------------- */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 mb-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-gray-900">Weekly Best Sellers</h2>
            <p className="text-gray-500 mt-2">Curated picks for the week</p>
          </div>
          <button
            onClick={() => navigate("/products")}
            className="flex items-center gap-2 text-indigo-600 font-bold"
          >
            View All <ArrowRight size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => navigate(`/product/${product.id}`)}
              className="bg-white rounded-3xl p-4 shadow-soft hover:shadow-card transition-all duration-300 cursor-pointer group"
            >
              <div className="relative h-[260px] bg-gray-50 rounded-2xl overflow-hidden mb-4">
                <button className="absolute top-3 right-3 bg-white p-2.5 rounded-full shadow-sm text-gray-400 hover:text-red-500 transition">
                  <Heart size={20} />
                </button>

                <img
                  src={product.img}
                  alt={product.name}
                  className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform"
                />

                <button className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black text-white px-6 py-2 rounded-full font-medium opacity-0 group-hover:opacity-100 transition">
                  Quick Add
                </button>
              </div>

              <div className="px-2">
                <div className="flex items-center gap-1 mb-2">
                  <Star className="text-yellow-400 fill-yellow-400" size={16} />
                  <span className="font-bold text-sm text-gray-900">{product.rating}</span>
                  <span className="text-sm text-gray-400">(120)</span>
                </div>

                <h3 className="font-bold text-lg text-gray-900 truncate">
                  {product.name}
                </h3>

                <p className="text-sm text-gray-500 mb-3">{product.category}</p>

                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-gray-900">
                    ₹{product.price.toLocaleString()}
                  </span>
                  <button className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-black hover:border-black hover:text-white transition">
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* ---------------- TRUST BADGES ---------------- */}
      <section className="border-t border-gray-100 bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { icon: Truck, title: "Free Delivery", sub: "For all orders over ₹500" },
            { icon: ShieldCheck, title: "Secure Payment", sub: "100% secure checkout" },
            { icon: RefreshCcw, title: "Easy Returns", sub: "30 days return policy" },
            { icon: Headphones, title: "24/7 Support", sub: "Dedicated support" },
          ].map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition"
            >
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center">
                <item.icon size={24} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">{item.title}</h4>
                <p className="text-sm text-gray-500">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default HomePage;
