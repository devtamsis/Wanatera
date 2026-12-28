"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Mail, MailOpen, Star, Trash2, ExternalLink } from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { MessageItem } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/media";

export default function AdminPesanPage() {
  const [items, setItems] = useState<MessageItem[]>([]);
  const [filter, setFilter] = useState<"all" | "unread" | "read" | "starred">("all");
  const [source, setSource] = useState<"all" | "kontak" | "customer_service">("all");
  const [selected, setSelected] = useState<MessageItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MessageItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const load = () => {
    setLoading(true);
    fetch(`/api/admin/messages?filter=${filter}&source=${source}`)
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, source]);

  const patchMessage = async (msg: MessageItem, patch: { is_read?: boolean; is_starred?: boolean }) => {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const updated = {
        ...msg,
        is_read: patch.is_read !== undefined ? (patch.is_read ? 1 : 0) : msg.is_read,
        is_starred: patch.is_starred !== undefined ? (patch.is_starred ? 1 : 0) : msg.is_starred,
      };
      setItems((prev) => prev.map((it) => (it.id === msg.id ? updated : it)));
      if (selected?.id === msg.id) setSelected(updated);
    }
  };

  const openMessage = (msg: MessageItem) => {
    setSelected(msg);
    if (msg.is_read === 0) {
      patchMessage(msg, { is_read: true });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/messages/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      setToast("Pesan berhasil dihapus.");
      setTimeout(() => setToast(""), 3000);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Pesan Masuk
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Seluruh pesan dari formulir Kontak dan layanan Customer Service pengunjung.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="rounded-xl border border-[#DFDDD3] bg-white px-3.5 py-2 text-[13px] font-semibold"
          >
            <option value="all">Semua Status</option>
            <option value="unread">Belum Dibaca</option>
            <option value="read">Sudah Dibaca</option>
            <option value="starred">Ditandai Bintang</option>
          </select>
          <select
            value={source}
            onChange={(e) => setSource(e.target.value as typeof source)}
            className="rounded-xl border border-[#DFDDD3] bg-white px-3.5 py-2 text-[13px] font-semibold"
          >
            <option value="all">Semua Sumber</option>
            <option value="kontak">Formulir Kontak</option>
            <option value="customer_service">Customer Service</option>
          </select>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#B7D1BE] bg-[#EEF3EF] px-4 py-3 text-[13.5px] font-medium text-[#1B4332]">
          <CheckCircle2 className="h-4.5 w-4.5" /> {toast}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* List */}
        <div className="lg:col-span-5 rounded-3xl border border-[#DFDDD3] bg-white overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-[#6E7F76]">
              <Loader2 className="h-5 w-5 animate-spin mr-2" /> Memuat...
            </div>
          ) : items.length === 0 ? (
            <p className="py-16 text-center text-[14px] text-[#6E7F76]">
              Tidak ada pesan pada filter ini.
            </p>
          ) : (
            <ul className="divide-y divide-[#EFECE4] max-h-[650px] overflow-y-auto">
              {items.map((msg) => {
                const isSel = selected?.id === msg.id;
                return (
                  <li key={msg.id}>
                    <button
                      type="button"
                      onClick={() => openMessage(msg)}
                      className={`w-full text-left p-4.5 transition-colors cursor-pointer ${
                        isSel
                          ? "bg-[#EEF3EF]"
                          : msg.is_read === 0
                          ? "bg-[#FBF8F1] hover:bg-[#F3EFE4]"
                          : "hover:bg-[#F8F5EE]/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[13.5px] truncate ${msg.is_read === 0 ? "font-bold text-[#102A1F]" : "font-medium text-[#37483F]"}`}>
                          {msg.name}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {msg.is_starred === 1 && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />}
                          <span className="rounded-full bg-white border border-[#DFDDD3] px-2 py-0.5 text-[10px] font-bold text-[#7A5236]">
                            {msg.source === "customer_service" ? "CS" : "Kontak"}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 text-[13.5px] font-semibold text-[#1B4332] truncate">
                        {msg.subject}
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-[#6E7F76] line-clamp-1">
                        {msg.message}
                      </p>
                      <p className="mt-1.5 text-[11px] text-[#8A9A91]">
                        {msg.ticket_code} • {msg.created_at.slice(0, 16)}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail Viewer */}
        <div className="lg:col-span-7 rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-8 min-h-[360px]">
          {!selected ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-[#6E7F76] py-16">
              <Mail className="h-10 w-10 mb-3 opacity-35" />
              <p className="font-serif text-xl text-[#102A1F]">Pilih pesan untuk membaca detail</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFECE4] pb-5">
                <div>
                  <span className="inline-block rounded-full bg-[#EEF3EF] px-3 py-1 text-[11px] font-bold text-[#1B4332]">
                    {selected.ticket_code} •{" "}
                    {selected.source === "customer_service" ? "Customer Service" : "Kontak"}
                  </span>
                  <h2 className="mt-2.5 font-serif text-2xl font-medium text-[#102A1F]">
                    {selected.subject}
                  </h2>
                  <p className="mt-1 text-[13.5px] text-[#4E5E56]">
                    Dari <strong>{selected.name}</strong> ({selected.email})
                    {selected.phone ? ` • ${selected.phone}` : ""}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    title="Tandai bintang"
                    onClick={() => patchMessage(selected, { is_starred: selected.is_starred !== 1 })}
                    className="rounded-xl border border-[#DFDDD3] p-2.5 hover:bg-[#F8F5EE] cursor-pointer"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        selected.is_starred === 1 ? "fill-amber-400 text-amber-500" : "text-[#6E7F76]"
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    title="Tandai belum/sudah dibaca"
                    onClick={() => patchMessage(selected, { is_read: selected.is_read !== 1 })}
                    className="rounded-xl border border-[#DFDDD3] p-2.5 hover:bg-[#F8F5EE] cursor-pointer"
                  >
                    {selected.is_read === 1 ? (
                      <MailOpen className="h-4 w-4 text-[#1B4332]" />
                    ) : (
                      <Mail className="h-4 w-4 text-[#1B4332]" />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Hapus pesan"
                    onClick={() => setDeleteTarget(selected)}
                    className="rounded-xl border border-red-200 p-2.5 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F8F5EE]/70 p-6 text-[15px] leading-[1.8] text-[#1B2822] whitespace-pre-wrap">
                {selected.message}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-2.5 text-[13.5px] font-semibold text-[#F8F5EE] hover:bg-[#2D6A4F]"
                >
                  <Mail className="h-4 w-4" /> Balas via Email
                </a>
                {selected.phone && (
                  <a
                    href={buildWhatsAppUrl(
                      selected.phone,
                      `Halo ${selected.name}, menindaklanjuti pesan Anda (${selected.ticket_code}) di Yayasan Wanatani Sejahtera Indonesia.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DFDDD3] px-5 py-2.5 text-[13.5px] font-semibold text-[#1B4332] hover:bg-[#EEF3EF]"
                  >
                    <ExternalLink className="h-4 w-4" /> Hubungi WhatsApp
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Pesan?"
        description={`Pesan dari "${deleteTarget?.name}" (${deleteTarget?.ticket_code}) akan dihapus permanen.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
