import { useState, useRef } from "react";
import { Camera, Edit2, BookOpen, Mail, GraduationCap, Lock, Loader2, Check, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { Modal } from "@/components/Modal";
import { toast } from "@/components/Toast";
import { CLASS_LEVELS, DEFAULT_SUBJECTS, SUBJECT_COLORS } from "@/types";

interface ProfilePageProps {
  onSettings: () => void;
}

export function ProfilePage({ onSettings }: ProfilePageProps) {
  const { profile, user, updateProfile, signOut } = useAuth();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profile?.name || "");
  const [editClass, setEditClass] = useState(profile?.class_level || "");
  const [editSubjects, setEditSubjects] = useState<string[]>(profile?.subjects || []);
  const [customSubject, setCustomSubject] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (file: File) => {
    if (!user) return;
    setUploadingAvatar(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/profile/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file);
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
      await updateProfile({ avatar_url: urlData.publicUrl });
      toast("Profile photo updated!", "success");
    } catch {
      toast("Could not upload photo. Please try again.", "error");
    }
    setUploadingAvatar(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await updateProfile({
      name: editName.trim(),
      class_level: editClass || null,
      subjects: editSubjects,
    });
    setSaving(false);
    if (error) {
      toast("Could not save changes. Please try again.", "error");
    } else {
      setEditing(false);
      toast("Profile updated!", "success");
    }
  };

  const toggleSubject = (subject: string) => {
    setEditSubjects((prev) => (prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]));
  };

  const addCustomSubject = () => {
    const trimmed = customSubject.trim();
    if (trimmed && !editSubjects.includes(trimmed)) {
      setEditSubjects((prev) => [...prev, trimmed]);
      setCustomSubject("");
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

  if (!profile) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 pb-24 animate-fade-in">
      <div className="flex flex-col items-center mb-8">
        <div className="relative">
          <ProfileAvatar name={profile.name} avatarUrl={profile.avatar_url} size="xl" />
          <button
            onClick={() => avatarInputRef.current?.click()}
            className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-purple text-white flex items-center justify-center shadow-purple border-2 border-ivory"
            aria-label="Change profile photo"
          >
            {uploadingAvatar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
          </button>
          <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleAvatarUpload(e.target.files[0])} />
        </div>
        <h1 className="font-heading font-600 text-xl text-charcoal mt-3">{profile.name}</h1>
        <p className="text-sm text-charcoal-muted font-body">{profile.email}</p>
        {!editing && (
          <button onClick={() => setEditing(true)} className="mt-3 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-lighter text-purple font-body font-500 text-sm hover:bg-purple-light/30 transition-colors">
            <Edit2 className="w-3.5 h-3.5" /> Edit Profile
          </button>
        )}
      </div>

      {editing ? (
        <div className="space-y-5 animate-fade-in">
          <div>
            <label className="block text-sm font-body font-500 text-charcoal mb-1.5">Name</label>
            <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all" />
          </div>

          <div>
            <label className="block text-sm font-body font-500 text-charcoal mb-1.5">Class / Grade</label>
            <div className="grid grid-cols-3 gap-2">
              {CLASS_LEVELS.map((level) => (
                <button key={level} onClick={() => setEditClass(level)} className={`px-3 py-2 rounded-lg border font-body text-sm transition-all ${editClass === level ? "border-purple bg-purple-lighter text-purple font-500" : "border-charcoal/10 bg-white text-charcoal hover:border-purple/20"}`}>
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-body font-500 text-charcoal mb-1.5">Subjects</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {DEFAULT_SUBJECTS.map((subject) => (
                <button key={subject} onClick={() => toggleSubject(subject)} className={`px-3 py-1.5 rounded-full font-body text-sm border transition-all ${editSubjects.includes(subject) ? "border-purple bg-purple text-white font-500" : "border-charcoal/10 bg-white text-charcoal hover:border-purple/20"}`}>
                  {editSubjects.includes(subject) && <Check className="w-3 h-3 inline mr-1" />}
                  {subject}
                </button>
              ))}
              {editSubjects.filter((s) => !DEFAULT_SUBJECTS.includes(s)).map((subject) => (
                <button key={subject} onClick={() => toggleSubject(subject)} className="px-3 py-1.5 rounded-full font-body text-sm border border-purple bg-purple text-white font-500">
                  <Check className="w-3 h-3 inline mr-1" />
                  {subject}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" value={customSubject} onChange={(e) => setCustomSubject(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomSubject())} placeholder="Add custom subject" className="flex-1 px-3 py-2 rounded-lg bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple transition-all" />
              <button onClick={addCustomSubject} className="px-3 py-2 rounded-lg bg-purple-lighter text-purple"><Plus className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setEditing(false)} className="flex-1 py-2.5 bg-white border border-charcoal/10 text-charcoal rounded-xl font-body font-500 text-sm hover:border-charcoal/20 transition-colors">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <InfoRow icon={Mail} label="Email" value={profile.email} />
          <InfoRow icon={GraduationCap} label="Class / Grade" value={profile.class_level || "Not set"} />
          <div className="px-4 py-3 rounded-xl bg-white border border-charcoal/5">
            <div className="flex items-center gap-3 mb-2">
              <BookOpen className="w-4 h-4 text-charcoal-muted" />
              <span className="text-sm font-body font-500 text-charcoal">Subjects</span>
            </div>
            {profile.subjects && profile.subjects.length > 0 ? (
              <div className="flex flex-wrap gap-2 mt-2">
                {profile.subjects.map((subject, i) => (
                  <span key={subject} className="px-3 py-1 rounded-full text-xs font-body" style={{ backgroundColor: `${SUBJECT_COLORS[i % SUBJECT_COLORS.length]}15`, color: SUBJECT_COLORS[i % SUBJECT_COLORS.length] }}>{subject}</span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-charcoal-muted font-body">No subjects selected</p>
            )}
          </div>

          <button onClick={() => setShowPasswordModal(true)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-charcoal/5 hover:border-purple/20 transition-all text-left">
            <Lock className="w-4 h-4 text-charcoal-muted" />
            <span className="text-sm font-body font-500 text-charcoal">Change Password</span>
          </button>

          <button onClick={onSettings} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-charcoal/5 hover:border-purple/20 transition-all text-left">
            <SettingsIcon className="w-4 h-4 text-charcoal-muted" />
            <span className="text-sm font-body font-500 text-charcoal">Settings</span>
          </button>

          <button onClick={() => signOut()} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-50 text-red-500 font-body font-500 text-sm hover:bg-red-100 transition-colors">Log out</button>
        </div>
      )}

      <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Change Password">
        <div className="py-2 space-y-4">
          <div>
            <label className="block text-sm font-body font-500 text-charcoal mb-1.5">New password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 6 characters" className="w-full px-4 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-body font-500 text-charcoal mb-1.5">Confirm new password</label>
            <input type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} placeholder="Re-enter password" className="w-full px-4 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all" />
          </div>
          <button onClick={handleChangePassword} disabled={changingPassword} className="w-full py-3 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {changingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
            {changingPassword ? "Changing..." : "Change Password"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-charcoal/5">
      <Icon className="w-4 h-4 text-charcoal-muted flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-charcoal-muted font-body">{label}</p>
        <p className="text-sm text-charcoal font-body font-500 truncate">{value}</p>
      </div>
    </div>
  );
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
