"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, KeyRound, RefreshCw, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/lib/store/authStore";

export interface MobileOtpLoginFormProps {
  initialIdentifier?: string;
  submitLabel?: string;
  onSuccess?: (data: any) => void;
}

export default function MobileOtpLoginForm({
  initialIdentifier = "",
  submitLabel = "Verify & Sign In",
  onSuccess,
}: MobileOtpLoginFormProps) {
  const [step, setStep] = useState<"request" | "verify">("request");
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [timer, setTimer] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (initialIdentifier && !identifier) {
      setIdentifier(initialIdentifier);
    }
  }, [initialIdentifier, identifier]);

  useEffect(() => {
    if (step !== "verify" || timer <= 0) return;
    const id = setInterval(() => {
      setTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [step, timer]);

  const buildIdentifierPayload = (raw: string) => {
    const trimmed = raw.trim();
    const digits = trimmed.replace(/\D/g, "");
    if (!trimmed.includes("@") && digits.length >= 10) {
      return { phone: trimmed };
    }
    return { email: trimmed.toLowerCase() };
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = identifier.trim();
    const digits = trimmed.replace(/\D/g, "");
    const looksLikeEmail = trimmed.includes("@") && trimmed.includes(".");
    const looksLikePhone = !trimmed.includes("@") && digits.length >= 10;

    if (!looksLikeEmail && !looksLikePhone) {
      toast.error("Enter a valid 10-digit mobile number or registered email.");
      return;
    }

    setSending(true);
    try {
      const payload = buildIdentifierPayload(trimmed);
      await api.post("/auth/login-otp/send", payload);
      setStep("verify");
      setOtpDigits(["", "", "", "", "", ""]);
      setTimer(60);
      toast.success("6-digit verification code sent to your registered email.");
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((d, i) => {
        next[i] = d;
      });
      setOtpDigits(next);
      inputRefs.current[Math.min(pasted.length, 5)]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join("");
    if (code.length < 6) {
      toast.error("Please enter the complete 6-digit code.");
      return;
    }

    setVerifying(true);
    try {
      const payload = {
        ...buildIdentifierPayload(identifier),
        otp: code,
      };
      const res = await api.post("/auth/login-otp/verify", payload);

      localStorage.setItem("access_token", res.data.access_token);
      if (res.data.refresh_token) {
        localStorage.setItem("refresh_token", res.data.refresh_token);
      }
      if (typeof document !== "undefined") {
        document.cookie = `access_token=${res.data.access_token}; path=/; max-age=${
          60 * 60 * 24 * 7
        }; SameSite=Lax`;
      }

      useAuthStore.setState({
        user: res.data.user,
        accessToken: res.data.access_token,
        refreshToken: res.data.refresh_token,
        isAuthenticated: true,
        isLoading: false,
      });

      toast.success(`Welcome back, ${res.data.user?.full_name || "User"}!`);
      onSuccess?.(res.data);
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    } finally {
      setVerifying(false);
    }
  };

  if (step === "request") {
    return (
      <form onSubmit={handleSendOtp} className="space-y-4 pt-1">
        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700 mb-1.5">
            MOBILE NUMBER OR EMAIL ADDRESS
          </label>
          <div className="relative">
            <Smartphone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="9876543210 or name@example.com"
              required
              className="w-full min-h-[48px] pl-10 pr-4 py-3 bg-white border border-gray-200/90 rounded-xl text-base sm:text-sm font-medium focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 transition"
            />
          </div>
          <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
            We&apos;ll send a 6-digit login code to your registered email address linked to this mobile number or email.
          </p>
        </div>

        <button
          type="submit"
          disabled={sending}
          className="w-full min-h-[48px] py-3.5 bg-[#013B36] hover:bg-[#024E47] active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-md shadow-[#013B36]/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 touch-manipulation"
        >
          {sending ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Sending OTP...</span>
            </>
          ) : (
            <>
              <span>Send 6-Digit Login OTP</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleVerifyOtp} className="space-y-4 pt-1">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStep("request")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 py-1 cursor-pointer touch-manipulation"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Change number / email</span>
        </button>
        <span className="text-[11px] font-bold text-[#059669] truncate max-w-[160px]">
          {identifier}
        </span>
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-gray-700 mb-2">
          <KeyRound className="w-3.5 h-3.5 text-[#059669]" />
          <span>ENTER 6-DIGIT VERIFICATION CODE</span>
        </label>

        <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
          {otpDigits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={idx === 0 ? "one-time-code" : "off"}
              maxLength={6}
              value={digit}
              onChange={(e) => handleOtpChange(idx, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(idx, e)}
              onFocus={(e) => e.target.select()}
              aria-label={`Digit ${idx + 1}`}
              className="w-full h-12 sm:h-13 text-center text-lg sm:text-xl font-extrabold text-gray-900 bg-gray-50 border border-gray-200 rounded-xl outline-none transition focus:border-[#059669] focus:bg-white focus:ring-2 focus:ring-[#059669]/25"
            />
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={verifying || otpDigits.join("").length < 6}
        className="w-full min-h-[48px] py-3.5 bg-[#013B36] hover:bg-[#024E47] active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-md shadow-[#013B36]/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 touch-manipulation"
      >
        {verifying ? (
          <>
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Verifying...</span>
          </>
        ) : (
          <>
            <span>{submitLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      <div className="text-center text-xs text-gray-500 pt-1">
        Didn&apos;t receive the code?{" "}
        {timer > 0 ? (
          <span className="font-bold text-gray-700">Resend in {timer}s</span>
        ) : (
          <button
            type="button"
            onClick={() => handleSendOtp()}
            disabled={sending}
            className="inline-flex items-center gap-1 font-bold text-[#059669] hover:underline cursor-pointer touch-manipulation py-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Resend OTP</span>
          </button>
        )}
      </div>
    </form>
  );
}
