import { useState, useCallback, useEffect, useRef } from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { supabase } from "@/lib/supabase";
import { toast, ToastContainer } from "@/components/Toast";
import { Logo } from "@/components/Logo";
import { Header } from "@/components/Header";
import { FloatingAddButton } from "@/components/FloatingAddButton";
import { MenuDrawer, type NavPage as DrawerPage } from "@/components/MenuDrawer";
import { UploadModal } from "@/components/UploadModal";
import { Footer } from "@/components/Footer";

import { Login } from "@/pages/auth/Login";
import { Signup } from "@/pages/auth/Signup";
import { Onboarding } from "@/pages/auth/Onboarding";
import { Dashboard } from "@/pages/Dashboard";
import { SubjectsPage } from "@/pages/SubjectsPage";
import { FavouritesPage } from "@/pages/FavouritesPage";
import { SearchPage } from "@/pages/SearchPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { SettingsPage } from "@/pages/SettingsPage";
import { NoteDetail } from "@/pages/NoteDetail";

import { useSubjects } from "@/hooks/useData";
import type { NoteWithRelations, SummaryContent } from "@/types";

type AuthScreen = "login" | "signup";
type View = "dashboard" | "subjects" | "subject-detail" | "favourites" | "profile" | "settings" | "note-detail";

interface HistoryEntry {
  view: View;
  selectedNote: NoteWithRelations | null;
  selectedSubjectId: string | null;
  searchOpen: boolean;
}

function AppContent() {
  const { session, user, profile, loading, signOut, refreshProfile } = useAuth();
  const { subjects } = useSubjects();

  const [authScreen, setAuthScreen] = useState<AuthScreen>("login");
  const [currentPage, setCurrentPage] = useState<DrawerPage | "home">("home");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<NoteWithRelations | null>(null);
  const [view, setView] = useState<View>("dashboard");

  const historyStack = useRef<HistoryEntry[]>([]);
  const isNavigatingBack = useRef(false);

  const pushHistory = useCallback(() => {
    historyStack.current.push({
      view,
      selectedNote,
      selectedSubjectId,
      searchOpen,
    });
  }, [view, selectedNote, selectedSubjectId, searchOpen]);

  const navigateTo = useCallback(
    (newView: View, note: NoteWithRelations | null = null, subjectId: string | null = null) => {
      pushHistory();
      setView(newView);
      setSelectedNote(note);
      setSelectedSubjectId(subjectId);
    },
    [pushHistory]
  );

  const goBack = useCallback(() => {
    const prev = historyStack.current.pop();
    if (prev) {
      isNavigatingBack.current = true;
      setView(prev.view);
      setSelectedNote(prev.selectedNote);
      setSelectedSubjectId(prev.selectedSubjectId);
      setSearchOpen(prev.searchOpen);
    } else {
      window.history.back();
    }
  }, []);

  useEffect(() => {
    if (isNavigatingBack.current) {
      isNavigatingBack.current = false;
      return;
    }
    const handlePopState = () => {
      const prev = historyStack.current.pop();
      if (prev) {
        isNavigatingBack.current = true;
        setView(prev.view);
        setSelectedNote(prev.selectedNote);
        setSelectedSubjectId(prev.selectedSubjectId);
        setSearchOpen(prev.searchOpen);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleSummaryGenerated = useCallback(
    async (summary: SummaryContent, imagePath: string) => {
      const { data, error } = await supabase
        .from("notes")
        .insert({
          title: summary.title || "Untitled Note",
          source_image_url: imagePath,
          summary_content: summary,
        })
        .select(`
          *,
          subjects ( id, name, color, user_id, created_at ),
          lessons ( id, name, user_id, subject_id, created_at )
        `)
        .single();

      if (error) {
        toast("Could not save your note. Please try again.", "error");
      } else {
        toast("Your study note is ready!", "success");
        const newNote = data as NoteWithRelations;
        navigateTo("note-detail", newNote, null);
      }
    },
    [navigateTo]
  );

  const handleToggleFavourite = useCallback(async (noteId: string) => {
    const { data: existing } = await supabase.from("favourites").select("id").eq("note_id", noteId).maybeSingle();
    if (existing) {
      await supabase.from("favourites").delete().eq("note_id", noteId);
      setSelectedNote((prev) => (prev ? { ...prev, is_favourite: false } : null));
    } else {
      await supabase.from("favourites").insert({ note_id: noteId });
      setSelectedNote((prev) => (prev ? { ...prev, is_favourite: true } : null));
    }
  }, []);

  const handleDeleteNote = useCallback(async (noteId: string) => {
    const note = selectedNote;
    if (note?.source_image_url) {
      await supabase.storage.from("note-images").remove([note.source_image_url]);
    }
    await supabase.from("notes").delete().eq("id", noteId);
    toast("Note deleted.", "info");
  }, [selectedNote]);

  const handleUpdateNote = useCallback((noteId: string, updates: { summary_content: SummaryContent; title: string }) => {
    supabase.from("notes").update(updates).eq("id", noteId).then(() => {
      setSelectedNote((prev) => (prev ? { ...prev, ...updates } : null));
    });
  }, []);

  const handleOrganizeNote = useCallback(async (noteId: string, subjectId: string | null, lessonId: string | null) => {
    const subject = subjects.find((s) => s.id === subjectId) || null;
    let lesson: { id: string; name: string } | null = null;
    if (lessonId) {
      const { data } = await supabase.from("lessons").select("id, name").eq("id", lessonId).maybeSingle();
      lesson = data as { id: string; name: string } | null;
    }
    setSelectedNote((prev) => prev ? {
      ...prev,
      subject_id: subjectId,
      lesson_id: lessonId,
      subjects: subject ?? undefined,
      lessons: (lesson as NoteWithRelations["lessons"]) ?? undefined,
    } : null);
  }, [subjects]);

  const handleNavigate = (page: DrawerPage) => {
    setSelectedSubjectId(null);
    setSelectedNote(null);
    if (page === "subjects") navigateTo("subjects");
    else if (page === "favourites") navigateTo("favourites");
    else if (page === "profile") navigateTo("profile");
    else if (page === "settings") navigateTo("settings");
  };

  const handleLogoClick = () => {
    historyStack.current = [];
    setView("dashboard");
    setSelectedNote(null);
    setSelectedSubjectId(null);
    setSearchOpen(false);
    setCurrentPage("home");
  };

  const handleSubjectClick = (subjectId: string) => {
    navigateTo("subject-detail", null, subjectId);
    setCurrentPage("subjects");
  };

  const handleNoteClick = (note: NoteWithRelations) => {
    navigateTo("note-detail", note, selectedSubjectId);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-ivory safe-top">
        <div className="animate-bounce-soft mb-4">
          <Logo variant="symbol" symbolClassName="w-16 h-16" />
        </div>
        <p className="font-heading font-600 text-lg text-charcoal dark:text-ivory">Notee</p>
        <p className="text-sm text-charcoal-muted font-body mt-1">Loading your study space...</p>
      </div>
    );
  }

  if (!session || !user) {
    return (
      <>
        {authScreen === "login" ? (
          <Login onSwitchToSignup={() => setAuthScreen("signup")} onForgotPassword={() => toast("Password reset is not available yet. Please contact support.", "info")} />
        ) : (
          <Signup onSwitchToLogin={() => setAuthScreen("login")} />
        )}
        <ToastContainer />
      </>
    );
  }

  if (profile && !profile.onboarding_completed) {
    return (
      <>
        <Onboarding onComplete={() => refreshProfile()} />
        <ToastContainer />
      </>
    );
  }

  if (searchOpen) {
    return (
      <>
        <SearchPage
          onBack={() => setSearchOpen(false)}
          onNoteClick={(note: NoteWithRelations) => {
            setSearchOpen(false);
            handleNoteClick(note);
          }}
          onSubjectClick={(subjectId: string) => {
            setSearchOpen(false);
            handleSubjectClick(subjectId);
          }}
        />
        <ToastContainer />
      </>
    );
  }

  if (view === "note-detail" && selectedNote) {
    return (
      <div className="min-h-screen bg-ivory">
        <NoteDetail
          note={selectedNote}
          onBack={() => {
            goBack();
          }}
          onToggleFavourite={handleToggleFavourite}
          onDelete={handleDeleteNote}
          onUpdate={handleUpdateNote}
          onOrganize={handleOrganizeNote}
        />
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory flex flex-col">
      <Header onOpenMenu={() => setDrawerOpen(true)} onOpenSearch={() => setSearchOpen(true)} onLogoClick={handleLogoClick} />

      <main className="flex-1">
        {view === "dashboard" && (
          <Dashboard
            onNavigate={handleNavigate}
            onSubjectClick={handleSubjectClick}
            onNoteClick={handleNoteClick}
            onAddSubject={() => navigateTo("subjects")}
          />
        )}

        {view === "subjects" && (
          <SubjectsPage onNoteClick={handleNoteClick} />
        )}

        {view === "subject-detail" && (
          <SubjectsPage onNoteClick={handleNoteClick} onBack={() => goBack()} />
        )}

        {view === "favourites" && (
          <FavouritesPage onNoteClick={handleNoteClick} />
        )}

        {view === "profile" && (
          <ProfilePage onSettings={() => navigateTo("settings")} />
        )}

        {view === "settings" && (
          <SettingsPage onBack={() => goBack()} />
        )}
      </main>

      <Footer />

      <FloatingAddButton onClick={() => setUploadOpen(true)} />

      <MenuDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onNavigate={(page: DrawerPage) => handleNavigate(page)}
        onSignOut={() => signOut()}
      />

      <UploadModal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} onSummaryGenerated={handleSummaryGenerated} />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </AuthProvider>
  );
}
