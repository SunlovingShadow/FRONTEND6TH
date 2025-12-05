// src/pages/vendor/coupons/CouponsPage.jsx
import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Percent, Tag, Calendar } from "lucide-react";
import { shopkeeperAPI } from "../../../services/api";

/* ======================================================================================
   MAIN PAGE — COUPON LIST
====================================================================================== */
export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);

  const shopId = localStorage.getItem("shopId");

  const loadCoupons = async () => {
    try {
      const res = await shopkeeperAPI.coupons.getByShop(shopId);
      // Backend returns { success: true, message: "...", data: [...] }
      setCoupons(res.data?.data || []);
    } catch (err) {
      console.error("Coupon Fetch Error:", err);
      setCoupons([]); 
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Percent className="text-indigo-600" /> My Coupons
        </h1>

        <button
          onClick={() => {
            setEditData(null);
            setModalOpen(true);
          }}
          className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 
          text-white rounded-xl font-semibold shadow-md hover:shadow-xl transition-all flex items-center gap-2"
        >
          <Plus size={20} /> Create Coupon
        </button>
      </div>

      {/* LOADING */}
      {loading && (
        <p className="text-center text-gray-500">Loading coupons...</p>
      )}

      {/* EMPTY */}
      {!loading && coupons.length === 0 && (
        <div className="py-24 text-center bg-white/40 backdrop-blur-xl border rounded-2xl shadow">
          <p className="text-gray-600 text-lg">No coupons created yet.</p>
        </div>
      )}

      {/* COUPON GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-gray-200 hover:shadow-2xl transition"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold flex gap-2 items-center">
                <Tag className="text-indigo-600" /> {c.code}
              </h2>

              <span className="text-indigo-700 font-bold text-lg px-3 py-1 rounded-full bg-indigo-100">
                {c.discountType === "PERCENT"
                  ? `${c.discountValue}%`
                  : `₹${c.discountValue}`}
              </span>
            </div>

            <div className="mt-4 text-gray-700 leading-relaxed">
              <p className="flex items-center gap-2">
                <Percent size={16} className="text-indigo-500" />
                Discount:{" "}
                <strong>
                  {c.discountType === "PERCENT"
                    ? `${c.discountValue}%`
                    : `₹${c.discountValue}`}
                </strong>
              </p>

              <p className="flex items-center gap-2 mt-1">
                <Calendar size={16} className="text-green-600" />
                {c.validFrom} → {c.validTo}
              </p>

              <p className="mt-1 text-sm text-gray-600">
                Min Order: ₹{c.minOrderAmount || 0}
              </p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex gap-3 mt-5">
              <button
                className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition"
                onClick={() => {
                  setEditData(c);
                  setModalOpen(true);
                }}
              >
                <Pencil size={18} />
              </button>

              <button
                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                onClick={async () => {
                  if (window.confirm("Delete this coupon?")) {
                    await shopkeeperAPI.coupons.delete(c.id);
                    loadCoupons();
                  }
                }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <CouponModal
          editData={editData}
          close={() => setModalOpen(false)}
          refresh={loadCoupons}
        />
      )}
    </div>
  );
}

/* =====================================================================================
   MODAL — CREATE / EDIT COUPON
===================================================================================== */

function CouponModal({ close, refresh, editData }) {
  const isEdit = !!editData;

  const [data, setData] = useState({
    code: editData?.code || "",
    discountType: editData?.discountType || "FLAT",
    discountValue: editData?.discountValue || "",
    minOrderAmount: editData?.minOrderAmount || "",
    validFrom: editData?.validFrom || "",
    validTo: editData?.validTo || "",
  });

  const handleChange = (name, value) => {
    setData({ ...data, [name]: value });
  };

  const saveCoupon = async () => {
    const shopId = Number(localStorage.getItem("shopId"));
    const payload = { ...data, shopId };

    try {
      if (isEdit) {
        await shopkeeperAPI.coupons.update(editData.id, payload);
      } else {
        await shopkeeperAPI.coupons.create(payload);
      }
      refresh();
      close();
    } catch (err) {
      console.error("Coupon Save Error:", err);
      alert("Failed to save coupon");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-xl rounded-2xl p-8 shadow-2xl animate-fadeSlide border">

        <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
          {isEdit ? "Edit Coupon" : "Create New Coupon"}
        </h2>

        <div className="grid gap-4">
          <Input label="Coupon Code" value={data.code} onChange={(v) => handleChange("code", v)} />

          <div>
            <label className="block text-sm mb-1 text-gray-600">Discount Type</label>
            <select
              value={data.discountType}
              onChange={(e) => handleChange("discountType", e.target.value)}
              className="w-full p-3 border rounded-xl"
            >
              <option value="FLAT">Flat (₹)</option>
              <option value="PERCENT">Percentage (%)</option>
            </select>
          </div>

          <Input
            label="Discount Value"
            type="number"
            value={data.discountValue}
            onChange={(v) => handleChange("discountValue", v)}
          />

          <Input
            label="Minimum Order Amount"
            type="number"
            value={data.minOrderAmount}
            onChange={(v) => handleChange("minOrderAmount", v)}
          />

          <Input
            label="Valid From"
            type="date"
            value={data.validFrom}
            onChange={(v) => handleChange("validFrom", v)}
          />

          <Input
            label="Valid To"
            type="date"
            value={data.validTo}
            onChange={(v) => handleChange("validTo", v)}
          />
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <button onClick={close} className="px-4 py-2 bg-gray-200 rounded-xl hover:bg-gray-300">
            Cancel
          </button>
          <button onClick={saveCoupon} className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-lg">
            {isEdit ? "Save Changes" : "Create Coupon"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label className="block mb-1 text-sm text-gray-600">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3 border rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-400"
      />
    </div>
  );
}