import { useEffect, useState } from "react";
import { wishlistAPI, cartAPI } from "../../services/api";
import { Heart, Trash2, ShoppingCart } from "lucide-react";

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const userId = Number(localStorage.getItem("userId"));
  console.log(typeof userId,userId);

  useEffect(() => {
    loadWishlist();
  }, [userId]);

  const loadWishlist=()=>{
    if(!userId)return;

    wishlistAPI.get(userId)
          .then(res=>{
            setItems(res.data);
          })
          .catch(console.error);
  }

  const removeItem = async(productId) => {
   try{
    await wishlistAPI.remove(userId, productId);
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      console.log("sending remove body",{userId:Number(userId), productId:Number(productId)});
    }catch(err){
      console.error("Remove error",err);
      alert("Failed toremove item from wishlist");
    }
  };

  const addToCart = async(productId) => {
    try{
      await cartAPI.addItem(productId, 1);
        await wishlistAPI.remove(userId,productId);
        alert("Added to cart!");
        loadWishlist();
      }
      catch(error){
        console.error("Error adding to cart:",error.response?error.response.data:error);
        alert("Failed to add product to cart");
      }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-5">
      <div className="max-w-5xl mx-auto">

        {/* Page Title */}
        <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Heart className="text-pink-500 animate-pulse" /> My Wishlist
        </h1>

        {items.length === 0 ? (
          <div className="text-center mt-20">
            <Heart size={60} className="mx-auto text-gray-300 animate-pulse" />
            <h2 className="text-xl text-gray-500 mt-4">
              Your wishlist is empty
            </h2>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all p-4 relative"
              >
                {/* Heart Animated */}
                <Heart
                  size={28}
                  className="absolute right-4 top-4 text-pink-500 cursor-pointer transition transform hover:scale-125"
                  fill="currentColor"
                  onClick={() => removeItem(item.productId)}
                />

                {/* Product Image */}
                <img
                  src={item.image || "/placeholder.jpg"}
                  alt={item.productName}
                  className="w-full h-48 object-cover rounded-lg"
                />

                {/* Product Info */}
                <div className="mt-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {item.productName}
                  </h3>

                  <p className="text-pink-600 font-bold text-xl mt-2">
                    ₹{item.price}
                  </p>
                </div>

                {/* Buttons */}
                <div className="mt-4 flex gap-3">

                  {/* Add to Cart */}
                  <button
                    type="button"
                    onClick={() => addToCart(item.productId)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition"
                  >
                    <ShoppingCart size={18} /> Add to Cart
                  </button>

                  {/* Remove */}
                  <button
                    className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition"
                    onClick={() => removeItem(item.productId)}
                  >
                    <Trash2 size={18} />
                  </button>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fade-in Animation Style */}
      <style>
        {`
          .animate-fadeIn {
            animation: fadeIn 0.5s ease-in-out;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </div>
  );
}