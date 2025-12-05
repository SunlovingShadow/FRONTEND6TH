import React, { useEffect, useState } from "react";
import { addressAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";
import { Edit, Trash, Star } from "lucide-react";

export default function AddressListPage() {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);

  const loadAddresses = () => {
    const userId = localStorage.getItem("userId");
    
    if (!userId) {
      alert("User ID not found. Please login again.");
      navigate("/login");
      return;
    }

    addressAPI.getAll(userId)
      .then((res) => setAddresses(res.data))
      .catch((err) => {
        console.error("Address load error:", err);
        alert("Failed to load addresses");
      });
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleSetDefault = async (id) => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("User ID not found. Please login again.");
      return;
    }

    try {
      await addressAPI.setDefault(id, userId);
      loadAddresses();
    } catch (err) {
      console.error("Set default error:", err);
      alert("Failed to set default address");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this address?")) return;
    
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("User ID not found. Please login again.");
      return;
    }

    try {
      await addressAPI.delete(id, userId);
      loadAddresses();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete address");
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-lg">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">My Addresses</h2>

          <button
            onClick={() => navigate("/addresses/add")}
            className="bg-primary text-white px-4 py-2 rounded-xl"
          >
            + Add New Address
          </button>
        </div>

        <div className="space-y-6">
          {addresses.map((a) => (
            <div
              key={a.id}
              className="border rounded-xl p-5 relative hover:shadow-md transition"
            >
              {a.isDefault && (
                <span className="absolute top-2 right-2 bg-primary text-white px-3 py-1 rounded-full text-xs">
                  DEFAULT
                </span>
              )}

              <p className="font-semibold text-lg">{a.fullName}</p>
              <p className="text-gray-600">{a.phone}</p>

              <p className="mt-2">
                {a.addressLine1}, {a.addressLine2 && `${a.addressLine2}, `}
                {a.city}, {a.state} - {a.pincode}
              </p>

              {a.landmark && <p>Landmark: {a.landmark}</p>}

              <p className="mt-2 font-medium">{a.addressType}</p>

              <div className="flex items-center gap-4 mt-4">
                <button
                  onClick={() => navigate(`/addresses/edit/${a.id}`)}
                  className="flex items-center gap-1 text-blue-600"
                >
                  <Edit size={18} /> Edit
                </button>

                <button
                  onClick={() => handleDelete(a.id)}
                  className="flex items-center gap-1 text-red-600"
                >
                  <Trash size={18} /> Delete
                </button>

                {!a.isDefault && (
                  <button
                    onClick={() => handleSetDefault(a.id)}
                    className="flex items-center gap-1 text-primary"
                  >
                    <Star size={18} /> Set Default
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {addresses.length === 0 && (
          <p className="text-center text-gray-500">No addresses found</p>
        )}
      </div>
    </div>
  );
}