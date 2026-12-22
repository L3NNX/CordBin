import { useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Engineering notes", href: "#testimonials" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQs", href: "#faqs" },
];

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const navigate = useNavigate();
  const handleAuth = () => {
    navigate("/login");
  };

  return (
    <header className="landing-navbar relative isolate w-full px-3 pt-3 sm:px-6 lg:px-8 font-mono">
      <div className="mx-auto w-full max-w-[1720px] border border-border bg-background">
        <div className="relative">
          {/* Corner brackets */}
          <span className="pointer-events-none absolute inset-0 z-20">
            <span className="absolute left-0 top-0 h-3.5 w-3.5 border-l border-t border-foreground/40" />
            <span className="absolute right-0 top-0 h-3.5 w-3.5 border-r border-t border-foreground/40" />
            <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l border-foreground/40" />
            <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b border-r border-foreground/40" />
          </span>

          {/* Top Bar */}
          <div className="flex min-h-[56px] items-center justify-between px-5 py-3 sm:px-8 lg:px-10">
            {/* Logo */}
            <a href="/" className="inline-flex items-center">
              <img src="/favicon.svg" alt="CordBin" width="32" height="32" />
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-6 lg:flex">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="relative text-sm text-foreground/70 transition-colors hover:text-foreground
                    after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-0
                    after:bg-foreground after:transition-all after:duration-200
                    hover:after:w-full"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Dark mode"
                aria-pressed={dark}
                title={dark ? "Switch to light mode" : "Switch to dark mode"}
                onClick={() => setTheme(dark ? "light" : "dark")}
                className="inline-grid size-11 place-items-center border border-border bg-background text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              </button>
            {/* Desktop Buttons */}
            <div className="hidden items-center gap-3 lg:flex">
              <Button
                variant="corner"
                className="border-black bg-black text-white hover:bg-neutral-800 hover:text-white"
                onClick={handleAuth}
              >
                Login
              </Button>

              <Button
                variant="corner"
                onClick={() => navigate("/contact")}
              >
                Contact us</Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-md p-2 transition hover:bg-muted lg:hidden"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="border-t border-border bg-background lg:hidden">
              <nav className="flex flex-col px-5 py-5">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="border-b border-border py-3 text-sm text-foreground/70 transition hover:text-foreground"
                  >
                    {link.label}
                  </a>
                ))}

                <div className="mt-5 flex flex-col gap-3">
                  <Button variant="corner"
                    className="border-black bg-black text-white hover:bg-neutral-800 hover:text-white"
                    onClick={handleAuth}
                  >
                    Login
                  </Button>

                  <Button
                    variant="corner"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate("/contact");
                    }}
                  >
                    Contact us
                  </Button>
                </div>
              </nav>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
