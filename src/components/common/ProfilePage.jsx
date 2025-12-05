import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { User, Mail, Phone, ShieldCheck } from "lucide-react";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await api.get("/auth/me");
      setProfile(res.data.data);
    } catch (err) {
      console.error("Profile Error:", err);
    }
    setLoading(false);
  };

  if (loading) return <div className="p-6">Loading profile...</div>;
  if (!profile) return <div className="p-6 text-red-600">Failed to load profile</div>;

  const safeProfile = {
    fullName: profile.fullName,
    username: profile.username,
    email: profile.email,
    phone: profile.phone,
    role: profile.role,
  };

  return (
    <div className="max-w-3xl mx-auto p-6 animate-fadeSlide">

      <h1 className="text-4xl font-bold mb-6 tracking-tight">
        My Profile
      </h1>

      {/* MAIN CARD */}
      <div className="
        bg-white/80 backdrop-blur-2xl shadow-2xl rounded-3xl p-10 
        border border-white/30 transition-all duration-300
      ">

        {/* HEADER SECTION */}
        <div className="flex items-center gap-7 mb-10">
          
          {/* AVATAR */}
          <div
            className="
              w-24 h-24 rounded-2xl bg-gradient-to-br 
              from-indigo-600 to-purple-600 shadow-xl 
              flex items-center justify-center text-white 
              text-4xl font-bold
            "
          >
            {safeProfile.fullName?.charAt(0) || safeProfile.username?.charAt(0)}
          </div>

          {/* INFO */}
          <div>
            <h2 className="text-3xl font-semibold text-gray-900">
              {safeProfile.fullName || "Unnamed User"}
            </h2>
            <p className="text-gray-500 text-lg">@{safeProfile.username}</p>

            {/* ROLE BADGE */}
            <span
              className="
                inline-flex items-center gap-2 mt-3 px-3 py-1 
                bg-indigo-100 text-indigo-700 rounded-full 
                text-sm font-medium shadow-sm
              "
            >
              <ShieldCheck size={16} />
              {safeProfile.role}
            </span>
          </div>
        </div>

        {/* DETAILS SECTION */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">

          <ProfileField
            label="Full Name"
            icon={<User size={18} />}
            value={safeProfile.fullName || "Not provided"}
          />

          <ProfileField
            label="Email Address"
            icon={<Mail size={18} />}
            value={safeProfile.email}
          />

          <ProfileField
            label="Phone Number"
            icon={<Phone size={18} />}
            value={safeProfile.phone || "Not provided"}
          />

          <ProfileField
            label="Account Role"
            icon={<ShieldCheck size={18} />}
            value={safeProfile.role}
          />

        </div>

        {/* EDIT BUTTON */}
        <div className="mt-12 text-right">
          <button
            className="
              px-7 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 
              text-white rounded-xl font-semibold shadow-lg hover:shadow-2xl 
              transition-all hover:scale-105 active:scale-95
            "
            onClick={() => alert("Edit Profile Coming Soon")}
          >
            Edit Profile
          </button>
        </div>

      </div>
    </div>
  );
}

/* FIELD COMPONENT */
function ProfileField({ label, value, icon }) {
  return (
    <div className="
      flex items-start gap-4 bg-gray-50 border border-gray-200 
      rounded-2xl p-5 shadow-sm hover:shadow-md transition
    ">
      <div className="text-indigo-600">{icon}</div>
      <div>
        <p className="text-xs uppercase text-gray-500 tracking-wide">{label}</p>
        <p className="text-gray-900 mt-1 text-lg font-semibold">{value}</p>
      </div>
    </div>
  );
}
