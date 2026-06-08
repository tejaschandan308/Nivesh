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
    <header className="border-b border-slate-200 bg-white/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-xl font-semibold tracking-normal text-slate-950">
          Nivesh
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link className="rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100" href="/disclaimer">
            Disclaimer
          </Link>
          {!loading && !user ? (
            <>
              <Link className="rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100" href="/login">
                Log in
              </Link>
              <Link className="rounded-md bg-leaf-600 px-3 py-2 font-medium text-white hover:bg-leaf-700" href="/signup">
                Get Started
              </Link>
            </>
          ) : null}
          {!loading && user ? (
            <div className="relative">
              <button
                className="focus-ring flex items-center gap-2 rounded-md px-2 py-1.5 text-slate-700 hover:bg-slate-100"
                onClick={() => setOpen((current) => !current)}
                type="button"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-leaf-600 text-sm font-semibold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-36 truncate font-medium sm:inline">{displayName}</span>
                <ChevronDown size={16} />
              </button>
              {open ? (
                <div className="absolute right-0 z-20 mt-2 w-48 rounded-lg border border-slate-200 bg-white py-2 shadow-soft">
                  <Link className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" href="/dashboard" onClick={() => setOpen(false)}>
                    Dashboard
                  </Link>
                  <Link className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" href="/profile" onClick={() => setOpen(false)}>
                    <UserCircle size={16} />
                    Profile
                  </Link>
                  <div className="my-2 border-t border-slate-100" />
                  <button className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-700 hover:bg-red-50" onClick={logOut} type="button">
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
