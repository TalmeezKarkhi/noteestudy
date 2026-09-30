import { useState, useRef } from "react";
import { Moon, Type, Bell, Globe, ChevronLeft, Loader2, Check, AlertCircle, Camera } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { Modal } from "@/components/Modal";
import { toast } from "@/components/Toast";
import { CLASS_LEVELS } from "@/types";

const LANGUAGES = ["English", "Hindi", "Arabic", "French", "Spanish", "German"];

interface SettingsPageProps {
  onBack: () => void;
}

export function SettingsPage({ onBack }: SettingsPageProps) {
  const { settings, updateSettings, saveState } = useSettings();
  const { profile, user, updateProfile, signOut } = useAuth();

  // Profile editing state
  const [editName, setEditName] = useState(profile?.name || "");
  const [editClass, setEditClass] = useState(profile?.class_level || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Password state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Logout confirm
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleAvatarUpload = async (file: File) => {
    if (!user) return;
    setUploadingAvatar(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/profile/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file);
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
      const { error: updateError } = await updateProfile({ avatar_url: urlData.publicUrl });
      if (updateError) throw new Error(updateError);
      toast("Profile photo updated!", "success");
    } catch {
      toast("Could not upload photo. Please try again.", "error");
    }
    setUploadingAvatar(false);
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    const { error } = await updateProfile({
      name: editName.trim(),
      class_level: editClass || null,
    });
    setSavingProfile(false);
    if (error) {
      toast("Could not save changes. Please try again.", "error");
    } else {
      toast("Profile updated!", "success");
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast("Password must be at least 6 characters.", "error");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast("Passwords do not match.", "error");
      return;
    }
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPassword(false);
    if (error) {
      toast("Could not change password. Please try again.", "error");
    } else {
      setShowPasswordModal(false);
      setNewPassword("");
      setConfirmNewPassword("");
      toast("Password changed successfully!", "success");
    }
  };

  const handleToggle = async (key: "dark_mode" | "larger_text" | "notifications", value: boolean) => {
    const { error } = await updateSettings({ [key]: !value });
    if (error) {
      toast("Couldn't save setting. Please try again.", "error");
    }
  };

  if (!profile) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 pb-24 animate-fade-in">
      <button onClick={onBack} className="flex items-center gap-1 text-charcoal-muted font-body text-sm hover:text-charcoal transition-colors mb-4">
        <ChevronLeft className="w-5 h-5" /> Back
      </button>

      <h1 className="font-heading font-600 text-2xl text-charcoal mb-6">Settings</h1>

      {/* Profile Section */}
      <SettingsSection title="Profile">
        <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-white border border-charcoal/5">
          <div className="relative flex-shrink-0">
            <ProfileAvatar name={profile.name} avatarUrl={profile.avatar_url} size="md" />
            <button
              onClick={() => avatarInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-purple text-white flex items-center justify-center shadow-purple border-2 border-white"
              aria-label="Change profile photo"
            >
              {uploadingAvatar ? <Loader2 className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
            </button>
            <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleAvatarUpload(e.target.files[0])} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-body font-500 text-charcoal truncate">{profile.name}</p>
            <p className="text-xs text-charcoal-muted font-body truncate">{profile.email}</p>
          </div>
        </div>

        <div className="px-4 py-3 rounded-xl bg-white border border-charcoal/5 space-y-3">
          <div>
            <label className="block text-xs font-body font-500 text-charcoal-muted mb-1">Name</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-ivory border border-charcoal/10 text-charcoal font-body text-sm focus:outline-none focus:border-purple transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-body font-500 text-charcoal-muted mb-2">Class / Grade</label>
            <div className="grid grid-cols-3 gap-1.5">
              {CLASS_LEVELS.map((level) => (
                <button
                  key={level}
                  onClick={() => setEditClass(level)}
                  className={`px-2 py-1.5 rounded-lg border font-body text-xs transition-all ${
                    editClass === level
                      ? "border-purple bg-purple-lighter text-purple font-500"
                      : "border-charcoal/10 bg-white text-charcoal hover:border-purple/20"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handleSaveProfile}
            disabled={savingProfile}
            className="w-full py-2 bg-purple text-white rounded-lg font-body font-500 text-sm hover:bg-purple-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </SettingsSection>

      {/* Appearance Section */}
      <SettingsSection title="Appearance">
        <SettingToggle
          icon={Moon}
          title="Dark mode"
          description="Use a darker theme for night studying."
          value={settings.dark_mode}
          onChange={() => handleToggle("dark_mode", settings.dark_mode)}
          saveState={saveState}
        />
        <SettingToggle
          icon={Type}
          title="Larger text"
          description="Increase font size for easier reading."
          value={settings.larger_text}
          onChange={() => handleToggle("larger_text", settings.larger_text)}
          saveState={saveState}
        />
      </SettingsSection>

      {/* Notifications Section */}
      <SettingsSection title="Notifications">
        <SettingToggle
          icon={Bell}
          title="Study reminders"
          description="Get reminded about your study notes."
          value={settings.notifications}
          onChange={() => handleToggle("notifications", settings.notifications)}
          saveState={saveState}
        />
      </SettingsSection>

      {/* Language Section */}
      <SettingsSection title="Language">
        <div className="px-4 py-3 rounded-xl bg-white border border-charcoal/5">
          <div className="flex items-center gap-3 mb-3">
            <Globe className="w-4 h-4 text-charcoal-muted flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-body font-500 text-charcoal">Language</p>
              <p className="text-xs text-charcoal-muted font-body">Choose your preferred language</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                onClick={() => updateSettings({ language: lang })}
                className={`px-3 py-1.5 rounded-full font-body text-sm border transition-all ${
                  settings.language === lang
                    ? "border-purple bg-purple-lighter text-purple font-500"
                    : "border-charcoal/10 bg-white text-charcoal hover:border-purple/20"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </SettingsSection>

      {/* Security Section */}
      <SettingsSection title="Security">
        <button
          onClick={() => setShowPasswordModal(true)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-charcoal/5 hover:border-purple/20 transition-all text-left"
        >
          <div className="flex items-center gap-3">
            <LockIcon className="w-4 h-4 text-charcoal-muted" />
            <div>
              <p className="text-sm font-body font-500 text-charcoal">Change Password</p>
              <p className="text-xs text-charcoal-muted font-body">Update your account password</p>
            </div>
          </div>
          <ChevronLeft className="w-4 h-4 text-charcoal-muted rotate-180" />
        </button>
      </SettingsSection>

      {/* Account Section */}
      <SettingsSection title="Account">
        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-50 text-red-500 font-body font-500 text-sm hover:bg-red-100 transition-colors"
        >
          Log out
        </button>
      </SettingsSection>

      <p className="text-xs text-charcoal-muted font-body text-center mt-8">Notee v1.0 · Made with care for students</p>

      {/* Password Modal */}
      <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Change Password">
        <div className="py-2 space-y-4">
          <div>
            <label className="block text-sm font-body font-500 text-charcoal mb-1.5">New password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-4 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-body font-500 text-charcoal mb-1.5">Confirm new password</label>
            <input
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Re-enter password"
              className="w-full px-4 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all"
            />
          </div>
          <button
            onClick={handleChangePassword}
            disabled={changingPassword}
            className="w-full py-3 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {changingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
            {changingPassword ? "Changing..." : "Change Password"}
          </button>
        </div>
      </Modal>

      {/* Logout Confirmation */}
      <Modal isOpen={showLogoutConfirm} onClose={() => setShowLogoutConfirm(false)} title="Log out?" showClose={false}>
        <div className="py-2">
          <p className="text-sm text-charcoal-muted font-body mb-6">
            You'll need to sign in again to access your study notes.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowLogoutConfirm(false)}
              className="flex-1 py-2.5 bg-white border border-charcoal/10 text-charcoal rounded-xl font-body font-500 text-sm hover:border-charcoal/20 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setShowLogoutConfirm(false);
                signOut();
              }}
              className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-body font-500 text-sm hover:bg-red-600 transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h2 className="font-heading font-600 text-sm text-charcoal-muted uppercase tracking-wide mb-3 px-1">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

type SaveState = "idle" | "saving" | "saved" | "error";

function SettingToggle({
  icon: Icon,
  title,
  description,
  value,
  onChange,
  saveState,
}: {
  icon: typeof Moon;
  title: string;
  description: string;
  value: boolean;
  onChange: () => void;
  saveState: SaveState;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-charcoal/5">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <Icon className="w-4 h-4 text-charcoal-muted flex-shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-body font-500 text-charcoal">{title}</p>
          <p className="text-xs text-charcoal-muted font-body">{description}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {saveState === "saving" && <Loader2 className="w-3.5 h-3.5 animate-spin text-charcoal-muted" />}
        {saveState === "saved" && <Check className="w-3.5 h-3.5 text-green-500" />}
        {saveState === "error" && <AlertCircle className="w-3.5 h-3.5 text-red-500" />}
        <button
          onClick={onChange}
          className={`relative w-11 h-6 rounded-full transition-colors ${value ? "bg-purple" : "bg-charcoal/10"}`}
          aria-label={title}
          role="switch"
          aria-checked={value}
        >
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${value ? "translate-x-5" : ""}`} />
        </button>
      </div>
    </div>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
