"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, KeyRound, Loader2, Plus, Trash2, X } from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { ActivityLogItem, AdminRole, AdminUserPublic, LoginLogItem } from "@/lib/types";

export default function AdminPenggunaPage() {
  const [me, setMe] = useState<AdminUserPublic | null>(null);
  const [users, setUsers] = useState<AdminUserPublic[]>([]);
  const [loginLogs, setLoginLogs] = useState<LoginLogItem[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>([]);
  const [tab, setTab] = useState<"users" | "login" | "activity">("users");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [newUser, setNewUser] = useState<{
    name: string;
    email: string;
    password: string;
    role: AdminRole;
  } | null>(null);
  const [pwTarget, setPwTarget] = useState<{ id: number; name: string; password: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserPublic | null>(null);

  const load = async () => {
    setLoading(true);
    const meRes = await fetch("/api/auth/me");
    const meJson = await meRes.json();
    const current: AdminUserPublic | null = meJson.admin || null;
    setMe(current);
    if (current?.role === "super_admin") {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const d = await res.json();
        setUsers(d.users || []);
        setLoginLogs(d.loginLogs || []);
        setActivityLogs(d.activityLogs || []);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser) return;
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatus({ type: "err", text: json.error || "Gagal menambah admin." });
    } else {
      setNewUser(null);
      setStatus({ type: "ok", text: "Akun admin baru berhasil dibuat." });
      load();
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwTarget) return;
    const res = await fetch(`/api/admin/users/${pwTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pwTarget.password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatus({ type: "err", text: json.error || "Gagal mengubah kata sandi." });
    } else {
      setPwTarget(null);
      setStatus({ type: "ok", text: "Kata sandi berhasil diperbarui!" });
    }
  };

  const handleRoleToggle = async (u: AdminUserPublic, role: AdminRole) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      setStatus({ type: "ok", text: `Hak akses ${u.name} diperbarui.` });
      load();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/users/${deleteTarget.id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      setStatus({ type: "err", text: json.error || "Gagal menghapus akun." });
    } else {
      setDeleteTarget(null);
      setStatus({ type: "ok", text: "Akun admin dihapus." });
      load();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat data akun...
      </div>
    );
  }

  return (
    <div className="space-y-7 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            {me?.role === "super_admin" ? "Manajemen Admin & Audit" : "Akun & Kata Sandi"}
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Kelola akun pengelola, hak akses berbasis peran, ganti kata sandi, dan pantau riwayat audit.
          </p>
        </div>
        {me?.role === "super_admin" && (
          <button
            type="button"
            onClick={() => setNewUser({ name: "", email: "", password: "", role: "editor" })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah Admin
          </button>
        )}
      </div>

      {status && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3.5 text-[13.5px] font-medium ${
            status.type === "ok"
              ? "border-[#B7D1BE] bg-[#EEF3EF] text-[#1B4332]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {status.type === "ok" && <CheckCircle2 className="h-4.5 w-4.5" />}
          <span>{status.text}</span>
        </div>
      )}

      {me?.role !== "super_admin" ? (
        <div className="rounded-3xl border border-[#DFDDD3] bg-white p-7 max-w-lg space-y-4">
          <h2 className="font-serif text-xl text-[#102A1F]">{me?.name}</h2>
          <p className="text-[14px] text-[#4E5E56]">
            Email: {me?.email} • Peran: <strong>{me?.role}</strong>
          </p>
          <button
            type="button"
            onClick={() => me && setPwTarget({ id: me.id, name: me.name, password: "" })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-2.5 text-[13.5px] font-semibold text-white cursor-pointer"
          >
            <KeyRound className="h-4 w-4" /> Ubah Kata Sandi Saya
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "users" as const, label: `Daftar Admin (${users.length})` },
              { id: "login" as const, label: "Riwayat Login" },
              { id: "activity" as const, label: "Riwayat Aktivitas" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold cursor-pointer ${
                  tab === t.id
                    ? "bg-[#1B4332] text-[#F8F5EE]"
                    : "bg-white border border-[#DFDDD3] text-[#102A1F]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "users" && (
            <div className="overflow-x-auto rounded-3xl border border-[#DFDDD3] bg-white shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EFECE4] bg-[#F8F5EE]/80 text-[12px] font-bold uppercase tracking-[0.08em] text-[#5C6D64]">
                    <th className="px-5 py-3.5">Nama & Email</th>
                    <th className="px-4 py-3.5">Hak Akses (Role)</th>
                    <th className="px-4 py-3.5">Login Terakhir</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4] text-[13.5px]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#102A1F]">{u.name}</p>
                        <p className="text-[12.5px] text-[#6E7F76]">{u.email}</p>
                      </td>
                      <td className="px-4 py-4">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleToggle(u, e.target.value as AdminRole)}
                          disabled={u.id === me?.id}
                          className="rounded-lg border border-[#D8DCD6] px-2.5 py-1.5 text-[12.5px] font-semibold"
                        >
                          <option value="super_admin">Super Admin</option>
                          <option value="editor">Editor Konten</option>
                          <option value="viewer">Viewer (Baca Saja)</option>
                        </select>
                      </td>
                      <td className="px-4 py-4 text-[#4E5E56] text-[12.5px]">
                        {u.last_login_at ? u.last_login_at.slice(0, 16) : "Belum pernah"}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPwTarget({ id: u.id, name: u.name, password: "" })}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DFDDD3] px-3 py-1.5 text-[12px] font-semibold text-[#1B4332] cursor-pointer"
                          >
                            <KeyRound className="h-3.5 w-3.5" /> Sandi
                          </button>
                          {u.id !== me?.id && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(u)}
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "login" && (
            <div className="overflow-x-auto rounded-3xl border border-[#DFDDD3] bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[#EFECE4] bg-[#F8F5EE]/80 text-[11.5px] font-bold uppercase text-[#5C6D64]">
                    <th className="px-5 py-3">Waktu</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {loginLogs.map((l) => (
                    <tr key={l.id}>
                      <td className="px-5 py-3 text-[#4E5E56] whitespace-nowrap">{l.created_at}</td>
                      <td className="px-4 py-3 font-medium">{l.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            l.status === "success"
                              ? "bg-[#EEF3EF] text-[#1B4332]"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {l.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[#6E7F76]">{l.ip_address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "activity" && (
            <div className="overflow-x-auto rounded-3xl border border-[#DFDDD3] bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[#EFECE4] bg-[#F8F5EE]/80 text-[11.5px] font-bold uppercase text-[#5C6D64]">
                    <th className="px-5 py-3">Waktu</th>
                    <th className="px-4 py-3">Admin</th>
                    <th className="px-4 py-3">Aksi</th>
                    <th className="px-4 py-3">Modul</th>
                    <th className="px-4 py-3">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {activityLogs.map((a) => (
                    <tr key={a.id}>
                      <td className="px-5 py-3 text-[#4E5E56] whitespace-nowrap">{a.created_at}</td>
                      <td className="px-4 py-3 font-medium">{a.admin_name}</td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-[#EEF3EF] px-2 py-0.5 text-[11px] font-bold text-[#1B4332]">
                          {a.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#7A5236]">{a.entity}</td>
                      <td className="px-4 py-3 text-[#4E5E56]">{a.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {newUser && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h3 className="font-serif text-xl">Tambah Akun Admin</h3>
              <button type="button" onClick={() => setNewUser(null)} className="cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <input required placeholder="Nama lengkap" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]" />
            <input required type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]" />
            <input required minLength={8} type="password" placeholder="Password (min. 8 karakter)" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]" />
            <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value as AdminRole })} className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]">
              <option value="editor">Editor Konten</option>
              <option value="viewer">Viewer (Baca Saja)</option>
              <option value="super_admin">Super Admin</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setNewUser(null)} className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer">Batal</button>
              <button type="submit" className="rounded-xl bg-[#1B4332] px-5 py-2 text-[13.5px] font-bold text-white cursor-pointer">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {pwTarget && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleUpdatePassword} className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h3 className="font-serif text-xl">Ubah Kata Sandi: {pwTarget.name}</h3>
              <button type="button" onClick={() => setPwTarget(null)} className="cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <input required minLength={8} type="password" placeholder="Kata sandi baru (min. 8 karakter)" value={pwTarget.password} onChange={(e) => setPwTarget({ ...pwTarget, password: e.target.value })} className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setPwTarget(null)} className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer">Batal</button>
              <button type="submit" className="rounded-xl bg-[#1B4332] px-5 py-2 text-[13.5px] font-bold text-white cursor-pointer">Simpan Sandi</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Akun Admin?"
        description={`Akun "${deleteTarget?.email}" akan dihapus permanen.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
