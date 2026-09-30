import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/Logo";
import { toast } from "@/components/Toast";

interface LoginProps {
  onSwitchToSignup: () => void;
  onForgotPassword: () => void;
}

export function Login({ onSwitchToSignup, onForgotPassword }: LoginProps) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    setError(null);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      setError(error.includes("Invalid login") ? "Incorrect email or password." : error);
    } else {
      toast("Welcome back to Notee!", "success");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory safe-top">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-slide-up">
          <div className="flex flex-col items-center mb-8">
            <Logo variant="full" className="mb-6" symbolClassName="w-12 h-12" textClassName="text-2xl" />
            <h1 className="font-heading font-600 text-2xl text-charcoal text-center">
              Welcome back!
            </h1>
            <p className="text-charcoal-muted text-sm mt-1 font-body text-center">
              Let's continue your study journey.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-body font-500 text-charcoal mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-body font-500 text-charcoal mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-muted" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-white border border-charcoal/10 text-charcoal placeholder:text-charcoal-muted/50 font-body text-sm focus:outline-none focus:border-purple focus:ring-2 focus:ring-purple/10 transition-all"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 animate-fade-in">
                <p className="text-sm text-red-600 font-body">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors shadow-purple active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Signing in..." : "Log in"}
            </button>

            <button
              type="button"
              onClick={onForgotPassword}
              className="w-full text-center text-sm text-purple font-body font-500 hover:text-purple-dark transition-colors"
            >
              Forgot password?
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-charcoal-muted font-body">
              Don't have an account?{" "}
              <button onClick={onSwitchToSignup} className="text-purple font-500 hover:text-purple-dark font-body">
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
