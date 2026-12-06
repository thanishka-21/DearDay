
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

type AuthPageProps = {
  mode: "login" | "signup";
};

type FormErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
};

type AuthResponse = {
  success: boolean;
  message: string;
  token?: string;
  user?: {
    id: number;
    full_name: string;
    email: string;
  };
};

const API_URL = "https://dearday-production.up.railway.app/api/auth";

export default function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const isSignup = mode === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};

    if (isSignup && name.trim().length < 2) {
      nextErrors.name = "Please enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (password.length < 8) {
      nextErrors.password =
        "Password must contain at least 8 characters.";
    }

    if (isSignup && password.length > 72) {
      nextErrors.password = "Password cannot exceed 72 characters.";
    }

    if (isSignup && confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (isSignup && !acceptedTerms) {
      nextErrors.terms = "Please accept the terms to continue.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setNotice("");

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    try {
      const endpoint = isSignup ? "/signup" : "/login";

      const payload = isSignup
        ? {
            full_name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          }
        : {
            email: email.trim().toLowerCase(),
            password,
          };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data: AuthResponse = await response.json();

      if (
        !response.ok ||
        !data.success ||
        !data.token ||
        !data.user
      ) {
        setNotice(
          data.message || "Authentication failed. Please try again."
        );
        return;
      }

      localStorage.setItem("dearday_token", data.token);
      localStorage.setItem("dearday_user", JSON.stringify(data.user));

      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Authentication error:", error);

      setNotice(
        "Unable to connect to DearDay server. Please check that your backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full min-w-0 bg-transparent py-4 text-base font-medium text-white outline-none placeholder:text-slate-400 caret-white";

  const errorClass =
    "mt-2 text-xs font-medium text-rose-300";

  const fieldClass =
    "flex items-center gap-3 rounded-xl border border-white/20 bg-white/[0.04] px-4 transition-all duration-200 focus-within:border-violet-300 focus-within:bg-white/[0.07] focus-within:ring-2 focus-within:ring-violet-400/20";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-200";

  return (
    <main className="grid min-h-screen bg-[#17152f] lg:grid-cols-2">

      {/* LEFT SIDE - AUTHENTICATION */}

      <section className="relative flex min-h-screen flex-col bg-[#17152f] px-6 py-7 text-white sm:px-12 lg:px-16">

        {/* BRAND */}

        <Link to="/" className="flex w-fit items-center gap-3">
          <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-[#DCD0FF] shadow-sm">
  <span className="font-serif text-3xl font-semibold text-[#29213F]">
    D
  </span>
  <Sparkles
    size={12}
    className="absolute right-1 top-1 text-[#7656B5]"
  />
</span>

          <span className="text-xl font-semibold tracking-tight text-white">
            DearDay
          </span>
        </Link>

        {/* FORM CONTAINER */}

        <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-12">

          <Link
            to="/"
            className="mb-9 inline-flex w-fit items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={15} />
            Back to home
          </Link>

          {/* HEADING */}

          <div className="mb-9">

            <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[2px] text-violet-300">
              <Sparkles size={14} />
              {isSignup ? "BEGIN YOUR JOURNEY" : "WELCOME BACK"}
            </div>

            <h1 className="text-4xl font-semibold tracking-[-1.8px] text-white sm:text-[42px]">
              {isSignup ? "Create your space." : "Good to see you."}
            </h1>

            <p className="mt-4 text-base leading-7 text-slate-300">
              {isSignup
                ? "A little space for everything on your mind. Let's make it yours."
                : "Your thoughts are waiting. Sign in to continue your journey."}
            </p>

          </div>

          {/* FORM */}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">

            {/* NAME */}

            {isSignup && (
              <div>
                <label htmlFor="name" className={labelClass}>
                  Full name
                </label>

                <div className={fieldClass}>
                  <UserRound size={19} className="shrink-0 text-slate-400" />

                  <input
                    id="name"
                    name="name"
                    autoComplete="name"
                    className={inputClass}
                    placeholder="Your name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setErrors((prev) => ({
                        ...prev,
                        name: undefined,
                      }));
                    }}
                    aria-invalid={!!errors.name}
                  />
                </div>

                {errors.name && (
                  <p className={errorClass}>{errors.name}</p>
                )}
              </div>
            )}

            {/* EMAIL */}

            <div>
              <label htmlFor="email" className={labelClass}>
                Email address
              </label>

              <div className={fieldClass}>
                <Mail size={19} className="shrink-0 text-slate-400" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={inputClass}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((prev) => ({
                      ...prev,
                      email: undefined,
                    }));
                  }}
                  aria-invalid={!!errors.email}
                />
              </div>

              {errors.email && (
                <p className={errorClass}>{errors.email}</p>
              )}
            </div>

            {/* PASSWORD */}

            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>

              <div className={fieldClass}>
                <LockKeyhole size={19} className="shrink-0 text-slate-400" />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  className={inputClass}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((prev) => ({
                      ...prev,
                      password: undefined,
                    }));
                  }}
                  aria-invalid={!!errors.password}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="shrink-0 text-slate-400 transition hover:text-white"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {errors.password && (
                <p className={errorClass}>{errors.password}</p>
              )}
            </div>

            {/* CONFIRM PASSWORD */}

            {isSignup && (
              <div>
                <label htmlFor="confirmPassword" className={labelClass}>
                  Confirm password
                </label>

                <div className={fieldClass}>
                  <LockKeyhole size={19} className="shrink-0 text-slate-400" />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className={inputClass}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setErrors((prev) => ({
                        ...prev,
                        confirmPassword: undefined,
                      }));
                    }}
                    aria-invalid={!!errors.confirmPassword}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                    className="shrink-0 text-slate-400 transition hover:text-white"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className={errorClass}>
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            {/* TERMS */}

            {isSignup && (
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-300">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(event) => {
                      setAcceptedTerms(event.target.checked);
                      setErrors((prev) => ({
                        ...prev,
                        terms: undefined,
                      }));
                    }}
                    className="mt-1 h-4 w-4 shrink-0 accent-violet-400"
                  />

                  <span>
                    I agree to the Terms of Service and Privacy Policy.
                  </span>
                </label>

                {errors.terms && (
                  <p className={errorClass}>{errors.terms}</p>
                )}
              </div>
            )}

            {/* FORGOT PASSWORD */}

            {!isSignup && (
              <div className="flex justify-end">
                <span className="text-sm text-slate-400">
                  Forgot password? Contact support.
                </span>
              </div>
            )}

            {/* SUBMIT */}

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-4 text-base font-semibold text-[#17152f] shadow-lg shadow-black/10 transition duration-300 hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isSignup
                  ? "Create account"
                  : "Sign in"}

              {!loading && (
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>

            {/* SERVER RESPONSE */}

            {notice && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-violet-300/20 bg-violet-300/10 p-4 text-sm leading-6 text-violet-100"
              >
                {notice}
              </div>
            )}

            {/* SECURITY NOTICE */}

            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-xs leading-6 text-slate-300">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-emerald-300"
              />

              <span>
                Your account is protected with secure password hashing
                and authentication.
              </span>
            </div>

          </form>

          {/* SWITCH AUTH MODE */}

          <p className="mt-9 text-center text-sm text-slate-300">
            {isSignup
              ? "Already have an account?"
              : "New to DearDay?"}{" "}

            <Link
              to={isSignup ? "/login" : "/signup"}
              className="font-semibold text-white underline decoration-violet-300 underline-offset-4 transition hover:text-violet-200"
            >
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>

        </div>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} DearDay. All rights reserved.
        </p>

      </section>

      {/* RIGHT SIDE - BRAND EXPERIENCE */}

      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#f5f4f1] p-12 text-neutral-900 lg:flex xl:p-16">

        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-white/70 blur-3xl" />

        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-[#e9e5df] blur-3xl" />

        <div className="relative z-10 flex justify-end">
          <span className="text-xs tracking-wide text-neutral-500">
            A space that feels like yours.
          </span>
        </div>

        <div className="relative z-10 mx-auto max-w-md">

          <div className="mb-8 text-5xl font-light text-neutral-400">
            “
          </div>

          <h2 className="text-4xl font-medium leading-[1.25] tracking-[-1.7px]">
            Some moments are too meaningful to leave behind.
          </h2>

          <p className="mt-7 text-sm leading-7 text-neutral-600">
            Give your thoughts a home. Revisit your memories.
            Make every little moment count.
          </p>

          <div className="mt-12 rounded-2xl border border-white/80 bg-white/75 p-7 shadow-sm backdrop-blur">

            <p className="text-[10px] font-semibold uppercase tracking-[1.8px] text-neutral-500">
              A NOTE TO YOURSELF
            </p>

            <p className="mt-5 text-lg font-medium tracking-tight">
              You are allowed to grow at your own pace.
            </p>

            <p className="mt-3 text-xs text-neutral-500">
              One day at a time.
            </p>

          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-neutral-500">
          <span>Write. Reflect. Remember.</span>
          <span>DearDay.</span>
        </div>

      </aside>

    </main>
  );
}
