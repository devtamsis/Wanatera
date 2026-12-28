"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { AboutPageContent, TeamMember } from "@/lib/types";

export default function AdminTentangPage() {
  const [about, setAbout] = useState<AboutPageContent | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [editingMember, setEditingMember] = useState<Partial<TeamMember> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);

  const loadAll = async () => {
    const [aRes, tRes] = await Promise.all([
      fetch("/api/admin/settings?section=about"),
      fetch("/api/admin/team"),
    ]);
    const aJson = await aRes.json();
    const tJson = await tRes.json();
    setAbout(aJson);
    setTeam(tJson.items || []);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!about) return;
    setSaving(true);
    setStatus(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "about", data: about }),
    });
    const json = await res.json();
    setStatus(
      res.ok
        ? { type: "ok", text: "Konten halaman Tentang berhasil diperbarui!" }
        : { type: "err", text: json.error || "Gagal menyimpan." }
    );
    setSaving(false);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    const isEdit = Boolean(editingMember.id);
    const res = await fetch(
      isEdit ? `/api/admin/team/${editingMember.id}` : "/api/admin/team",
      {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingMember.name || "",
          role: editingMember.role || "",
          division: editingMember.division || "Pengurus Inti",
          bio: editingMember.bio || "",
          photo_url: editingMember.photo_url || "",
          sort_order: Number(editingMember.sort_order ?? team.length + 1),
        }),
      }
    );
    if (res.ok) {
      setEditingMember(null);
      setStatus({ type: "ok", text: isEdit ? "Data pengurus diperbarui." : "Pengurus baru ditambahkan." });
      loadAll();
    } else {
      const json = await res.json();
      setStatus({ type: "err", text: json.error || "Gagal menyimpan pengurus." });
    }
  };

  const handleDeleteMember = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/team/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteTarget(null);
      setStatus({ type: "ok", text: "Data pengurus dihapus." });
      loadAll();
    }
  };

  if (loading || !about) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat data Tentang & Tim...
      </div>
    );
  }

  return (
    <div className="space-y-9 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Tentang & Tim
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Kelola profil yayasan, sejarah, visi & misi, tujuan, struktur organisasi, dan pengurus.
          </p>
        </div>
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

      <form onSubmit={handleSaveAbout} className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
          <h2 className="font-serif text-xl text-[#102A1F]">Profil, Visi, Misi, Tujuan & Sejarah</h2>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-2.5 text-[13px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Simpan Konten Tentang</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Profil</label>
            <input
              type="text"
              value={about.profile_title}
              onChange={(e) => setAbout({ ...about, profile_title: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Foto Utama Profil</label>
            <MediaUploader
              value={about.profile_image}
              onChange={(url) => setAbout({ ...about, profile_image: url })}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Pengantar Profil</label>
          <textarea
            rows={2}
            value={about.profile_intro}
            onChange={(e) => setAbout({ ...about, profile_intro: e.target.value })}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">
            Isi Profil (pisahkan paragraf dengan baris kosong)
          </label>
          <textarea
            rows={5}
            value={about.profile_body.join("\n\n")}
            onChange={(e) =>
              setAbout({
                ...about,
                profile_body: e.target.value.split(/\n\n+/).map((s) => s.trim()).filter(Boolean),
              })
            }
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Visi Yayasan</label>
          <textarea
            rows={2}
            value={about.vision}
            onChange={(e) => setAbout({ ...about, vision: e.target.value })}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">
              Misi Yayasan (1 baris = 1 poin)
            </label>
            <textarea
              rows={5}
              value={about.missions.join("\n")}
              onChange={(e) =>
                setAbout({
                  ...about,
                  missions: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13.5px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">
              Tujuan Organisasi (1 baris = 1 poin)
            </label>
            <textarea
              rows={5}
              value={about.objectives.join("\n")}
              onChange={(e) =>
                setAbout({
                  ...about,
                  objectives: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13.5px]"
            />
          </div>
        </div>

        {/* History Milestones */}
        <div className="pt-3 space-y-3 border-t border-[#EFECE4]">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-[#102A1F]">Linimasa Sejarah</h3>
            <button
              type="button"
              onClick={() =>
                setAbout({
                  ...about,
                  history_milestones: [
                    ...about.history_milestones,
                    { year: "2027", title: "", description: "" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-[#EEF3EF] px-3 py-1.5 text-[12px] font-semibold text-[#1B4332] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Tahun
            </button>
          </div>
          {about.history_milestones.map((ms, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 bg-[#F8F5EE] p-3.5 rounded-2xl items-start">
              <input
                type="text"
                value={ms.year}
                onChange={(e) => {
                  const next = [...about.history_milestones];
                  next[idx] = { ...next[idx], year: e.target.value };
                  setAbout({ ...about, history_milestones: next });
                }}
                placeholder="Tahun"
                className="sm:col-span-2 rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px] font-bold"
              />
              <input
                type="text"
                value={ms.title}
                onChange={(e) => {
                  const next = [...about.history_milestones];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setAbout({ ...about, history_milestones: next });
                }}
                placeholder="Judul tonggak sejarah"
                className="sm:col-span-4 rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
              />
              <input
                type="text"
                value={ms.description}
                onChange={(e) => {
                  const next = [...about.history_milestones];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setAbout({ ...about, history_milestones: next });
                }}
                placeholder="Deskripsi singkat"
                className="sm:col-span-5 rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
              />
              <button
                type="button"
                onClick={() =>
                  setAbout({
                    ...about,
                    history_milestones: about.history_milestones.filter((_, i) => i !== idx),
                  })
                }
                className="sm:col-span-1 p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Org Structure Nodes */}
        <div className="pt-3 space-y-3 border-t border-[#EFECE4]">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-[#102A1F]">Struktur Organisasi</h3>
            <button
              type="button"
              onClick={() =>
                setAbout({
                  ...about,
                  structure_nodes: [
                    ...about.structure_nodes,
                    { level: `0${about.structure_nodes.length + 1}`, title: "", names: "", description: "" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-[#EEF3EF] px-3 py-1.5 text-[12px] font-semibold text-[#1B4332] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Unit
            </button>
          </div>
          {about.structure_nodes.map((node, idx) => (
            <div key={idx} className="rounded-2xl bg-[#F8F5EE] p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={node.level}
                  onChange={(e) => {
                    const next = [...about.structure_nodes];
                    next[idx] = { ...next[idx], level: e.target.value };
                    setAbout({ ...about, structure_nodes: next });
                  }}
                  className="w-16 rounded-lg border border-[#D8DCD6] bg-white px-2.5 py-1.5 text-[13px] font-bold"
                />
                <input
                  type="text"
                  value={node.title}
                  placeholder="Nama Dewan / Divisi"
                  onChange={(e) => {
                    const next = [...about.structure_nodes];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setAbout({ ...about, structure_nodes: next });
                  }}
                  className="flex-1 rounded-lg border border-[#D8DCD6] bg-white px-3 py-1.5 text-[13.5px] font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAbout({
                      ...about,
                      structure_nodes: about.structure_nodes.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={node.names}
                placeholder="Nama pejabat / divisi terkait"
                onChange={(e) => {
                  const next = [...about.structure_nodes];
                  next[idx] = { ...next[idx], names: e.target.value };
                  setAbout({ ...about, structure_nodes: next });
                }}
                className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-1.5 text-[13px]"
              />
              <input
                type="text"
                value={node.description}
                placeholder="Deskripsi peran"
                onChange={(e) => {
                  const next = [...about.structure_nodes];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setAbout({ ...about, structure_nodes: next });
                }}
                className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-1.5 text-[13px]"
              />
            </div>
          ))}
        </div>
      </form>

      {/* Team Members CRUD */}
      <div className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
          <div>
            <h2 className="font-serif text-xl text-[#102A1F]">Tim & Pengurus Yayasan</h2>
            <p className="text-[13px] text-[#6E7F76]">Unggah foto pengurus dan perbarui profil singkat.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingMember({ name: "", role: "", division: "Pengurus Inti", bio: "", photo_url: "", sort_order: team.length + 1 })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4332] px-4 py-2.5 text-[13px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah Pengurus
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {team.map((m) => (
            <div key={m.id} className="flex items-start justify-between gap-3 rounded-2xl border border-[#EFECE4] bg-[#F8F5EE]/60 p-4">
              <div className="flex items-center gap-3 min-w-0">
                {m.photo_url ? (
                  <img src={m.photo_url} alt={m.name} className="h-12 w-12 rounded-xl object-cover shrink-0" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1B4332] text-[#F8F5EE] font-serif font-semibold">
                    {m.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-[14.5px] text-[#102A1F] truncate">{m.name}</p>
                  <p className="text-[12.5px] text-[#7A5236] truncate">{m.role}</p>
                  <p className="text-[11px] text-[#52796F]">{m.division}</p>
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingMember(m)}
                  className="rounded-lg border border-[#DFDDD3] bg-white p-2 text-[#1B4332] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(m)}
                  className="rounded-lg border border-red-200 bg-white p-2 text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveMember}
            className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h3 className="font-serif text-xl text-[#102A1F]">
                {editingMember.id ? "Edit Pengurus" : "Tambah Pengurus Baru"}
              </h3>
              <button type="button" onClick={() => setEditingMember(null)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              required
              placeholder="Nama lengkap & gelar"
              value={editingMember.name || ""}
              onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Jabatan"
                value={editingMember.role || ""}
                onChange={(e) => setEditingMember({ ...editingMember, role: e.target.value })}
                className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
              />
              <input
                placeholder="Divisi"
                value={editingMember.division || ""}
                onChange={(e) => setEditingMember({ ...editingMember, division: e.target.value })}
                className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Biografi singkat"
              value={editingMember.bio || ""}
              onChange={(e) => setEditingMember({ ...editingMember, bio: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />
            <div>
              <label className="mb-1 block text-[12px] font-semibold">Foto Pengurus</label>
              <MediaUploader
                value={editingMember.photo_url || ""}
                onChange={(url) => setEditingMember({ ...editingMember, photo_url: url })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingMember(null)} className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer">
                Batal
              </button>
              <button type="submit" className="rounded-xl bg-[#1B4332] px-5 py-2 text-[13.5px] font-bold text-white cursor-pointer">
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Data Pengurus?"
        description={`"${deleteTarget?.name}" akan dihapus dari halaman Tentang Kami.`}
        onConfirm={handleDeleteMember}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
