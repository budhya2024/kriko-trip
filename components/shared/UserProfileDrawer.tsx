"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Camera, Loader2, LogOut, Trash2, X } from "lucide-react";
import { deleteMyAvatar, uploadMyAvatar } from "@/lib/api/customer";
import { useAuth } from "./AuthContext";
import { BookingsPanel, DrawerNotice, ProfileInfoForm, useNotice } from "./profile-drawer";
import { useScrollLock } from "./useScrollLock";

type DrawerTabKey = "profile" | "trips";

const DRAWER_TABS: ReadonlyArray<{ key: DrawerTabKey; label: string }> = [
  { key: "profile", label: "Profile Info" },
  { key: "trips", label: "Bookings" },
];

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AVATAR_SUCCESS_HIDE_AFTER_MS = 2500;
const AVATAR_ERROR_HIDE_AFTER_MS = 3000;
const PHOTO_NOTICE_CLASS = "px-3.5 py-2.5 duration-200";

const avatarFileProblem = (file: File): string | null => {
  if (file.size > AVATAR_MAX_BYTES) return "Image must be smaller than 5MB";
  if (!AVATAR_TYPES.includes(file.type)) return "Please select a JPEG, PNG, or WebP image";
  return null;
};

export default function UserProfileDrawer() {
  const { user, isLoggedIn, isProfileDrawerOpen, closeProfileDrawer, logout, updateAvatar } = useAuth();

  useScrollLock(isProfileDrawerOpen);

  const [activeTab, setActiveTab] = useState<DrawerTabKey>("profile");
  const [openCount, setOpenCount] = useState(0);
  const [wasOpen, setWasOpen] = useState(false);
  if (wasOpen !== isProfileDrawerOpen) {
    setWasOpen(isProfileDrawerOpen);
    if (isProfileDrawerOpen) setOpenCount(openCount + 1);
  }

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const { notice: photoNotice, showNotice: showPhotoNotice } = useNotice();

  const showPhotoError = (message: string) =>
    showPhotoNotice({ tone: "error", message }, AVATAR_ERROR_HIDE_AFTER_MS);

  const showPhotoSuccess = (message: string) =>
    showPhotoNotice({ tone: "success", message }, AVATAR_SUCCESS_HIDE_AFTER_MS);

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = avatarFileProblem(file);
    if (problem) {
      showPhotoError(problem);
      return;
    }
    setIsUpdatingAvatar(true);
    try {
      const { avatarUrl } = await uploadMyAvatar(file);
      updateAvatar(avatarUrl);
      showPhotoSuccess("Profile photo updated successfully!");
    } catch {
      showPhotoError("Failed to upload avatar. Please try again.");
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  const handleRemovePhoto = async () => {
    setIsUpdatingAvatar(true);
    try {
      await deleteMyAvatar();
      updateAvatar("");
      showPhotoSuccess("Profile photo removed. Initial letter is now shown.");
    } catch {
      showPhotoError("Failed to remove avatar. Please try again.");
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  if (!isLoggedIn || !user) return null;

  const initialLetter = user.name ? user.name.trim().charAt(0).toUpperCase() : "U";

  return (
    <div
      className={`fixed inset-0 z-[160] transition-opacity duration-300 ease-in-out ${
        isProfileDrawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        className={`fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity duration-300 ease-in-out ${
          isProfileDrawerOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={closeProfileDrawer}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div
          className={`w-screen max-w-full sm:max-w-[460px] bg-[#F8FAFC] border-l-0 sm:border-l border-gray-200 flex flex-col shadow-2xl transition-transform duration-300 ease-out ${
            isProfileDrawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
            <div>
              <h2 className="text-base font-bold text-gray-900 tracking-tight">Account &amp; Profile</h2>
              <p className="text-xs text-gray-500">Manage your personal info, bookings &amp; preferences</p>
            </div>
            <button
              type="button"
              onClick={closeProfileDrawer}
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-900 flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 bg-[#F8FAFC]">
            <div className="p-4 rounded-lg bg-[#0F172A] text-white relative">
              <div className="flex items-center gap-3.5">
                <div className="relative shrink-0">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-[#1E293B] relative flex items-center justify-center">
                    {user.avatar ? (
                      <Image src={user.avatar} alt={user.name} fill sizes="64px" className="object-cover" />
                    ) : (
                      <span className="text-2xl font-bold text-white select-none">{initialLetter}</span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isUpdatingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#1877F2] hover:bg-blue-600 text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                    title="Upload profile photo"
                    aria-label="Upload profile photo"
                  >
                    {isUpdatingAvatar ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Camera className="w-3 h-3 stroke-[2.2]" />
                    )}
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={AVATAR_TYPES.join(",")}
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-white truncate">{user.name}</h3>
                  </div>
                  <p className="text-xs text-gray-300 truncate mt-0.5 font-normal">{user.email}</p>
                  <p className="text-xs text-gray-400 truncate font-normal">{user.phone}</p>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-300">
                <button
                  type="button"
                  disabled={isUpdatingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Change Photo</span>
                </button>
                {user.avatar && (
                  <button
                    type="button"
                    disabled={isUpdatingAvatar}
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Use Letter Avatar</span>
                  </button>
                )}
              </div>
            </div>

            {photoNotice && (
              <DrawerNotice tone={photoNotice.tone} message={photoNotice.message} className={PHOTO_NOTICE_CLASS} />
            )}

            <div className="flex items-center border-b border-gray-200">
              {DRAWER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative pb-3 pt-1 px-4 text-xs sm:text-[13px] font-semibold transition-all duration-200 cursor-pointer outline-none focus:outline-none ${
                    activeTab === tab.key ? "text-[#1877F2]" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <span>{tab.label}</span>
                  {activeTab === tab.key && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#1877F2] rounded-full transition-all duration-300" />
                  )}
                </button>
              ))}
            </div>

            {activeTab === "profile" ? (
              <ProfileInfoForm key={openCount} user={user} />
            ) : (
              <BookingsPanel key={openCount} />
            )}
          </div>

          <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between shrink-0">
            <div className="min-w-0 pr-2">
              <span className="text-xs font-medium text-gray-700 truncate block">{user.name}</span>
              <span className="text-[11px] text-gray-400 truncate block">{user.email}</span>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer shrink-0 outline-none focus:outline-none"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
