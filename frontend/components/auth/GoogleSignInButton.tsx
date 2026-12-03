"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/lib/store/authStore";
import { cn } from "@/lib/utils";

const DEFAULT_GOOGLE_CLIENT_ID =
  "46206747574-jed6tspi92c8rt2alfq72cbfd1h0mb9p.apps.googleusercontent.com";

const GIS_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

function isEmbeddedInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /FBAN|FBAV|Instagram|LinkedInApp|Line\/|MicroMessenger|Snapchat|TikTok|;\s*wv\)/i.test(ua);
}

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as any).google?.accounts?.oauth2 || (window as any).google?.accounts?.id) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`
    );

    const onReady = () => {
      let attempts = 0;
      const poll = setInterval(() => {
        attempts += 1;
        if ((window as any).google?.accounts?.oauth2 || (window as any).google?.accounts?.id) {
          clearInterval(poll);
          resolve();
        } else if (attempts >= 40) {
          clearInterval(poll);
          reject(new Error("Google Sign-In timed out while loading."));
        }
      }, 100);
    };

    if (existing) {
      onReady();
      return;
    }

    const script = document.createElement("script");
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = onReady;
    script.onerror = () => reject(new Error("Failed to load Google Sign-In script."));
    document.head.appendChild(script);
  });
}

export interface GoogleSignInButtonProps {
  role: "advocate" | "citizen";
  label?: string;
  enableOneTap?: boolean;
  disabled?: boolean;
  className?: string;
  onSuccess?: (data: any) => void;
}

export default function GoogleSignInButton({
  role,
  label = "Continue with Google",
  enableOneTap = false,
  disabled = false,
  className,
  onSuccess,
}: GoogleSignInButtonProps) {
  const [gsiReady, setGsiReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const tokenClientRef = useRef<any>(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const googleClientId =
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID;

  const completeBackendAuth = async (payload: {
    credential?: string;
    access_token?: string;
  }) => {
    setBusy(true);
    try {
      const res = await api.post("/auth/google", {
        ...payload,
        role,
      });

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

      toast.success(
        `Welcome, ${res.data.user?.full_name || (role === "advocate" ? "Advocate" : "User")}!`
      );
      onSuccessRef.current?.(res.data);
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // Pre-load Google Identity Services and pre-create the OAuth token client
  // so tapping on mobile Safari / Chrome triggers synchronously within the user gesture.
  useEffect(() => {
    if (!googleClientId || typeof window === "undefined") return;
    let cancelled = false;

    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled) return;
        const g = (window as any).google;

        // 1. Initialize Google One-Tap / FedCM (serves as mobile fallback too)
        if (g?.accounts?.id) {
          try {
            g.accounts.id.initialize({
              client_id: googleClientId,
              use_fedcm_for_prompt: true,
              callback: (response: any) => {
                if (response?.credential) {
                  completeBackendAuth({ credential: response.credential });
                }
              },
            });

            if (enableOneTap && !isEmbeddedInAppBrowser()) {
              g.accounts.id.prompt((notification: any) => {
                if (
                  notification?.isNotDisplayed?.() ||
                  notification?.isSkippedMoment?.()
                ) {
                  // Ignore silently
                }
              });
            }
          } catch {
            // Ignore GIS init warnings
          }
        }

        // 2. Pre-create OAuth2 TokenClient so click handler stays synchronous for iOS Safari
        if (g?.accounts?.oauth2) {
          try {
            tokenClientRef.current = g.accounts.oauth2.initTokenClient({
              client_id: googleClientId,
              scope: "email profile openid",
              callback: (tokenResponse: any) => {
                if (tokenResponse?.error) {
                  setBusy(false);
                  if (tokenResponse.error !== "access_denied") {
                    toast.error("Google Sign-In could not complete. Please try again.");
                  }
                  return;
                }
                if (tokenResponse?.access_token) {
                  completeBackendAuth({ access_token: tokenResponse.access_token });
                } else {
                  setBusy(false);
                }
              },
              error_callback: (err: any) => {
                setBusy(false);
                const errType = err?.type || "";
                if (errType === "popup_closed") {
                  return;
                }
                if (errType === "popup_failed_to_open") {
                  // Fallback to Google One-Tap / FedCM sheet on strict mobile browsers
                  try {
                    (window as any).google?.accounts?.id?.prompt();
                  } catch {
                    // ignore
                  }
                  toast.info(
                    "Popup was blocked by your mobile browser. Allow popups or sign in with Email / Mobile OTP below.",
                    { duration: 6000 }
                  );
                  return;
                }
                toast.error("Google Sign-In failed. Please try Email or Mobile OTP.");
              },
            });
          } catch {
            // Ignore
          }
        }

        setGsiReady(true);
      })
      .catch(() => {
        // Script failed to load (e.g. ad blocker or offline)
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleClientId, role, enableOneTap]);

  const handleClick = async () => {
    if (busy || disabled) return;

    if (isEmbeddedInAppBrowser()) {
      toast.info(
        "Google blocks sign-in inside in-app browsers (LinkedIn/Instagram/WhatsApp). Tap 'Open in Chrome/Safari' or use Email / Mobile OTP below.",
        { duration: 7000 }
      );
      return;
    }

    if (!googleClientId) {
      toast.error("Google Sign-In is not configured.");
      return;
    }

    // Synchronous call preserves mobile Safari / Chrome user gesture so popups open reliably
    if (tokenClientRef.current) {
      try {
        setBusy(true);
        tokenClientRef.current.requestAccessToken({ prompt: "select_account" });
        return;
      } catch {
        setBusy(false);
      }
    }

    // If GIS hasn't finished loading yet (slow mobile network), wait briefly and retry
    setBusy(true);
    try {
      await loadGoogleIdentityScript();
      const g = (window as any).google;
      if (g?.accounts?.oauth2) {
        const client = g.accounts.oauth2.initTokenClient({
          client_id: googleClientId,
          scope: "email profile openid",
          callback: (tokenResponse: any) => {
            if (tokenResponse?.access_token) {
              completeBackendAuth({ access_token: tokenResponse.access_token });
            } else {
              setBusy(false);
            }
          },
          error_callback: (err: any) => {
            setBusy(false);
            if (err?.type === "popup_failed_to_open") {
              toast.info(
                "Please tap 'Continue with Google' once more to open Google Sign-In.",
                { duration: 5000 }
              );
            }
          },
        });
        tokenClientRef.current = client;
        client.requestAccessToken({ prompt: "select_account" });
      } else {
        setBusy(false);
        toast.error("Google Sign-In is unavailable right now. Please use Email or Mobile OTP.");
      }
    } catch {
      setBusy(false);
      toast.error("Could not load Google Sign-In. Check your connection or use Email / Mobile OTP.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy || disabled}
      aria-busy={busy}
      className={cn(
        "w-full min-h-[48px] py-3 px-4 rounded-xl sm:rounded-2xl border border-gray-200/90 bg-white hover:bg-gray-50 active:bg-gray-100 active:scale-[0.99] transition-all flex items-center justify-center gap-3 shadow-2xs cursor-pointer text-gray-800 font-bold text-sm select-none touch-manipulation disabled:opacity-60 disabled:cursor-not-allowed",
        className
      )}
    >
      {busy ? (
        <>
          <span className="w-4 h-4 border-2 border-[#013B36] border-t-transparent rounded-full animate-spin shrink-0" />
          <span className="truncate">Connecting to Google...</span>
        </>
      ) : (
        <>
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span className="truncate">{gsiReady ? label : label}</span>
        </>
      )}
    </button>
  );
}
