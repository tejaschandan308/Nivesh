"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { ChevronDown, LogOut, UserCircle } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type ProfileRow = {
  full_name: string | null;
};

function initialsFrom(fullName: string | null, email: string | undefined) {
  if (fullName?.trim()) {
    return fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }

  return email?.[0]?.toUpperCase() || "?";
}

function displayNameFrom(fullName: string | null, email: string | undefined) {
  if (fullName?.trim()) {
    return fullName.trim().split(/\s+/)[0];
  }

  return email || "Account";
}

export function Navbar() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile(currentUser: User | null) {
      if (!currentUser) {
        if (!active) return;
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      const { data } = await supabase.from("profiles").select("full_name").eq("id", currentUser.id).maybeSingle();
      if (!active) return;
      setUser(currentUser);
      setProfile(data);
      setLoading(false);
    }

    supabase.auth.getUser().then(({ data }) => loadProfile(data.user));

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setOpen(false);
      loadProfile(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function logOut() {
    setOpen(false);
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.push("/");
    router.refresh();
  }

  const initials = initialsFrom(profile?.full_name ?? null, user?.email);
  const displayName = displayNameFrom(profile?.full_name ?? null, user?.email);

  return (
    <header className="sticky top-0 z-10 border-b bg-white/85 backdrop-blur-md" style={{ borderColor: "var(--border)" }}>
      <div className="page-shell flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="font-accent flex size-7 items-center justify-center rounded-lg text-[17px] text-white" style={{ background: "var(--primary)" }}>
            N
          </span>
          <span className="font-accent text-xl text-[color:var(--text)]">Nivesh</span>
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link className="hidden min-h-11 items-center rounded-[var(--radius-ctrl)] px-3 font-medium text-[color:var(--text-2)] hover:bg-[color:var(--bg)] sm:inline-flex" href="/disclaimer">
            Disclaimer
          </Link>
          {!loading && !user ? (
            <>
              <Link className="btn-outline h-11 min-h-11 px-4" href="/login">
                Log In
              </Link>
              <Link className="btn-primary h-11 min-h-11 px-4" href="/signup">
                Sign Up
              </Link>
            </>
          ) : null}
          {!loading && user ? (
            <div className="relative">
              <button
                className="focus-ring flex min-h-11 items-center gap-2 rounded-[var(--radius-ctrl)] px-2 text-[color:var(--text)] hover:bg-[color:var(--bg)]"
                onClick={() => setOpen((current) => !current)}
                type="button"
              >
                <span className="flex size-10 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>
                  {initials}
                </span>
                <span className="hidden max-w-36 truncate font-medium sm:inline">{displayName}</span>
                <ChevronDown className="text-[color:var(--text-2)]" size={16} />
              </button>
              {open ? (
                <div className="absolute right-0 z-20 mt-2 w-48 rounded-[var(--radius-card)] border bg-white py-2 shadow-[var(--shadow-card)]" style={{ borderColor: "var(--border)" }}>
                  <Link className="block px-4 py-2 text-sm font-medium text-[color:var(--text)] hover:bg-[color:var(--bg)]" href="/dashboard" onClick={() => setOpen(false)}>
                    Dashboard
                  </Link>
                  <Link className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[color:var(--text)] hover:bg-[color:var(--bg)]" href="/profile" onClick={() => setOpen(false)}>
                    <UserCircle size={16} />
                    Profile
                  </Link>
                  <div className="my-2 border-t" style={{ borderColor: "var(--border)" }} />
                  <button className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-[color:var(--error)] hover:bg-red-50" onClick={logOut} type="button">
                    <LogOut size={16} />
                    Log out
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
