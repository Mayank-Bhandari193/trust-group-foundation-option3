"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Lock, ShieldCheck, AlertTriangle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@trustgroupfoundation.org");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dbReady, setDbReady] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/admin/auth/me")
      .then((res) => res.json())
      .then((data: { authenticated?: boolean; environment?: { databaseConfigured?: boolean } }) => {
        setDbReady(Boolean(data.environment?.databaseConfigured));
        if (data.authenticated) {
          router.replace("/admin");
        }
      })
      .catch(() => setDbReady(null));
  }, [router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#202020] px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded border border-white/10 bg-white p-8 shadow-xl">
        <div className="flex items-center gap-3 border-b border-[#e5e2dc] pb-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#00b965] text-white font-editorial text-sm font-bold">
            TGF
          </div>
          <div>
            <h1 className="font-editorial text-xl font-bold text-[#282828]">
              Foundation Admin Portal
            </h1>
            <p className="text-xs text-[#00b965] font-semibold">
              Option 3 Dynamic CMS &amp; Security Control
            </p>
          </div>
        </div>

        {dbReady === false && (
          <div className="rounded border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Database Not Connected Yet</span>
            </div>
            <p>
              Connect <strong>Neon Postgres</strong> in your Vercel Project → Storage tab (so{" "}
              <code>DATABASE_URL</code> is provisioned) and redeploy to activate Admin Login and CMS
              persistence.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold uppercase tracking-wider text-[#555555]">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded border border-[#e5e2dc] px-3.5 py-2.5 text-sm focus:border-[#00b965] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold uppercase tracking-wider text-[#555555]">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="mt-1.5 w-full rounded border border-[#e5e2dc] px-3.5 py-2.5 text-sm focus:border-[#00b965] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#00b965] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#282828] disabled:opacity-60 transition-colors"
          >
            <Lock className="h-4 w-4" />
            <span>{loading ? "Signing In..." : "Sign In to Admin Dashboard"}</span>
          </button>
        </form>

        <div className="flex items-center justify-between border-t border-[#e5e2dc] pt-4 text-xs text-[#666666]">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#00b965]" />
            <span>Role-Based Signed Session</span>
          </span>
          <Link href="/" className="font-semibold text-[#00b965] hover:underline">
            ← Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
