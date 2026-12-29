"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { AdminLangBar } from "@/components/admin/AdminLangBar";
import type { AboutPageContent, TeamMember } from "@/lib/types";

export default function AdminTentangPage() {
  const [aboutId, setAboutId] = useState<AboutPageContent | null>(null);
  const [aboutEn, setAboutEn] = useState<AboutPageContent | null>(null);
  const [editLang, setEditLang] = useState<"id" | "en">("en");
  const [memberLang, setMemberLang] = useState<"id" | "en">("en");
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [memberTranslating, setMemberTranslating] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [editingMember, setEditingMember] = useState<Partial<TeamMember> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);

  const loadAll = async () => {
    const [aRes, tRes] = await Promise.all([
      fetch("/api/admin/settings?section=about&bilingual=1"),
      fetch("/api/admin/team"),
    ]);
    const aJson = await aRes.json();
    const tJson = await tRes.json();
    setAboutId(aJson.id);
    setAboutEn(aJson.en);
    setTeam(tJson.items || []);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const about = editLang === "en" ? aboutEn : aboutId;
  const setAbout = (next: AboutPageContent) => {
    if (editLang === "en") setAboutEn(next);
    else setAboutId(next);
  };

  const handleAutoTranslateAbout = async () => {
    if (!aboutId || !aboutEn) return;
    setTranslating(true);
    const from = editLang === "en" ? "id" : "en";
    const to = editLang;
    const src = from === "id" ? aboutId : aboutEn;
    const texts = [
      src.profile_title,
      src.profile_intro,
      src.profile_body.join("\n\n"),
      src.history_title,
      src.history_intro,
      src.vision,
      src.missions.join("\n"),
      src.objectives.join("\n"),
      src.structure_title,
      src.structure_intro,
      ...src.history_milestones.flatMap((m) => [m.title, m.description]),
      ...src.structure_nodes.flatMap((n) => [n.title, n.names, n.description]),
    ];
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, texts }),
      });
      const json = await res.json();
      if (res.ok) {
        let idx = 10;
        const history_milestones = src.history_milestones.map((m) => ({
          year: m.year,
          title: json.texts[idx++] ?? m.title,
          description: json.texts[idx++] ?? m.description,
        }));
        const structure_nodes = src.structure_nodes.map((n) => ({
          level: n.level,
          title: json.texts[idx++] ?? n.title,
          names: json.texts[idx++] ?? n.names,
          description: json.texts[idx++] ?? n.description,
        }));
        const next: AboutPageContent = {
          ...src,
          profile_image: aboutId.profile_image,
          profile_title: json.texts[0] ?? src.profile_title,
          profile_intro: json.texts[1] ?? src.profile_intro,
          profile_body: String(json.texts[2] ?? "").split(/\n\n+/).map((s) => s.trim()).filter(Boolean),
          history_title: json.texts[3] ?? src.history_title,
          history_intro: json.texts[4] ?? src.history_intro,
          vision: json.texts[5] ?? src.vision,
          missions: String(json.texts[6] ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
          objectives: String(json.texts[7] ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
          structure_title: json.texts[8] ?? src.structure_title,
          structure_intro: json.texts[9] ?? src.structure_intro,
          history_milestones,
          structure_nodes,
        };
        if (to === "en") setAboutEn(next);
        else setAboutId(next);
        setStatus({
          type: "ok",
          text: `Konten Tentang diterjemahkan (${from.toUpperCase()} → ${to.toUpperCase()}). Klik Simpan Konten Tentang.`,
        });
      }
    } finally {
      setTranslating(false);
    }
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aboutId || !aboutEn) return;
    setSaving(true);
    setStatus(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "about", data: aboutId, dataEn: aboutEn }),
    });
    const json = await res.json();
    if (res.ok) {
      if (json.id) setAboutId(json.id);
      if (json.en) setAboutEn(json.en);
      setStatus({ type: "ok", text: "Konten halaman Tentang (ID & EN) berhasil diperbarui!" });
    } else {
      setStatus({ type: "err", text: json.error || "Gagal menyimpan." });
    }
    setSaving(false);
  };

  const handleAutoTranslateMember = async () => {
    if (!editingMember) return;
    setMemberTranslating(true);
    const from = memberLang === "en" ? "id" : "en";
    const to = memberLang;
    const texts = [
      from === "id" ? editingMember.role || "" : editingMember.role_en || editingMember.role || "",
      from === "id"
        ? editingMember.division || ""
        : editingMember.division_en || editingMember.division || "",
      from === "id" ? editingMember.bio || "" : editingMember.bio_en || editingMember.bio || "",
    ];
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, texts }),
      });
      const json = await res.json();
      if (res.ok) {
        setEditingMember((prev) =>
          prev
            ? to === "en"
              ? {
                  ...prev,
                  role_en: json.texts[0] ?? prev.role_en,
                  division_en: json.texts[1] ?? prev.division_en,
                  bio_en: json.texts[2] ?? prev.bio_en,
                }
              : {
                  ...prev,
                  role: json.texts[0] ?? prev.role,
                  division: json.texts[1] ?? prev.division,
                  bio: json.texts[2] ?? prev.bio,
                }
            : prev
        );
      }
    } finally {
      setMemberTranslating(false);
    }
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
          role_en: editingMember.role_en || "",
          division: editingMember.division || "Pengurus Inti",
          division_en: editingMember.division_en || "",
          bio: editingMember.bio || "",
          bio_en: editingMember.bio_en || "",
          photo_url: editingMember.photo_url || "",
          sort_order: Number(editingMember.sort_order ?? team.length + 1),
        }),
      }
    );
    if (res.ok) {
      setEditingMember(null);
      setStatus({
        type: "ok",
        text: isEdit ? "Data pengurus (ID & EN) diperbarui." : "Pengurus baru ditambahkan.",
      });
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

  if (loading || !about || !aboutId || !aboutEn) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat data Tentang & Tim...
      </div>
    );
  }

  return (
    <div className="space-y-9 max-w-5xl">
      <div>
        <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
          Manajemen Tentang & Tim
        </h1>
        <p className="mt-1 text-[14.5px] text-[#4E5E56]">
          Kelola profil yayasan, sejarah, visi & misi, tujuan, struktur organisasi, dan pengurus (ID & EN).
        </p>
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

      <form
        onSubmit={handleSaveAbout}
        className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE4] pb-3">
          <h2 className="font-serif text-xl text-[#102A1F]">
            Profil, Visi, Misi, Tujuan & Sejarah
          </h2>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-2.5 text-[13px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Simpan Konten Tentang</span>
          </button>
        </div>

        <AdminLangBar
          lang={editLang}
          onChange={setEditLang}
          onAutoTranslate={handleAutoTranslateAbout}
          translating={translating}
        />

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
            <label className="mb-1 block text-[12.5px] font-semibold">Foto Utama Profil (Umum)</label>
            <MediaUploader
              value={aboutId.profile_image}
              onChange={(url) => {
                setAboutId({ ...aboutId, profile_image: url });
                setAboutEn({ ...aboutEn, profile_image: url });
              }}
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
            <h3 className="text-[14px] font-bold text-[#102A1F]">Linimasa / Pilar</h3>
            <button
              type="button"
              onClick={() => {
                const blank = { year: "05", title: "", description: "" };
                setAboutId({ ...aboutId, history_milestones: [...aboutId.history_milestones, blank] });
                setAboutEn({ ...aboutEn, history_milestones: [...aboutEn.history_milestones, blank] });
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#EEF3EF] px-3 py-1.5 text-[12px] font-semibold text-[#1B4332] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Item
            </button>
          </div>
          {about.history_milestones.map((ms, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 bg-[#F8F5EE] p-3.5 rounded-2xl items-start"
            >
              <input
                type="text"
                value={ms.year}
                onChange={(e) => {
                  const nextId = [...aboutId.history_milestones];
                  const nextEn = [...aboutEn.history_milestones];
                  if (nextId[idx]) nextId[idx] = { ...nextId[idx], year: e.target.value };
                  if (nextEn[idx]) nextEn[idx] = { ...nextEn[idx], year: e.target.value };
                  setAboutId({ ...aboutId, history_milestones: nextId });
                  setAboutEn({ ...aboutEn, history_milestones: nextEn });
                }}
                placeholder="No/Tahun"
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
                placeholder="Judul"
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
                onClick={() => {
                  setAboutId({
                    ...aboutId,
                    history_milestones: aboutId.history_milestones.filter((_, i) => i !== idx),
                  });
                  setAboutEn({
                    ...aboutEn,
                    history_milestones: aboutEn.history_milestones.filter((_, i) => i !== idx),
                  });
                }}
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
              onClick={() => {
                const blank = {
                  level: `0${aboutId.structure_nodes.length + 1}`,
                  title: "",
                  names: "",
                  description: "",
                };
                setAboutId({ ...aboutId, structure_nodes: [...aboutId.structure_nodes, blank] });
                setAboutEn({ ...aboutEn, structure_nodes: [...aboutEn.structure_nodes, blank] });
              }}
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
                    const nextId = [...aboutId.structure_nodes];
                    const nextEn = [...aboutEn.structure_nodes];
                    if (nextId[idx]) nextId[idx] = { ...nextId[idx], level: e.target.value };
                    if (nextEn[idx]) nextEn[idx] = { ...nextEn[idx], level: e.target.value };
                    setAboutId({ ...aboutId, structure_nodes: nextId });
                    setAboutEn({ ...aboutEn, structure_nodes: nextEn });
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
                  onClick={() => {
                    setAboutId({
                      ...aboutId,
                      structure_nodes: aboutId.structure_nodes.filter((_, i) => i !== idx),
                    });
                    setAboutEn({
                      ...aboutEn,
                      structure_nodes: aboutEn.structure_nodes.filter((_, i) => i !== idx),
                    });
                  }}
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
            <p className="text-[13px] text-[#6E7F76]">
              Unggah foto pengurus dan perbarui profil (ID & EN).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setMemberLang("en");
              setEditingMember({
                name: "",
                role: "",
                role_en: "",
                division: "Pengurus Inti",
                division_en: "Board of Executives",
                bio: "",
                bio_en: "",
                photo_url: "",
                sort_order: team.length + 1,
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4332] px-4 py-2.5 text-[13px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah Pengurus
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {team.map((m) => (
            <div
              key={m.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#EFECE4] bg-[#F8F5EE]/60 p-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                {m.photo_url ? (
                  <img
                    src={m.photo_url}
                    alt={m.name}
                    className="h-12 w-12 rounded-xl object-cover shrink-0"
                  />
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
                  onClick={() => {
                    setMemberLang("en");
                    setEditingMember(m);
                  }}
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
            <AdminLangBar
              compact
              lang={memberLang}
              onChange={setMemberLang}
              onAutoTranslate={handleAutoTranslateMember}
              translating={memberTranslating}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                required={memberLang === "id"}
                placeholder={memberLang === "en" ? "Role (English)" : "Jabatan (Indonesia)"}
                value={
                  memberLang === "en" ? editingMember.role_en || "" : editingMember.role || ""
                }
                onChange={(e) =>
                  setEditingMember(
                    memberLang === "en"
                      ? { ...editingMember, role_en: e.target.value }
                      : { ...editingMember, role: e.target.value }
                  )
                }
                className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
              />
              <input
                placeholder={memberLang === "en" ? "Division (English)" : "Divisi (Indonesia)"}
                value={
                  memberLang === "en"
                    ? editingMember.division_en || ""
                    : editingMember.division || ""
                }
                onChange={(e) =>
                  setEditingMember(
                    memberLang === "en"
                      ? { ...editingMember, division_en: e.target.value }
                      : { ...editingMember, division: e.target.value }
                  )
                }
                className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <textarea
              rows={3}
              placeholder={memberLang === "en" ? "Short biography (English)" : "Biografi singkat (Indonesia)"}
              value={memberLang === "en" ? editingMember.bio_en || "" : editingMember.bio || ""}
              onChange={(e) =>
                setEditingMember(
                  memberLang === "en"
                    ? { ...editingMember, bio_en: e.target.value }
                    : { ...editingMember, bio: e.target.value }
                )
              }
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
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#1B4332] px-5 py-2 text-[13.5px] font-bold text-white cursor-pointer"
              >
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
