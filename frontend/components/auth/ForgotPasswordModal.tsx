"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scale,
  Mail,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  X,
  CheckCircle2,
  AlertCircle,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api";

interface ForgotPasswordModalProps {
  open: boolean;
  onClose: () => void;
  initialEmail?: string;
  onSuccessEmail?: (email: string) => void;
}

export default function ForgotPasswordModal({
  open,
  onClose,
  initialEmail = "",
  onSuccessEmail,
}: ForgotPasswordModalProps) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [inlineSuccess, setInlineSuccess] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setEmail(initialEmail || "");
      setStep(1);
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPass(false);
      setInlineError(null);
      setInlineSuccess(null);

      // Dismiss any open mobile keyboard from the underlying login input
      if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      // Lock background body scroll on mobile
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [open, initialEmail]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!open || !mounted) return null;

  const passwordChecks = {
    length: newPassword.length >= 8,
    upper: /[A-Z]/.test(newPassword),
    digit: /[0-9]/.test(newPassword),
    special: /[!@#$%^&*(),.?":{}|<>_\-]/.test(newPassword),
  };
  const passwordValid =
    passwordChecks.length &&
    passwordChecks.upper &&
    passwordChecks.digit &&
    passwordChecks.special;

  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setInlineError(null);
    setInlineSuccess(null);

    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes("@")) {
      const msg = "Please enter a valid email address.";
      setInlineError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email: clean });
      const msg =
        data?.message ||
        "If an active account exists, a 6-digit reset code has been sent to your email.";
      toast.success(msg);
      setInlineSuccess(`Reset code sent to ${clean}. Check your Inbox or Spam folder.`);
      setStep(2);
      setCooldown(60);
    } catch (err) {
      const msg = getErrorMessage(err);
      setInlineError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    if (!/^\d{6}$/.test(cleanOtp)) {
      const msg = "Enter the 6-digit verification code from your email.";
      setInlineError(msg);
      toast.error(msg);
      return;
    }
    if (!passwordValid) {
      const msg = "Password must be 8+ characters with an uppercase letter, a number, and a special character.";
      setInlineError(msg);
      toast.error(msg);
      return;
    }
    if (newPassword !== confirmPassword) {
      const msg = "Passwords do not match.";
      setInlineError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/reset-password", {
        email: cleanEmail,
        otp: cleanOtp,
        new_password: newPassword,
      });
      toast.success(data?.message || "Password reset successfully. Please sign in.");
      onSuccessEmail?.(cleanEmail);
      setTimeout(() => {
        onClose();
      }, 200);
    } catch (err) {
      const msg = getErrorMessage(err);
      setInlineError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const modalContent = (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget && !submitting) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="forgot-password-title"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl border border-gray-100 space-y-4 relative max-h-[92dvh] overflow-y-auto"
        >
          {/* Mobile drag handle indicator */}
          <div className="w-10 h-1 rounded-full bg-gray-200 mx-auto sm:hidden -mt-1 mb-1" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close reset password modal"
            className="absolute right-3.5 top-3.5 w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition cursor-pointer touch-manipulation"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 pr-10">
            <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] flex items-center justify-center text-[#065F46] border border-[#A7F3D0] shrink-0">
              <Scale className="w-5 h-5 text-[#059669]" />
            </div>
            <div className="min-w-0">
              <h3 id="forgot-password-title" className="text-base sm:text-lg font-extrabold text-gray-900 leading-tight">
                Reset Your Password
              </h3>
              <p className="text-xs text-gray-500 mt-0.5 break-words">
                {step === 1
                  ? "Enter your registered email to receive a 6-digit reset code"
                  : `Code sent to ${email.trim().toLowerCase()}`}
              </p>
            </div>
          </div>

          {/* 2-Step Progress Indicator */}
          <div className="flex items-center gap-2 pt-0.5">
            <div className="flex-1 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#013B36] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                {step > 1 ? <Check className="w-3 h-3" /> : "1"}
              </span>
              <span className="text-[11px] font-bold text-[#013B36] truncate">Verify Email</span>
            </div>
            <div className={`h-0.5 flex-1 rounded-full ${step === 2 ? "bg-[#059669]" : "bg-gray-200"}`} />
            <div className="flex-1 flex items-center justify-end gap-1.5">
              <span
                className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                  step === 2 ? "bg-[#013B36] text-white" : "bg-gray-200 text-gray-500"
                }`}
              >
                2
              </span>
              <span className={`text-[11px] font-bold truncate ${step === 2 ? "text-[#013B36]" : "text-gray-400"}`}>
                New Password
              </span>
            </div>
          </div>

          {/* Inline Error Alert (visible above mobile keyboard) */}
          {inlineError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{inlineError}</span>
            </div>
          )}

          {/* Inline Success Banner on Step 2 */}
          {step === 2 && inlineSuccess && !inlineError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs leading-relaxed">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#059669]" />
              <span>{inlineSuccess}</span>
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (inlineError) setInlineError(null);
                    }}
                    placeholder="name@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-base sm:text-sm font-medium focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 transition"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1 pb-safe">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-1/3 py-3 bg-gray-100 text-gray-700 font-bold text-sm sm:text-xs rounded-xl hover:bg-gray-200 active:bg-gray-200 transition cursor-pointer touch-manipulation"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-2/3 py-3 bg-[#013B36] text-white font-bold text-sm sm:text-xs rounded-xl hover:bg-[#024E47] active:scale-[0.99] transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-md shadow-[#013B36]/20 touch-manipulation"
                >
                  <span>{submitting ? "Sending Code..." : "Send Reset Code"}</span>
                  {!submitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700">
                    6-Digit Verification Code
                  </label>
                  <button
                    type="button"
                    disabled={cooldown > 0 || submitting}
                    onClick={() => handleSendCode()}
                    className="text-xs font-bold text-[#059669] hover:underline disabled:text-gray-400 disabled:no-underline cursor-pointer py-1 px-1.5 -mr-1.5 touch-manipulation"
                  >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Code"}
                  </button>
                </div>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-[#059669] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, ""));
                      if (inlineError) setInlineError(null);
                    }}
                    placeholder="Enter 6-digit code"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-base sm:text-sm font-semibold tracking-[0.25em] focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPass ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (inlineError) setInlineError(null);
                    }}
                    placeholder="Create a strong password"
                    required
                    className="w-full pl-10 pr-12 py-3 bg-white border border-gray-200 rounded-xl text-base sm:text-sm font-medium focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer touch-manipulation"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Live Password Strength Checklist */}
                <div className="grid grid-cols-2 gap-1.5 mt-2 text-[11px]">
                  {[
                    { ok: passwordChecks.length, label: "8+ characters" },
                    { ok: passwordChecks.upper, label: "1 uppercase (A-Z)" },
                    { ok: passwordChecks.digit, label: "1 number (0-9)" },
                    { ok: passwordChecks.special, label: "1 symbol (!@#$)" },
                  ].map((rule) => (
                    <div
                      key={rule.label}
                      className={`flex items-center gap-1 ${rule.ok ? "text-[#059669] font-semibold" : "text-gray-400"}`}
                    >
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${rule.ok ? "text-[#059669]" : "text-gray-300"}`} />
                      <span>{rule.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPass ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (inlineError) setInlineError(null);
                    }}
                    placeholder="Re-enter new password"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-base sm:text-sm font-medium focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 transition"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1 pb-safe">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setInlineError(null);
                  }}
                  className="w-full sm:w-auto sm:px-4 py-3 bg-gray-100 text-gray-700 font-bold text-sm sm:text-xs rounded-xl hover:bg-gray-200 transition flex items-center justify-center gap-1 cursor-pointer touch-manipulation"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Email</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:flex-1 py-3 bg-[#013B36] text-white font-bold text-sm sm:text-xs rounded-xl hover:bg-[#024E47] active:scale-[0.99] transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-md shadow-[#013B36]/20 touch-manipulation"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{submitting ? "Updating..." : "Reset Password"}</span>
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
