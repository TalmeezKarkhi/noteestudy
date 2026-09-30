import { useState } from "react";
import { GraduationCap, Plus, Check, Loader2, ChevronLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Logo } from "@/components/Logo";
import { CLASS_LEVELS, DEFAULT_SUBJECTS } from "@/types";
import { toast } from "@/components/Toast";

interface OnboardingProps {
  onComplete: () => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const { user, profile, refreshProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile?.name || "");
  const [classLevel, setClassLevel] = useState<string>("");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [customSubject, setCustomSubject] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  };

  const addCustomSubject = () => {
    const trimmed = customSubject.trim();
    if (trimmed && !selectedSubjects.includes(trimmed)) {
      setSelectedSubjects((prev) => [...prev, trimmed]);
      setCustomSubject("");
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    const subjectsToCreate = selectedSubjects.length > 0 ? selectedSubjects : DEFAULT_SUBJECTS.slice(0, 3);

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        name: name.trim() || profile?.name || "Student",
        class_level: classLevel || null,
        subjects: selectedSubjects,
        onboarding_completed: true,
      })
      .eq("id", user!.id);

    if (profileError) {
      toast("Something went wrong. Please try again.", "error");
      setLoading(false);
      return;
    }

    for (const subjectName of subjectsToCreate) {
      await supabase.from("subjects").insert({ name: subjectName });
    }

    await refreshProfile();
    toast("You're all set! Welcome to Notee.", "success");
    setLoading(false);
    onComplete();
  };

  const steps = ["Your name", "Your class", "Your subjects"];
  const canProceed = step === 0 ? name.trim().length > 0 : step === 1 ? !!classLevel : true;

  return (
    <div className="min-h-screen flex flex-col bg-ivory safe-top">
      <div className="px-6 pt-6">
        <Logo variant="symbol" symbolClassName="w-10 h-10" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="w-full max-w-sm animate-slide-up">
          {/* Progress */}
          <div className="flex items-center gap-2 mb-8">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i <= step ? "bg-purple w-full" : "bg-charcoal/10 w-8"
                }`}
              />
            ))}
          </div>

          {step === 0 && (
            <div className="animate-fade-in">
              <h2 className="font-heading font-600 text-2xl text-charcoal mb-2">What's your name?</h2>
              <p className="text-charcoal-muted text-sm font-body mb-6">
                We'll personalize your Notee experience.
              </p>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all"
                autoFocus
              />
            </div>
          )}

          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="font-heading font-600 text-2xl text-charcoal mb-2">Your class or grade</h2>
              <p className="text-charcoal-muted text-sm font-body mb-6">
                This helps us tailor content to your level.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {CLASS_LEVELS.map((level) => (
                  <button
                    key={level}
                    onClick={() => setClassLevel(level)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-body text-sm transition-all ${
                      classLevel === level
                        ? "border-purple bg-purple-lighter text-purple font-500"
                        : "border-charcoal/10 bg-white text-charcoal hover:border-purple/30"
                    }`}
                  >
                    {classLevel === level && <Check className="w-4 h-4" />}
                    <GraduationCap className={`w-4 h-4 ${classLevel === level ? "text-purple" : "text-charcoal-muted"}`} />
                    {level}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="font-heading font-600 text-2xl text-charcoal mb-2">Pick your subjects</h2>
              <p className="text-charcoal-muted text-sm font-body mb-6">
                Choose the subjects you study. You can add more later.
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {DEFAULT_SUBJECTS.map((subject) => (
                  <button
                    key={subject}
                    onClick={() => toggleSubject(subject)}
                    className={`px-4 py-2 rounded-full font-body text-sm border transition-all ${
                      selectedSubjects.includes(subject)
                        ? "border-purple bg-purple text-white font-500"
                        : "border-charcoal/10 bg-white text-charcoal hover:border-purple/30"
                    }`}
                  >
                    {selectedSubjects.includes(subject) && <Check className="w-3 h-3 inline mr-1" />}
                    {subject}
                  </button>
                ))}
                {selectedSubjects.filter((s) => !DEFAULT_SUBJECTS.includes(s)).map((subject) => (
                  <button
                    key={subject}
                    onClick={() => toggleSubject(subject)}
                    className="px-4 py-2 rounded-full font-body text-sm border border-purple bg-purple text-white font-500"
                  >
                    <Check className="w-3 h-3 inline mr-1" />
                    {subject}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomSubject())}
                  placeholder="Add a custom subject"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all"
                />
                <button
                  onClick={addCustomSubject}
                  className="px-4 py-2.5 rounded-xl bg-purple-lighter text-purple font-body text-sm font-500 hover:bg-purple-light/30 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            {step > 0 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-1 text-charcoal-muted font-body text-sm hover:text-charcoal transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            ) : <div />}

            {step < 2 ? (
              <button
                onClick={() => canProceed && setStep(step + 1)}
                disabled={!canProceed}
                className="px-6 py-2.5 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors shadow-purple active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleFinish}
                disabled={loading}
                className="px-6 py-2.5 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors shadow-purple active:scale-95 disabled:opacity-60 flex items-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Setting up..." : "Get started"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
