import { ArrowLeft } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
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
      className="hidden place-items-center border-l border-border bg-muted lg:grid"
      style={{ backgroundImage: "radial-gradient(#8884 1px, transparent 1px)", backgroundSize: "18px 18px" }}
    >
      <svg viewBox="0 0 480 480" className="w-4/5 max-w-lg" strokeLinejoin="round">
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

export default function AuthPage({ signup = false }) {
  const { state } = useLocation();
  return (
    <main className="grid min-h-dvh bg-card lg:grid-cols-2">
      <div className="flex flex-col justify-between gap-14 px-6 py-7 sm:p-12">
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
            {signup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {signup
              ? "Use your Google account to start storing and sharing files with CordBin."
              : "Sign in to CordBin to access your files."}
          </p>
          {state?.authFailed && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              Sign-in didn’t finish. Please try again.
            </p>
          )}
          <button
            type="button"
            onClick={authService.redirectToGoogleAuth}
            className="mt-8 flex h-13 w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-neutral-300 bg-white font-medium text-neutral-950 shadow-sm transition hover:border-neutral-500 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500"
          >
            <GoogleIcon /> Continue with Google
          </button>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {signup ? "Already have an account?" : "New to CordBin?"}{" "}
            <Link className="font-medium text-foreground underline underline-offset-4" to={signup ? "/login" : "/signup"}>
              {signup ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </section>

        <footer className="mx-auto max-w-xs text-center text-xs leading-5 text-muted-foreground">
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
