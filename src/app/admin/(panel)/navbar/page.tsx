"use client";

import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { NavItem } from "@/lib/types";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { AdminLangBar } from "@/components/admin/AdminLangBar";

export default function AdminNavbarPage() {
  const [items, setItems] = useState<NavItem[]>([]);
  const [editLang, setEditLang] = useState<"id" | "en">("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NavItem | null>(null);

  const [newLabel, setNewLabel] = useState("");
  const [newLabelEn, setNewLabelEn] = useState("");
  const [newHref, setNewHref] = useState("/");
  const [newParentId, setNewParentId] = useState<string>("");

  const load = () => {
    fetch("/api/admin/navbar")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const topItems = items
    .filter((i) => i.parent_id === null)
    .sort((a, b) => a.sort_order - b.sort_order);

  const updateField = (id: number, patch: Partial<NavItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const move = (list: NavItem[], index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const swapped = [...list];
    const tmp = swapped[index].sort_order;
    swapped[index] = { ...swapped[index], sort_order: swapped[target].sort_order };
    swapped[target] = { ...swapped[target], sort_order: tmp };
    if (swapped[index].sort_order === swapped[target].sort_order) {
      swapped.forEach((it, idx) => {
        it.sort_order = idx + 1;
      });
    }
    const map = new Map(swapped.map((x) => [x.id, x]));
    setItems((prev) => prev.map((it) => map.get(it.id) || it));
  };

  const handleAutoTranslate = async () => {
    if (items.length === 0) return;
    setTranslating(true);
    setStatus(null);
    const from = editLang === "en" ? "id" : "en";
    const to = editLang;
    const texts = items.map((it) => (from === "id" ? it.label : it.label_en || it.label));
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, texts }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems((prev) =>
          prev.map((it, i) =>
            to === "en"
              ? { ...it, label_en: data.texts[i] ?? it.label_en }
              : { ...it, label: data.texts[i] ?? it.label }
          )
        );
        setStatus({
          type: "ok",
          text: `Label navbar diterjemahkan (${from.toUpperCase()} → ${to.toUpperCase()}). Klik Simpan Perubahan.`,
        });
      }
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    const res = await fetch("/api/admin/navbar", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus({ type: "err", text: data.error || "Gagal menyimpan." });
    } else {
      setItems(data.items || items);
      setStatus({
        type: "ok",
        text: "Navigasi website berhasil diperbarui untuk versi English & Indonesia!",
      });
    }
    setSaving(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    const parentId = newParentId ? Number(newParentId) : null;
    const res = await fetch("/api/admin/navbar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: newLabel.trim(),
        label_en: newLabelEn.trim(),
        href: newHref.trim() || "/",
        parent_id: parentId,
        sort_order: items.length + 1,
        is_active: true,
        is_dropdown: false,
      }),
    });
    if (res.ok) {
      setNewLabel("");
      setNewLabelEn("");
      setNewHref("/");
      setNewParentId("");
      setStatus({ type: "ok", text: "Menu baru berhasil ditambahkan (ID & EN diselaraskan)!" });
      load();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/navbar/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteTarget(null);
      setStatus({ type: "ok", text: "Menu berhasil dihapus." });
      load();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat menu navigasi...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">Manajemen Navbar</h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Ubah nama menu (English & Indonesia), urutan, tautan tujuan, dan submenu dropdown.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Simpan Urutan & Perubahan</span>
        </button>
      </div>

      <AdminLangBar
        lang={editLang}
        onChange={setEditLang}
        onAutoTranslate={handleAutoTranslate}
        translating={translating}
      />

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

      {/* Existing Menus */}
      <div className="space-y-4">
        {topItems.map((parent, idx) => {
          const children = items
            .filter((c) => c.parent_id === parent.id)
            .sort((a, b) => a.sort_order - b.sort_order);
          return (
            <div key={parent.id} className="rounded-3xl border border-[#DFDDD3] bg-white p-5 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-3">
                  <input
                    type="text"
                    placeholder={editLang === "en" ? "English Label" : "Label Indonesia"}
                    value={editLang === "en" ? parent.label_en ?? "" : parent.label}
                    onChange={(e) =>
                      updateField(
                        parent.id,
                        editLang === "en" ? { label_en: e.target.value } : { label: e.target.value }
                      )
                    }
                    className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px] font-semibold"
                  />
                </div>
                <div className="md:col-span-4">
                  <input
                    type="text"
                    value={parent.href}
                    onChange={(e) => updateField(parent.id, { href: e.target.value })}
                    className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13.5px]"
                  />
                </div>
                <div className="md:col-span-2 flex items-center gap-2 text-[12.5px]">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={parent.is_active === 1}
                      onChange={(e) =>
                        updateField(parent.id, { is_active: e.target.checked ? 1 : 0 })
                      }
                      className="accent-[#1B4332]"
                    />
                    Aktif
                  </label>
                </div>
                <div className="md:col-span-3 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => move(topItems, idx, -1)}
                    className="rounded-lg border border-[#DFDDD3] p-2 hover:bg-[#F8F5EE] cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(topItems, idx, 1)}
                    className="rounded-lg border border-[#DFDDD3] p-2 hover:bg-[#F8F5EE] cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(parent)}
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {children.length > 0 && (
                <div className="ml-4 sm:ml-8 border-l-2 border-[#DCE6DE] pl-4 space-y-2 pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A5236]">
                    Submenu Dropdown
                  </p>
                  {children.map((child, cIdx) => (
                    <div
                      key={child.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center bg-[#F8F5EE]/70 rounded-xl p-2.5"
                    >
                      <div className="md:col-span-4">
                        <input
                          type="text"
                          value={editLang === "en" ? child.label_en ?? "" : child.label}
                          onChange={(e) =>
                            updateField(
                              child.id,
                              editLang === "en"
                                ? { label_en: e.target.value }
                                : { label: e.target.value }
                            )
                          }
                          className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-1.5 text-[13.5px]"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <input
                          type="text"
                          value={child.href}
                          onChange={(e) => updateField(child.id, { href: e.target.value })}
                          className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-1.5 text-[13px]"
                        />
                      </div>
                      <div className="md:col-span-1 text-[12px]">
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={child.is_active === 1}
                            onChange={(e) =>
                              updateField(child.id, { is_active: e.target.checked ? 1 : 0 })
                            }
                            className="accent-[#1B4332]"
                          />
                          On
                        </label>
                      </div>
                      <div className="md:col-span-3 flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => move(children, cIdx, -1)}
                          className="rounded p-1.5 bg-white border border-[#DFDDD3] cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(children, cIdx, 1)}
                          className="rounded p-1.5 bg-white border border-[#DFDDD3] cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(child)}
                          className="rounded p-1.5 bg-white border border-red-200 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add New Menu */}
      <form
        onSubmit={handleAdd}
        className="rounded-3xl border border-[#DFDDD3] bg-[#EEF3EF]/70 p-6 space-y-4"
      >
        <h2 className="font-serif text-lg font-medium text-[#102A1F]">Tambah Item Menu Baru</h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Label (ID)"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className="rounded-xl border border-[#D8DCD6] bg-white px-3.5 py-2.5 text-[14px]"
          />
          <input
            type="text"
            placeholder="Label (EN, opsional)"
            value={newLabelEn}
            onChange={(e) => setNewLabelEn(e.target.value)}
            className="rounded-xl border border-[#D8DCD6] bg-white px-3.5 py-2.5 text-[14px]"
          />
          <input
            type="text"
            placeholder="Tautan (/artikel)"
            value={newHref}
            onChange={(e) => setNewHref(e.target.value)}
            className="rounded-xl border border-[#D8DCD6] bg-white px-3.5 py-2.5 text-[14px]"
          />
          <select
            value={newParentId}
            onChange={(e) => setNewParentId(e.target.value)}
            className="rounded-xl border border-[#D8DCD6] bg-white px-3.5 py-2.5 text-[14px]"
          >
            <option value="">Menu Utama</option>
            {topItems
              .filter((t) => t.is_dropdown === 1)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  Submenu: {t.label}
                </option>
              ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B4332] px-4 py-2.5 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah
          </button>
        </div>
      </form>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Item Menu?"
        description={`Menu "${deleteTarget?.label}" akan dihapus dari navigasi website.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
