import { useState, useEffect, useRef } from "react";
import { User, Mail, Phone, Calendar, MapPin, Camera, Loader2, Save, Flag } from "lucide-react";
import { countries } from "../../lib/countries";
import { supabase } from "../../lib/supabaseClient";

const inputClass = "w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0f3b7f] focus:border-[#0f3b7f] outline-none transition-all";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const avatarInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    try {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) return;

      setProfile(JSON.parse(storedUser));
    } catch (err) {
      setError("Failed to load profile.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (file.size > 5 * 1024 * 1024) {
      setError("Avatar must be smaller than 5MB.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    setUploadingAvatar(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const ext = file.name.split(".").pop();
      const filePath = `${user.id}/avatar.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true, contentType: file.type });

      if (uploadErr) throw uploadErr;

      const { data: { publicUrl } } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const { error: updateErr } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", user.id);

      if (updateErr) throw updateErr;

      setProfile((prev) => ({ ...prev, avatar_url: publicUrl }));
      setMessage("Avatar updated successfully!");
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      // If storage bucket doesn't exist, still show a friendly message
      if (err.message?.includes("Bucket") || err.message?.includes("bucket")) {
        setError("Avatar storage is not configured. Contact support.");
      } else {
        setError(err.message || "Failed to upload avatar.");
      }
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          first_name: profile.first_name,
          last_name: profile.last_name,
          phone: profile.phone,
          date_of_birth: profile.date_of_birth,
          full_name: `${profile.first_name} ${profile.last_name}`
        })
        .eq("id", profile.id);

      if (error) throw error;
      setMessage("Profile updated successfully!");
      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to update profile.");
      console.error("Update error:", err);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0f3b7f]" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Header/Cover */}
        <div className="h-32 bg-gradient-to-r from-[#0f3b7f] to-blue-600"></div>

        <div className="px-8 pb-8">
          {/* Avatar Section */}
          <div className="relative -mt-12 mb-8 flex flex-col md:flex-row md:items-end gap-6">
            <div className="relative inline-block">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-white p-1.5 shadow-xl">
                <div className="w-full h-full rounded-2xl bg-blue-50 flex items-center justify-center overflow-hidden">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-[#0f3b7f]/40" />
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploadingAvatar}
                title="Upload profile picture"
                className="absolute bottom-2 right-2 p-2 bg-[#0f3b7f] text-white rounded-xl shadow-lg hover:bg-blue-900 transition-all border-2 border-white disabled:opacity-70"
              >
                {uploadingAvatar ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                {profile?.first_name || profile?.last_name
                  ? `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim()
                  : "Student Name"}
              </h1>
              <p className="text-slate-500 font-medium">Student Portal</p>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-2xl text-sm border border-red-100">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-2xl text-sm border border-emerald-100">
              {message}
            </div>
          )}

          <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <User className="w-4 h-4" /> First Name
              </label>
              <input
                className={inputClass}
                value={profile?.first_name || ""}
                onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                placeholder="John"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <User className="w-4 h-4" /> Last Name
              </label>
              <input
                className={inputClass}
                value={profile?.last_name || ""}
                onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                placeholder="Doe"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Mail className="w-4 h-4" /> Email Address
              </label>
              <input
                className={inputClass}
                value={profile?.email || ""}
                disabled
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Phone className="w-4 h-4" /> Phone Number
              </label>
              <input
                className={inputClass}
                value={profile?.phone || ""}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="+1 555 000 0000"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Date of Birth
              </label>
              <input
                className={inputClass}
                type="date"
                value={profile?.date_of_birth || ""}
                onChange={(e) => setProfile({ ...profile, date_of_birth: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Preferred Locale
              </label>
              <select
                className={inputClass}
                value={profile?.preferred_locale || "en"}
                onChange={(e) => setProfile({ ...profile, preferred_locale: e.target.value })}
              >
                <option value="en">English</option>
                <option value="fr">French</option>
                <option value="ar">Arabic</option>
              </select>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Flag className="w-4 h-4" /> Nationality
              </label>
              <select
                className={inputClass}
                value={profile?.nationality || ""}
                onChange={(e) => setProfile({ ...profile, nationality: e.target.value })}
              >
                <option value="">Select Nationality</option>
                {countries.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0f3b7f] text-white font-bold rounded-xl shadow-lg hover:bg-blue-900 disabled:opacity-60 transition-all"
              >
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
