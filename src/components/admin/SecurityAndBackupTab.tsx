"use client";

import { useEffect, useState } from "react";
import { Download, Plus, ShieldCheck, Trash2, UserCheck } from "lucide-react";
import { StatusNotice } from "./AdminShared";

interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  role: "super_admin" | "editor";
  isActive: boolean;
  lastLoginAt: string | null;
}

export function SecurityAndBackupTab({
  currentUserRole,
}: {
  currentUserRole: "super_admin" | "editor";
}) {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string }>({
    type: "success",
    message: "",
  });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"super_admin" | "editor">("editor");
  const isSuperAdmin = currentUserRole === "super_admin";

  async function loadUsers() {
    if (!isSuperAdmin) return;
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const data = (await res.json()) as { users?: AdminUserRow[] };
      setUsers(data.users || []);
    }
  }

  useEffect(() => {
    if (!isSuperAdmin) return;
    fetch("/api/admin/users")
      .then((res) => (res.ok ? res.json() : { users: [] }))
      .then((data: { users?: AdminUserRow[] }) => setUsers(data.users || []));
  }, [isSuperAdmin]);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setNotice({ type: "success", message: "" });
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice({ type: "error", message: data.error || "Could not create admin user." });
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    setNotice({ type: "success", message: "Role-based admin user created." });
    await loadUsers();
  }

  async function toggleActive(u: AdminUserRow) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, isActive: !u.isActive }),
    });
    if (res.ok) {
      await loadUsers();
    } else {
      const d = (await res.json()) as { error?: string };
      setNotice({ type: "error", message: d.error || "Unable to update user." });
    }
  }

  async function deleteUser(u: AdminUserRow) {
    if (!confirm(`Delete admin account ${u.email}?`)) return;
    const res = await fetch(`/api/admin/users?id=${u.id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", message: `Deleted ${u.email}.` });
      await loadUsers();
    }
  }

  async function verifyDatabaseSeed() {
    const res = await fetch("/api/admin/backup", { method: "POST" });
    const data = (await res.json()) as { message?: string; error?: string };
    if (res.ok) {
      setNotice({ type: "success", message: data.message || "Verified." });
    } else {
      setNotice({ type: "error", message: data.error || "Verification failed." });
    }
  }

  return (
    <div className="space-y-6">
      <StatusNotice type={notice.type} message={notice.message} />

      {/* Website Backup & Security Configuration */}
      <section className="rounded border border-[#e5e2dc] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e2dc] pb-4">
          <div>
            <h2 className="font-editorial text-xl font-bold text-[#282828]">
              Website Backup &amp; Security Configuration
            </h2>
            <p className="text-xs text-[#666666]">
              Download a full JSON database backup anytime or verify schema &amp; security posture.
            </p>
          </div>
          {isSuperAdmin && (
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/admin/backup"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Full JSON Backup</span>
              </a>
              <button
                type="button"
                onClick={verifyDatabaseSeed}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e2dc] px-4 py-2 text-xs font-semibold text-[#282828] hover:border-[#00b965]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#00b965]" />
                <span>Verify DB Integrity</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="rounded border border-[#e5e2dc] bg-[#f8f5f0] p-3.5">
            <div className="font-bold text-[#282828]">Authentication</div>
            <p className="mt-1 text-[#555555]">HMAC-SHA256 signed HttpOnly cookie + bcrypt (12 rounds)</p>
          </div>
          <div className="rounded border border-[#e5e2dc] bg-[#f8f5f0] p-3.5">
            <div className="font-bold text-[#282828]">Input &amp; SQL Protection</div>
            <p className="mt-1 text-[#555555]">Zod schema validation + Drizzle parameterized queries</p>
          </div>
          <div className="rounded border border-[#e5e2dc] bg-[#f8f5f0] p-3.5">
            <div className="font-bold text-[#282828]">HTTP Security Headers</div>
            <p className="mt-1 text-[#555555]">X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy</p>
          </div>
          <div className="rounded border border-[#e5e2dc] bg-[#f8f5f0] p-3.5">
            <div className="font-bold text-[#282828]">Spam &amp; Bot Protection</div>
            <p className="mt-1 text-[#555555]">Honeypot validation + strict route proxy guard on /admin</p>
          </div>
        </div>
      </section>

      {/* Role-Based Admin Access */}
      <section className="rounded border border-[#e5e2dc] bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#e5e2dc] pb-3">
          <UserCheck className="h-5 w-5 text-[#00b965]" />
          <h2 className="font-editorial text-xl font-bold text-[#282828]">
            Role-Based Admin Access
          </h2>
        </div>

        {!isSuperAdmin ? (
          <p className="text-sm text-[#555555]">
            Signed in as <strong>Editor</strong>. Only <strong>Super Admin</strong> accounts can manage admin users or download database backups.
          </p>
        ) : (
          <>
            <form onSubmit={handleCreateUser} className="grid gap-3 rounded border border-[#e5e2dc] bg-[#f8f5f0] p-4 sm:grid-cols-5">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded border border-[#e5e2dc] bg-white px-3 py-2 text-xs"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded border border-[#e5e2dc] bg-white px-3 py-2 text-xs"
              />
              <input
                type="password"
                required
                placeholder="Password (min 8 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded border border-[#e5e2dc] bg-white px-3 py-2 text-xs"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "super_admin" | "editor")}
                className="rounded border border-[#e5e2dc] bg-white px-3 py-2 text-xs"
              >
                <option value="editor">Editor</option>
                <option value="super_admin">Super Admin</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-full bg-[#00b965] px-4 py-2 text-xs font-semibold text-white hover:bg-[#282828]"
              >
                <Plus className="h-3.5 w-3.5" /> Add User
              </button>
            </form>

            <div className="space-y-2">
              {users.map((u) => (
                <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#e5e2dc] p-3.5 text-sm">
                  <div>
                    <span className="font-semibold text-[#282828]">{u.name}</span>{" "}
                    <span className="text-xs text-[#666666]">({u.email})</span>
                    <div className="mt-0.5 text-xs">
                      <span className="rounded bg-[#f8f5f0] px-2 py-0.5 font-semibold uppercase text-[#00b965]">
                        {u.role}
                      </span>{" "}
                      <span className="text-[#666666]">
                        • {u.isActive ? "Active" : "Disabled"}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleActive(u)}
                      className="rounded border border-[#e5e2dc] px-3 py-1 text-xs font-semibold hover:border-[#00b965]"
                    >
                      {u.isActive ? "Disable" : "Enable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteUser(u)}
                      className="inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
