"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { X, Bookmark, ArrowLeft, Eye, EyeOff } from "lucide-react"
import { useFocusTrap } from "@/hooks/useFocusTrap"
import { useGoogleButton } from "@/hooks/useGoogleAuth"
import { useAuth } from "@/lib/auth/AuthContext"
import { subscribeNewsletter } from "@/lib/api/newsletter"
import { markDismissedSignup } from "@/hooks/useEngagementModal"
import { useEngagementModal } from "@/hooks/useEngagementModal"
import EngagementToast from "./EngagementToast"
import Turnstile from "@/components/ui/Turnstile"

type ModalMode = "signup" | "login"
type SignupStep = 1 | 2

const TOAST_MESSAGES = {
  signup: "Welcome! Your account is ready. Start saving stories that matter.",
  google: "Welcome! You\u2019re all set. Start saving stories that matter.",
  login: "Welcome back! Ready to continue reading?",
} as const

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null
  const checks = [
    { label: "8+ chars", ok: password.length >= 8 },
    { label: "Uppercase", ok: /[A-Z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
  ]
  const score = checks.filter((c) => c.ok).length
  const barColor =
    score === 3 ? "#16a34a" : score === 2 ? "#f59e0b" : "var(--breaking)"

  return (
    <div style={{ marginTop: "8px", marginBottom: "4px" }}>
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex-1"
            style={{
              height: "3px",
              background: i < score ? barColor : "var(--border)",
              transition: "background 300ms",
            }}
          />
        ))}
      </div>
      <div className="flex gap-3 flex-wrap" style={{ marginTop: "6px" }}>
        {checks.map((c) => (
          <span
            key={c.label}
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "var(--text-ui-xs)",
              color: c.ok ? "#16a34a" : "var(--text-muted)",
              transition: "color 200ms",
            }}
          >
            {c.ok ? "\u2713" : "\u00B7"} {c.label}
          </span>
        ))}
      </div>
    </div>
  )
}

function InputField({
  type,
  placeholder,
  value,
  onChange,
  disabled,
  ariaLabel,
  autoComplete,
}: {
  type: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  disabled: boolean
  ariaLabel: string
  autoComplete?: string
}) {
  return (
    <input
      type={type}
      required
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      aria-label={ariaLabel}
      autoComplete={autoComplete}
      style={{
        width: "100%",
        height: "44px",
        padding: "0 14px",
        background: "var(--bg)",
        color: "var(--text-primary)",
        border: "1px solid var(--border)",
        fontFamily: "var(--font-body)",
        fontSize: "var(--text-ui-base)",
        outline: "none",
        marginBottom: "10px",
        transition: "border-color 150ms",
      }}
      onFocus={(e) =>
        (e.currentTarget.style.borderColor = "var(--accent)")
      }
      onBlur={(e) =>
        (e.currentTarget.style.borderColor = "var(--border)")
      }
    />
  )
}

function PasswordField({
  placeholder,
  value,
  onChange,
  disabled,
  ariaLabel,
  autoComplete,
}: {
  placeholder: string
  value: string
  onChange: (v: string) => void
  disabled: boolean
  ariaLabel: string
  autoComplete?: string
}) {
  const [show, setShow] = useState(false)
  return (
    <div style={{ position: "relative" }}>
      <input
        type={show ? "text" : "password"}
        required
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-label={ariaLabel}
        autoComplete={autoComplete}
        style={{
          width: "100%",
          height: "44px",
          padding: "0 40px 0 14px",
          background: "var(--bg)",
          color: "var(--text-primary)",
          border: "1px solid var(--border)",
          fontFamily: "var(--font-body)",
          fontSize: "var(--text-ui-base)",
          outline: "none",
          marginBottom: "10px",
          transition: "border-color 150ms",
        }}
        onFocus={(e) =>
          (e.currentTarget.style.borderColor = "var(--accent)")
        }
        onBlur={(e) =>
          (e.currentTarget.style.borderColor = "var(--border)")
        }
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        tabIndex={-1}
        aria-label={show ? "Hide password" : "Show password"}
        style={{
          position: "absolute",
          right: "10px",
          top: "50%",
          transform: "translateY(-50%)",
          background: "none",
          border: "none",
          color: "var(--text-muted)",
          cursor: "pointer",
          padding: "4px",
          display: "flex",
          alignItems: "center",
        }}
      >
        {show ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  )
}

export default function EngagementModal() {
  const { isOpen, isClosing, closeModal, handleAnimationEnd } =
    useEngagementModal()
  const { login, register, googleLogin } = useAuth()

  const [mode, setMode] = useState<ModalMode>("signup")
  const [step, setStep] = useState<SignupStep>(1)

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const tsTokenRef = useRef("")

  const modalRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const googleRef = useRef<HTMLDivElement>(null)

  useFocusTrap(isOpen, modalRef, closeRef)

  const resetForm = useCallback(() => {
    setFullName("")
    setEmail("")
    setPassword("")
    setError("")
    setSubmitting(false)
    setStep(1)
    tsTokenRef.current = ""
  }, [])

  const switchMode = useCallback(
    (newMode: ModalMode) => {
      resetForm()
      setMode(newMode)
    },
    [resetForm],
  )

  const handleClose = useCallback(() => {
    resetForm()
    setMode("signup")
    closeModal()
  }, [closeModal, resetForm])

  // Escape key
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [isOpen, handleClose])

  // --- Google ---
  const handleGoogleSuccess = useCallback(
    async (idToken: string) => {
      setError("")
      setSubmitting(true)
      try {
        await googleLogin(idToken)
        markDismissedSignup()
        handleClose()
        setToast(TOAST_MESSAGES.google)
      } catch {
        setError("Google sign-in failed. Please try again.")
      } finally {
        setSubmitting(false)
      }
    },
    [googleLogin, handleClose],
  )

  const handleGoogleError = useCallback((msg: string) => {
    setError(msg)
  }, [])

  useGoogleButton(googleRef, handleGoogleSuccess, handleGoogleError)

  // --- Sign Up Step 1 → Step 2 ---
  const handleStep1 = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      setError("")
      if (!fullName.trim()) {
        setError("Please enter your full name.")
        return
      }
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("Please enter a valid email address.")
        return
      }
      setStep(2)
    },
    [fullName, email],
  )

  // --- Sign Up Step 2 → Create Account ---
  const handleSignup = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setError("")

      if (password.length < 8) {
        setError("Password must be at least 8 characters.")
        return
      }
      if (!/[A-Z]/.test(password)) {
        setError("Password must include an uppercase letter.")
        return
      }
      if (!/[0-9]/.test(password)) {
        setError("Password must include a number.")
        return
      }

      const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
      if (siteKey && siteKey !== "your_turnstile_site_key" && !tsTokenRef.current) {
        setError("Please complete the security check.")
        return
      }

      setSubmitting(true)
      try {
        await register(email, password, fullName, tsTokenRef.current || undefined)
        // Auto-subscribe to newsletter
        try {
          await subscribeNewsletter(email)
        } catch {
          // Non-critical
        }
        markDismissedSignup()
        handleClose()
        setToast(TOAST_MESSAGES.signup)
      } catch (err: unknown) {
        const regErr = err as {
          status?: number
          message?: string
          data?: { message?: string; errors?: Array<{ message: string }> }
        }
        const msg =
          regErr?.data?.message ??
          regErr?.data?.errors?.[0]?.message ??
          regErr?.message ??
          "Registration failed. Please try again."
        setError(msg)
        tsTokenRef.current = ""
      } finally {
        setSubmitting(false)
      }
    },
    [fullName, email, password, register, handleClose],
  )

  // --- Login ---
  const handleLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setError("")
      setSubmitting(true)
      try {
        await login(email, password)
        // Auto-subscribe after login
        try {
          await subscribeNewsletter(email)
        } catch {
          // Non-critical
        }
        markDismissedSignup()
        handleClose()
        setToast(TOAST_MESSAGES.login)
      } catch (err: unknown) {
        const loginErr = err as { status?: number; message?: string }
        if (loginErr.status === 403) {
          setError("Please verify your email first.")
        } else {
          setError(loginErr.message || "Login failed. Please try again.")
        }
      } finally {
        setSubmitting(false)
      }
    },
    [email, password, login, handleClose],
  )

  if (!isOpen && !isClosing) return null

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="engagement-modal-title"
        ref={modalRef}
        tabIndex={-1}
        className="fixed inset-0 z-[250] flex items-center justify-center"
        style={{
          padding: "16px",
          animation: isClosing
            ? "modalOverlayOut 200ms ease forwards"
            : "modalOverlayIn 250ms ease forwards",
        }}
        onAnimationEnd={isClosing ? handleAnimationEnd : undefined}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0"
          style={{ background: "rgba(0, 0, 0, 0.45)" }}
          onClick={handleClose}
          aria-hidden="true"
        />

        {/* Panel */}
        <div
          className="relative w-full overflow-y-auto"
          style={{
            maxWidth: "480px",
            maxHeight: "90vh",
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow-elevated)",
            padding: "36px 32px",
            animation: isClosing
              ? "modalPanelOut 200ms ease forwards"
              : "modalPanelIn 250ms ease forwards",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            ref={closeRef}
            onClick={handleClose}
            aria-label="Close sign-up popup"
            className="absolute top-3 right-3 flex items-center justify-center"
            style={{
              width: "28px",
              height: "28px",
              background: "transparent",
              border: "none",
              color: "var(--text-muted)",
              cursor: "pointer",
              transition: "color 150ms",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--text-primary)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--text-muted)")
            }
          >
            <X size={16} />
          </button>

          {/* Back button (signup step 2 only) */}
          {mode === "signup" && step === 2 && (
            <button
              onClick={() => {
                setStep(1)
                setPassword("")
                setError("")
                tsTokenRef.current = ""
              }}
              className="flex items-center gap-1.5"
              style={{
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                fontFamily: "var(--font-body)",
                fontSize: "var(--text-ui-sm)",
                cursor: "pointer",
                padding: 0,
                marginBottom: "12px",
                transition: "color 150ms",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "var(--text-primary)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "var(--text-muted)")
              }
            >
              <ArrowLeft size={14} />
              Back
            </button>
          )}

          {/* Icon */}
          <div
            className="flex items-center justify-center"
            style={{
              width: "36px",
              height: "36px",
              background: "var(--accent-light)",
              marginBottom: "16px",
            }}
          >
            <Bookmark size={16} style={{ color: "var(--accent)" }} />
          </div>

          {/* Header */}
          {mode === "signup" ? (
            step === 1 ? (
              <>
                <h2
                  id="engagement-modal-title"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--text-display-md)",
                    fontWeight: 700,
                    lineHeight: 1.15,
                    color: "var(--text-primary)",
                    marginBottom: "8px",
                    letterSpacing: "-0.005em",
                  }}
                >
                  Save Stories Worth Revisiting
                </h2>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "var(--text-ui-base)",
                    lineHeight: 1.6,
                    color: "var(--text-secondary)",
                    marginBottom: "20px",
                  }}
                >
                  Create a free account to save articles, build your reading
                  list, and pick up right where you left off.
                </p>
              </>
            ) : (
              <>
                <h2
                  id="engagement-modal-title"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--text-display-md)",
                    fontWeight: 700,
                    lineHeight: 1.15,
                    color: "var(--text-primary)",
                    marginBottom: "4px",
                    letterSpacing: "-0.005em",
                  }}
                >
                  Set Your Password
                </h2>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "var(--text-ui-sm)",
                    color: "var(--text-muted)",
                    marginBottom: "16px",
                  }}
                >
                  Step 2 of 2 &middot; {email}
                </p>
              </>
            )
          ) : (
            <>
              <h2
                id="engagement-modal-title"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "var(--text-display-md)",
                  fontWeight: 700,
                  lineHeight: 1.15,
                  color: "var(--text-primary)",
                  marginBottom: "8px",
                  letterSpacing: "-0.005em",
                }}
              >
                Welcome Back
              </h2>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "var(--text-ui-base)",
                  lineHeight: 1.6,
                  color: "var(--text-secondary)",
                  marginBottom: "20px",
                }}
              >
                Log in to access your saved articles and reading history.
              </p>
            </>
          )}

          {/* Error */}
          {error && (
            <div
              role="alert"
              style={{
                padding: "8px 12px",
                marginBottom: "14px",
                background: "rgba(185, 28, 28, 0.07)",
                border: "1px solid rgba(185, 28, 28, 0.15)",
                color: "var(--breaking)",
                fontFamily: "var(--font-body)",
                fontSize: "var(--text-ui-sm)",
                fontWeight: 500,
              }}
            >
              {error}
            </div>
          )}

          {/* ===== SIGN UP ===== */}
          {mode === "signup" && step === 1 && (
            <form onSubmit={handleStep1}>
              <InputField
                type="text"
                placeholder="Full name"
                value={fullName}
                onChange={setFullName}
                disabled={submitting}
                ariaLabel="Full name"
                autoComplete="name"
              />
              <InputField
                type="email"
                placeholder="Email address"
                value={email}
                onChange={setEmail}
                disabled={submitting}
                ariaLabel="Email address"
                autoComplete="email"
              />
              <button
                type="submit"
                style={{
                  width: "100%",
                  height: "44px",
                  background: "var(--accent)",
                  color: "#ffffff",
                  border: "none",
                  fontFamily: "var(--font-body)",
                  fontSize: "var(--text-ui-base)",
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "opacity 150ms",
                }}
              >
                Continue
              </button>
            </form>
          )}

          {mode === "signup" && step === 2 && (
            <form onSubmit={handleSignup}>
              <PasswordField
                placeholder="Create a password"
                value={password}
                onChange={setPassword}
                disabled={submitting}
                ariaLabel="Password"
                autoComplete="new-password"
              />
              <PasswordStrength password={password} />

              <div style={{ marginTop: "10px", marginBottom: "12px" }}>
                <Turnstile
                  onVerify={(token) => {
                    tsTokenRef.current = token
                  }}
                  onError={() => {
                    tsTokenRef.current = ""
                  }}
                  onExpire={() => {
                    tsTokenRef.current = ""
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: "100%",
                  height: "44px",
                  background: "var(--accent)",
                  color: "#ffffff",
                  border: "none",
                  fontFamily: "var(--font-body)",
                  fontSize: "var(--text-ui-base)",
                  fontWeight: 700,
                  cursor: submitting ? "wait" : "pointer",
                  opacity: submitting ? 0.6 : 1,
                  transition: "opacity 150ms",
                }}
              >
                {submitting ? "Creating account..." : "Create Account"}
              </button>
            </form>
          )}

          {/* ===== LOGIN ===== */}
          {mode === "login" && (
            <form onSubmit={handleLogin}>
              <InputField
                type="email"
                placeholder="Email address"
                value={email}
                onChange={setEmail}
                disabled={submitting}
                ariaLabel="Email address"
                autoComplete="email"
              />
              <PasswordField
                placeholder="Password"
                value={password}
                onChange={setPassword}
                disabled={submitting}
                ariaLabel="Password"
                autoComplete="current-password"
              />
              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: "100%",
                  height: "44px",
                  background: "var(--accent)",
                  color: "#ffffff",
                  border: "none",
                  fontFamily: "var(--font-body)",
                  fontSize: "var(--text-ui-base)",
                  fontWeight: 700,
                  cursor: submitting ? "wait" : "pointer",
                  opacity: submitting ? 0.6 : 1,
                  transition: "opacity 150ms",
                }}
              >
                {submitting ? "Signing in..." : "Log In"}
              </button>
            </form>
          )}

          {/* Divider */}
          <div
            className="flex items-center gap-3"
            style={{ margin: "16px 0" }}
          >
            <div
              className="flex-1"
              style={{ height: "1px", background: "var(--border)" }}
            />
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "var(--text-ui-sm)",
                color: "var(--text-faint)",
                textTransform: "lowercase",
              }}
            >
              or
            </span>
            <div
              className="flex-1"
              style={{ height: "1px", background: "var(--border)" }}
            />
          </div>

          {/* Google button */}
          <div ref={googleRef} style={{ marginBottom: "12px" }} />

          {/* Newsletter consent note (signup mode only) */}
          {mode === "signup" && (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "var(--text-ui-xs)",
                lineHeight: 1.5,
                color: "var(--text-muted)",
                marginBottom: "14px",
                textAlign: "center",
              }}
            >
              By creating an account, you&apos;ll also receive our
              newsletter. You can unsubscribe at any time from your account
              settings.
            </p>
          )}

          {/* Mode switch */}
          {mode === "signup" ? (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "var(--text-ui-sm)",
                color: "var(--text-secondary)",
                textAlign: "center",
              }}
            >
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode("login")}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--accent)",
                  fontFamily: "var(--font-body)",
                  fontSize: "var(--text-ui-sm)",
                  fontWeight: 600,
                  cursor: "pointer",
                  textDecoration: "underline",
                  textUnderlineOffset: "2px",
                  padding: 0,
                }}
              >
                Log In
              </button>
            </p>
          ) : (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "var(--text-ui-sm)",
                color: "var(--text-secondary)",
                textAlign: "center",
              }}
            >
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode("signup")}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--accent)",
                  fontFamily: "var(--font-body)",
                  fontSize: "var(--text-ui-sm)",
                  fontWeight: 600,
                  cursor: "pointer",
                  textDecoration: "underline",
                  textUnderlineOffset: "2px",
                  padding: 0,
                }}
              >
                Sign Up
              </button>
            </p>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <EngagementToast message={toast} onDone={() => setToast(null)} />
      )}

      <style>{`
        @keyframes modalOverlayIn {
          from { opacity: 0 }
          to { opacity: 1 }
        }
        @keyframes modalPanelIn {
          from { opacity: 0; transform: translateY(12px) }
          to { opacity: 1; transform: translateY(0) }
        }
        @keyframes modalOverlayOut {
          from { opacity: 1 }
          to { opacity: 0 }
        }
        @keyframes modalPanelOut {
          from { opacity: 1; transform: translateY(0) }
          to { opacity: 0; transform: translateY(8px) }
        }
      `}</style>
    </>
  )
}
