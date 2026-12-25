import { useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authService } from "../service/services";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.11A6.6 6.6 0 0 1 5.5 12c0-.73.12-1.44.34-2.11V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.36 12 5.36Z" />
    </svg>
  );
}

function StorageIllustration() {
  return (
    <aside
      aria-hidden="true"
      className="hidden min-h-0 place-items-center border-l border-border bg-muted lg:grid"
      style={{ backgroundImage: "radial-gradient(#8884 1px, transparent 1px)", backgroundSize: "18px 18px" }}
    >
      <svg viewBox="0 0 480 480" className="w-4/5 max-w-lg max-h-[80dvh]" strokeLinejoin="round">
        <path d="M90 150v180m300-180v180M240 70v340M30 220l420 224M30 444l420-224" stroke="#999" strokeDasharray="4 5" />
        {[330, 240, 150].map((y) => (
          <g key={y} transform={`translate(240 ${y})`} stroke="#25263b" strokeWidth="1.5">
            <path d="M-150 0 0 80 0 103 -150 23Z" fill={y === 240 ? "#4856df" : "#dedfe8"} />
            <path d="M150 0 0 80 0 103 150 23Z" fill={y === 240 ? "#303aa5" : "#b8baca"} />
            <path d="M0-80 150 0 0 80 -150 0Z" fill={y === 240 ? "#727cf5" : "#fafaff"} />
            <path d="M-125 25l18 9.6" stroke={y === 240 ? "white" : "#5865f2"} strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
        <path d="M180 144l60 32 60-32" stroke="#5865f2" strokeWidth="14" strokeLinecap="round" fill="none" />
      </svg>
    </aside>
  );
}

const copy = {
  login: ["Welcome back", "Sign in to CordBin to access your files."],
  signup: ["Create your account", "Verify your email, then choose a CordBin password."],
  "forgot-password": ["Forgot your password?", "Enter your email to get a link to set a new password."],
  "verify-email": ["Finish signing up", "Choose a name and a password for CordBin."],
  "reset-password": ["Set your password", "Changing your CordBin password signs you out on other devices."],
};

function validationMessage(input) {
  const { name, value, validity, minLength } = input;
  if (name === "email") {
    if (!value.trim()) return "Enter your email address.";
    if (validity.typeMismatch) return "Enter a valid email address.";
  }
  if (name === "name" && !value.trim()) return "Enter your name.";
  if (name === "password") {
    if (!value) return "Enter your password.";
    if (value.length < minLength) return "Use at least 8 characters.";
  }
  return "";
}

const inputStyle = "aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive mt-2 h-12 w-full rounded-lg border border-border bg-background px-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-indigo-500";

export default function AuthPage({ mode }) {
  const { state, hash } = useLocation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const [visible, setVisible] = useState(false);
  const login = mode === "login";
  const signup = mode === "signup";
  const verify = mode === "verify-email";
  const finish = verify || mode === "reset-password";
  const token = new URLSearchParams(hash.slice(1)).get("token");
  const [title, description] = copy[mode];

  const [errors, setErrors] = useState({});

  function fieldProps(name) {
    return {
      name,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? name + "-error" : undefined,
      onChange(event) {
        if (!errors[name]) return;
        const message = validationMessage(event.target);
        setErrors(previous => ({ ...previous, [name]: message }));
      },
    };
  }

  function fieldError(name) {
    return errors[name] && (
      <p id={name + "-error"} role="alert" className="mt-1 text-xs font-normal text-destructive">
        {errors[name]}
      </p>
    );
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const messages = {};
    for (const name of Object.keys(fields)) {
      const message = validationMessage(form.elements.namedItem(name));
      if (message) messages[name] = message;
    }
    setError("");
    setErrors(messages);
    const firstInvalid = Object.keys(messages)[0];
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid).focus();
      return;
    }
    setBusy(true);
    try {
      if (login) {
        const data = await authService.email("login", fields);
        localStorage.setItem("accessToken", data.accessToken);
        navigate("/dashboard", { replace: true });
      } else if (finish) {
        await authService.email("finish", { ...fields, token });
        localStorage.removeItem("accessToken");
        navigate("/login", { replace: true, state: { passwordSet: true } });
      } else {
        await authService.email("request", fields);
        setSent(fields.email);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach CordBin. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid h-dvh w-full grid-rows-1 bg-card lg:grid-cols-2">
      <div className="flex min-w-0 flex-col justify-between gap-4 overflow-y-auto px-4 min-[360px]:px-6 py-[clamp(1rem,4dvh,3rem)] sm:px-12 [@media(max-height:740px)]:gap-2 [@media(max-height:740px)]:py-3">
        <header className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <img src="/favicon.svg" alt="" width="34" height="34" />
            CordBin
          </Link>
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft size={16} /> Home
          </Link>
        </header>

        <section className="mx-auto w-full max-w-sm">
          <h1 className="text-4xl font-medium tracking-[-0.045em] sm:text-[2.6rem]">
            {sent ? "Check your inbox" : title}
          </h1>
          <p className="mt-3 [@media(max-height:620px)]:mt-1 [@media(max-height:620px)]:text-sm break-words text-muted-foreground" role="status">
            {sent ? "We sent a link to " + sent + ". Open it within 15 minutes to set your CordBin password."
              : login && state?.passwordSet ? "Password saved. Sign in with your email and new password." : description}
          </p>
          {login && state?.authFailed && <p role="alert">Sign-in failed. Please try again.</p>}
          {!sent && (signup || login) && <>
          <button
            type="button"
            onClick={authService.redirectToGoogleAuth}
            className="mt-8 [@media(max-height:800px)]:mt-4 flex h-13 [@media(max-height:620px)]:h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-neutral-300 bg-white font-medium text-neutral-950 shadow-sm transition hover:border-neutral-500 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500"
          >
            <GoogleIcon /> Continue with Google
          </button>
          <div className="my-6 [@media(max-height:800px)]:my-3 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex-1 border-t" />or continue with email<span className="flex-1 border-t" />
          </div>
          </>}
          {sent ? (
            <button className="mt-5 underline" onClick={() => setSent("")}>Try another address or resend</button>
          ) : (
            <form noValidate className="mt-5 space-y-5 [@media(max-height:800px)]:mt-3 [@media(max-height:800px)]:space-y-3 text-sm font-medium" onSubmit={submit}>
              {!finish && <div>
                <label htmlFor="email">Email address</label>
                <input className={inputStyle} id="email" {...fieldProps("email")} type="email" autoComplete="email" required maxLength={254} />
                {fieldError("email")}
              </div>}
              {verify && <div>
                <label htmlFor="name">Name</label>
                <input className={inputStyle} id="name" {...fieldProps("name")} autoComplete="name" required maxLength={80} />
                {fieldError("name")}
              </div>}
              {(finish || login) && <div>
                <div className="flex justify-between">
                  <label htmlFor="password">{login ? "Password" : "New password"}</label>
                  {login && <Link className="text-muted-foreground hover:underline" to="/forgot-password">Forgot password?</Link>}
                </div>
                <div className="relative">
                  <input id="password" className={inputStyle + " pr-12"} {...fieldProps("password")} required
                    type={visible ? "text" : "password"} autoComplete={login ? "current-password" : "new-password"}
                    minLength={finish ? 8 : undefined} maxLength={128} />
                  <button type="button" className="absolute bottom-0 right-0 grid size-12 place-items-center text-muted-foreground"
                    onClick={() => setVisible(!visible)} aria-label={visible ? "Hide password" : "Show password"}>
                    {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {fieldError("password")}
                {finish && !errors.password && <p className="mt-2 font-normal text-muted-foreground">At least 8 characters.</p>}
              </div>}
              {error && <p role="alert" className="text-destructive">{error}</p>}
              <button disabled={busy || (finish && !token)} className="h-12 w-full cursor-pointer rounded-lg bg-foreground text-background disabled:opacity-60">
                {busy ? "Please wait…" : login ? "Sign in" : finish ? "Save password" : signup ? "Send verification link" : "Send reset link"}
              </button>
              {finish && (!token || error) && <Link className="block underline" to={verify ? "/signup" : "/forgot-password"}>Request a new link</Link>}
            </form>
          )}
          <p className="mt-6 [@media(max-height:800px)]:mt-3 text-center text-sm text-muted-foreground">
            {signup ? "Already have an account? " : login ? "New to CordBin? " : ""}
            <Link className="font-medium text-foreground underline underline-offset-4" to={login ? "/signup" : "/login"}>
              {login ? "Sign up" : "Sign in"}
            </Link>
          </p>
        </section>

        <footer className="mx-auto max-w-xs text-center text-xs leading-5 [@media(max-height:620px)]:leading-4 text-muted-foreground">
          By continuing, you agree to CordBin’s{" "}
          <Link className="underline underline-offset-2" to="/terms">Terms of Service</Link>
          {" "}and acknowledge our{" "}
          <Link className="underline underline-offset-2" to="/privacy">Privacy Policy</Link>.
        </footer>
      </div>
      <StorageIllustration />
    </main>
  );
}
