"use client";

import Link from "next/link";
import { WEBSITE_URL } from "@/lib/websiteUrl";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  Scale,
  Brain,
  Gavel,
  ArrowRight,
  ArrowLeft,
  FileText,
  Mail,
  Smartphone,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { useAuthStore } from "@/lib/store/authStore";
import ForgotPasswordModal from "@/components/auth/ForgotPasswordModal";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import MobileOtpLoginForm from "@/components/auth/MobileOtpLoginForm";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function AdvocateLoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const [loginMethod, setLoginMethod] = useState<"password" | "otp">("password");
  const [emailInput, setEmailInput] = useState<string>("");
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState("");

  // Navigate after login: On Advocate login page, always navigate to /dashboard
  // unless user explicitly passed redirect or portal query parameters.
  const navigateAfterLogin = () => {
    const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const redirectParam = params?.get("redirect");
    const portalParam = params?.get("portal");

    if (redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//") && !redirectParam.startsWith("/\\")) {
      window.location.href = redirectParam;
    } else if (portalParam === "citizen") {
      window.location.href = "/citizen-portal";
    } else {
      window.location.href = "/dashboard";
    }
  };

  // Password Submit
  const onPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      toast.error("Enter a valid email address.");
      return;
    }
    if (!passwordInput || passwordInput.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (mfaRequired && !mfaCode.trim()) {
      toast.error("Enter the 6-digit authenticator code.");
      return;
    }

    setLoading(true);
    try {
      await login(emailInput.trim(), passwordInput, mfaRequired ? mfaCode.trim() : undefined);
      const currentUser = useAuthStore.getState().user;
      toast.success("Welcome back to Fastcase Practice!");
      navigateAfterLogin();
    } catch (err: any) {
      const status = err?.response?.status;
      const detail = err?.response?.data?.detail;
      if (status === 403 && detail === "MFA_REQUIRED") {
        setMfaRequired(true);
        toast.info("Two-factor authentication is enabled. Enter your 6-digit authenticator code.");
        return;
      }
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const advocateFeatures = [
    { icon: Brain, text: "Smart Legal Drafting", desc: "Generate bail applications, court petitions & notices in seconds" },
    { icon: Gavel, text: "Smart Case Management", desc: "Track every case stage with real-time cause list updates" },
    { icon: FileText, text: "Document Intelligence", desc: "OCR, search, and analyze any court record or petition" },
  ];

  return (
    <div className="flex min-h-[100dvh] bg-[#021F1B] font-sans antialiased overflow-x-hidden">
      {/* ── Left Branding Panel (Fastcase Emerald & Mint) ── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 xl:p-16 relative overflow-hidden bg-gradient-to-br from-[#021F1B] via-[#03362E] to-[#02201D] text-white">

        {/* Logo & Website button */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-inner">
              <Scale className="w-6 h-6 text-[#34D399]" />
            </div>
            <div>
              <span className="font-extrabold text-2xl tracking-tight leading-none block">Fastcase</span>
              <span className="text-[10px] text-[#6EE7B7] font-semibold uppercase tracking-widest">
                Advocate ERP Platform
              </span>
            </div>
          </div>

          <a
            href={WEBSITE_URL}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 text-white/90 text-xs font-bold transition shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Website</span>
          </a>
        </div>

        {/* Headline */}
        <div className="max-w-xl xl:max-w-2xl relative z-10 my-auto py-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-[#6EE7B7] mb-5">
            <Lock className="w-3.5 h-3.5 text-[#34D399]" /> PRIVATE & CONFIDENTIAL WORKSPACE
          </div>

          <h2 className="text-3xl lg:text-4xl xl:text-5xl 2xl:text-[50px] font-extrabold tracking-tight mb-5 lg:mb-6 leading-[1.18]">
            India's Complete Legal<br />
            <span className="text-[#34D399]">Operating System.</span>
          </h2>

          <p className="text-white/80 text-base lg:text-lg xl:text-xl leading-relaxed font-normal max-w-xl">
            Manage cases, draft court petitions, track hearings, and run your advocate practice — all in one platform.
          </p>
        </div>

        {/* 3 Features */}
        <div className="space-y-4 lg:space-y-5 xl:space-y-6 relative z-10">
          {advocateFeatures.map((f, i) => (
            <div key={i} className="flex items-center gap-4.5">
              <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 shadow-sm">
                <f.icon className="w-5 h-5 text-[#34D399]" />
              </div>
              <div>
                <h4 className="text-sm lg:text-base font-semibold text-white tracking-tight">{f.text}</h4>
                <p className="text-xs lg:text-sm text-white/60 mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Form Panel (Mobile-First Responsive) ── */}
      <div className="flex-1 flex flex-col justify-center items-center bg-[#F8FAFC] px-3.5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 py-5 sm:py-8 lg:py-12 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md lg:max-w-lg xl:max-w-[480px]"
        >
          {/* Mobile Top Header Bar */}
          <div className="flex lg:hidden items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#013B36] flex items-center justify-center shadow-md text-white shrink-0">
                <Scale className="w-4 h-4 text-[#34D399]" />
              </div>
              <div className="min-w-0">
                <span className="text-gray-900 font-extrabold text-lg sm:text-xl tracking-tight leading-none block truncate">Fastcase</span>
                <span className="text-[10px] text-[#013B36] font-bold uppercase tracking-wider block truncate">Advocate ERP Platform</span>
              </div>
            </div>
            <a
              href={WEBSITE_URL}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-600 hover:text-[#013B36] border border-gray-200 bg-white px-2.5 py-1.5 rounded-lg shadow-2xs shrink-0 touch-manipulation"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>fastcase.in</span>
            </a>
          </div>

          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-5 sm:p-8 space-y-4">
            {/* Desktop Back Link */}
            <div className="hidden lg:block mb-1">
              <a
                href={WEBSITE_URL}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-[#013B36] transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to fastcase.in</span>
              </a>
            </div>

            {/* 1. Top Pill Badge */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-extrabold border border-[#A7F3D0] shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                <span className="uppercase tracking-wider">ACCOUNT SIGN IN</span>
              </div>
            </div>

            {/* 2. Heading & Subtitle */}
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight">
                Welcome back
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 font-medium leading-relaxed">
                Sign in to your Fastcase Advocate ERP & Chambers workspace.
              </p>
            </div>

            {/* 3. Mobile-Responsive Google Sign-In */}
            <GoogleSignInButton
              role="advocate"
              enableOneTap
              disabled={loading}
              onSuccess={navigateAfterLogin}
            />

            {/* 4. Divider */}
            <div className="relative my-3 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200/90" />
              </div>
              <span className="relative bg-white px-3 text-[10px] font-black uppercase text-gray-400 tracking-wider">
                OR CONTINUE WITH
              </span>
            </div>

            {/* 5. Segmented Toggle: Password vs Mobile / Email OTP */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => setLoginMethod("password")}
                className={cn(
                  "min-h-[40px] py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer touch-manipulation",
                  loginMethod === "password"
                    ? "bg-white text-[#013B36] shadow-xs ring-1 ring-gray-200/80"
                    : "text-gray-500 hover:text-gray-800"
                )}
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Password</span>
              </button>
              <button
                type="button"
                onClick={() => setLoginMethod("otp")}
                className={cn(
                  "min-h-[40px] py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer touch-manipulation",
                  loginMethod === "otp"
                    ? "bg-white text-[#013B36] shadow-xs ring-1 ring-gray-200/80"
                    : "text-gray-500 hover:text-gray-800"
                )}
              >
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                <span>Mobile / OTP</span>
              </button>
            </div>

            {/* 6. Active Sign-In Form */}
            {loginMethod === "otp" ? (
              <MobileOtpLoginForm
                initialIdentifier={emailInput}
                submitLabel="Verify & Enter Workspace"
                onSuccess={navigateAfterLogin}
              />
            ) : (
            <form onSubmit={onPasswordSubmit} className="space-y-4 pt-1">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700 mb-1.5">
                  REGISTERED EMAIL ADDRESS
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200/90 rounded-xl text-base sm:text-sm font-medium focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                    PASSWORD
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
                        document.activeElement.blur();
                      }
                      setShowForgotModal(true);
                    }}
                    className="text-xs font-bold text-[#059669] hover:underline cursor-pointer py-1.5 px-2 -mr-2 touch-manipulation"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPass ? "text" : "password"}
                    autoComplete="current-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-12 py-3 bg-white border border-gray-200/90 rounded-xl text-base sm:text-sm font-medium focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer touch-manipulation"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mfaRequired && (
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700 mb-1.5">
                    AUTHENTICATOR CODE (2FA)
                  </label>
                  <div className="relative">
                    <ShieldCheck className="w-4 h-4 text-[#059669] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={8}
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      placeholder="6-digit code from authenticator app"
                      required
                      className="w-full pl-10 pr-4 py-3 bg-white border border-[#059669] rounded-xl text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition tracking-widest"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] py-3.5 bg-[#013B36] hover:bg-[#024E47] active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-md shadow-[#013B36]/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 touch-manipulation"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
            )}

            {/* 7. Footer Links */}
            <div className="pt-4 border-t border-gray-100 space-y-2 text-center text-xs text-gray-500">
              <div>
                New to Fastcase?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/register")}
                  className="font-bold text-[#059669] hover:underline cursor-pointer py-1 touch-manipulation"
                >
                  Create free account →
                </button>
              </div>
              <div className="text-[11px] text-gray-400">
                Looking for Citizen Legal Help?{" "}
                <Link
                  href="/citizen-login"
                  className="font-bold text-gray-600 hover:text-[#013B36] hover:underline"
                >
                  Citizen Portal Sign In
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        open={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        initialEmail={emailInput}
        onSuccessEmail={(resetEmail) => {
          setEmailInput(resetEmail);
          setPasswordInput("");
        }}
      />
    </div>
  );
}
