"use client";

import React, { useState } from "react";
import { z } from "zod";
import { FileText, Mail, MapPin, Phone, User } from "lucide-react";
import { toUserMessage } from "@/lib/api/errors";
import { validateForm } from "@/lib/validation/field-errors";
import { profileFormSchema } from "@/lib/validation/forms";
import { requiredEmailRule } from "@/lib/validation/rules";
import { useAuth, type UserProfile } from "../AuthContext";
import DrawerNotice from "./DrawerNotice";
import DrawerSubmitButton from "./DrawerSubmitButton";
import EmailChangeCodeForm from "./EmailChangeCodeForm";
import { ProfileInputField, ProfileTextAreaField } from "./ProfileInputField";
import { useNotice } from "./useNotice";

const NOTICE_HIDE_AFTER_MS = 3000;

const drawerProfileSchema = z.intersection(profileFormSchema, z.object({ email: requiredEmailRule }));

const isSameEmail = (first: string, second: string): boolean =>
  first.trim().toLowerCase() === second.trim().toLowerCase();

const PHONE_WITH_CODE_PATTERN = /^(\+\d{1,4})\s+(.+)$/;

const joinPhone = (countryCode: string, phoneNumber: string): string =>
  phoneNumber ? `${countryCode} ${phoneNumber}` : "";

const splitPhone = (value: string, fallbackCountryCode: string) => {
  const match = PHONE_WITH_CODE_PATTERN.exec(value.trim());
  const countryCode = match?.[1] ?? fallbackCountryCode;
  const digits = (match?.[2] ?? value).replace(/\D/g, "");
  return { countryCode, phone: digits };
};

export default function ProfileInfoForm({ user }: { user: UserProfile }) {
  const { updateProfile, requestEmailChange } = useAuth();
  const { notice, showNotice, clearNotice } = useNotice();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(joinPhone(user.phoneCountryCode, user.phoneNumber));
  const [location, setLocation] = useState(user.location ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const startEmailChange = async (newEmail: string) => {
    const emailChange = await requestEmailChange(newEmail);
    if (!emailChange.success) {
      showNotice({ tone: "error", message: emailChange.error ?? "We couldn't send a code to that email address." });
      return;
    }
    setPendingEmail(newEmail);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearNotice();
    const validation = validateForm(drawerProfileSchema, {
      name,
      email,
      ...splitPhone(phone, user.phoneCountryCode),
      location,
      bio,
    });
    if (!validation.success) {
      showNotice({ tone: "error", message: Object.values(validation.errors)[0] ?? "Please check your details." });
      return;
    }
    const { data } = validation;
    setIsSaving(true);
    try {
      await updateProfile({
        name: data.name,
        phoneCountryCode: data.countryCode,
        phoneNumber: data.phone,
        location: data.location,
        bio: data.bio,
      });
      if (isSameEmail(data.email, user.email)) {
        showNotice({ tone: "success", message: "Personal profile details saved successfully!" }, NOTICE_HIDE_AFTER_MS);
      } else {
        await startEmailChange(data.email);
      }
    } catch (error: unknown) {
      showNotice({ tone: "error", message: toUserMessage(error) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleEmailConfirmed = () => {
    setPendingEmail(null);
    showNotice({ tone: "success", message: "Your email address has been updated." }, NOTICE_HIDE_AFTER_MS);
  };

  if (pendingEmail) {
    return (
      <EmailChangeCodeForm
        newEmail={pendingEmail}
        onConfirmed={handleEmailConfirmed}
        onEdit={() => setPendingEmail(null)}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 animate-in fade-in duration-200">
      {notice && <DrawerNotice tone={notice.tone} message={notice.message} />}

      <ProfileInputField
        id="profile-name"
        label="Full Name"
        icon={User}
        type="text"
        required
        autoComplete="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Enter full name"
      />

      <ProfileInputField
        id="profile-email"
        label="Email Address"
        icon={Mail}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Enter email address"
      />

      <ProfileInputField
        id="profile-phone"
        label="Phone Number"
        icon={Phone}
        type="tel"
        required
        autoComplete="tel-national"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        placeholder="Enter phone number"
      />

      <ProfileInputField
        id="profile-location"
        label="City / Location"
        icon={MapPin}
        type="text"
        autoComplete="address-level2"
        value={location}
        onChange={(event) => setLocation(event.target.value)}
        placeholder="e.g. Kolkata, West Bengal"
      />

      <ProfileTextAreaField
        id="profile-bio"
        label="Travel Preferences / Bio"
        icon={FileText}
        rows={2}
        value={bio}
        onChange={(event) => setBio(event.target.value)}
        placeholder="Add personal travel preferences or bio notes"
      />

      <DrawerSubmitButton label={isSaving ? "Saving Profile..." : "Save Profile Changes"} isBusy={isSaving} />
    </form>
  );
}
