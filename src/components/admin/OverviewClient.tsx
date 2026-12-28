"use client";

import React from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import {
  BookOpen,
  Eye,
  FileText,
  Image as ImageIcon,
  Inbox,
  Trees,
  Users,
  ArrowRight,
  Clock,
} from "lucide-react";
import type { DashboardOverview } from "@/lib/types";
import { formatNumberID } from "@/lib/media";

export function OverviewClient({ data }: { data: DashboardOverview }) {
  const kpis = [
    {
      label: "Total Pengunjung Website",
      value: formatNumberID(data.totalVisitors),
      sub: `${data.todayVisitors} hari ini`,
      icon: Eye,
      href: "/admin",
      tone: "bg-[#1B4332] text-[#F8F5EE]",
    },
    {
      label: "Total Petani (Statistik)",
      value: `${formatNumberID(data.farmersCount)}+`,
      sub: "Dapat diubah di Statistik",
      icon: Users,
      href: "/admin/statistik",
      tone: "bg-white text-[#102A1F]",
    },
    {
      label: "Program Aktif",
      value: String(data.programsCount),
      sub: "Halaman Program publik",
      icon: Trees,
      href: "/admin/program",
      tone: "bg-white text-[#102A1F]",
    },
    {
      label: "Total Dokumentasi",
      value: String(data.docsCount),
      sub: "Foto & video galeri",
      icon: ImageIcon,
      href: "/admin/dokumentasi",
      tone: "bg-white text-[#102A1F]",
    },
    {
      label: "Total Artikel",
      value: String(data.articlesCount),
      sub: "Draft & publikasi",
      icon: BookOpen,
      href: "/admin/artikel",
      tone: "bg-white text-[#102A1F]",
    },
    {
      label: "Pesan Belum Dibaca",
      value: String(data.unreadMessagesCount),
      sub: "Kontak & Customer Service",
      icon: Inbox,
      href: "/admin/pesan",
      tone: data.unreadMessagesCount > 0 ? "bg-[#FBF3E8] text-[#6F4E37]" : "bg-white text-[#102A1F]",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Ringkasan Eksekutif
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Pantau trafik pengunjung, statistik dampak, pesan masuk, dan aktivitas konten terbaru.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/artikel"
            className="rounded-xl bg-[#1B4332] px-4 py-2.5 text-[13px] font-semibold text-[#F8F5EE] hover:bg-[#2D6A4F]"
          >
            + Tulis Artikel
          </Link>
          <Link
            href="/admin/dokumentasi"
            className="rounded-xl border border-[#DFDDD3] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#102A1F] hover:bg-[#F8F5EE]"
          >
            + Upload Dokumentasi
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const isDark = kpi.tone.includes("bg-[#1B4332]");
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className={`group rounded-3xl border border-[#DFDDD3] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md ${kpi.tone}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p
                    className={`text-[12.5px] font-semibold ${
                      isDark ? "text-[#C5DACD]" : "text-[#4E5E56]"
                    }`}
                  >
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-serif text-4xl font-semibold tabular-nums">
                    {kpi.value}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                    isDark ? "bg-white/12 text-[#B7D1BE]" : "bg-[#EEF3EF] text-[#1B4332]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p
                className={`mt-3 text-[12.5px] flex items-center gap-1 ${
                  isDark ? "text-[#B7D1BE]" : "text-[#6E7F76]"
                }`}
              >
                <span>{kpi.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
              </p>
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 rounded-3xl border border-[#DFDDD3] bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-medium text-[#102A1F]">
                Tren Pengunjung (14 Hari Terakhir)
              </h2>
              <p className="text-[12.5px] text-[#6E7F76]">
                Data kunjungan unik harian per halaman publik
              </p>
            </div>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.visitorSeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="visitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1B4332" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#1B4332" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E6DF" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#5C6D64" }} />
                <YAxis tick={{ fontSize: 12, fill: "#5C6D64" }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #DFDDD3",
                    fontSize: 13,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visits"
                  name="Kunjungan"
                  stroke="#1B4332"
                  strokeWidth={2.5}
                  fill="url(#visitGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-4 rounded-3xl border border-[#DFDDD3] bg-white p-6 shadow-xs">
          <div className="mb-5">
            <h2 className="font-serif text-xl font-medium text-[#102A1F]">
              Distribusi Konten
            </h2>
            <p className="text-[12.5px] text-[#6E7F76]">
              Jumlah item aktif dalam database
            </p>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.contentBreakdown} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE2" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: "#5C6D64" }} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  tick={{ fontSize: 12, fill: "#1B2822" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #DFDDD3",
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="count" name="Total" fill="#2D6A4F" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activities & Messages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#DFDDD3] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-[#102A1F]">
              Aktivitas Terbaru
            </h2>
            <Clock className="h-4.5 w-4.5 text-[#7A5236]" />
          </div>
          {data.recentActivities.length === 0 ? (
            <p className="py-8 text-center text-[13.5px] text-[#6E7F76]">
              Belum ada aktivitas tercatat.
            </p>
          ) : (
            <ul className="divide-y divide-[#EFECE4]">
              {data.recentActivities.map((act) => (
                <li key={act.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#1B2822]">
                      {act.admin_name}{" "}
                      <span className="rounded bg-[#EEF3EF] px-1.5 py-0.5 text-[10.5px] font-bold text-[#1B4332]">
                        {act.action}
                      </span>{" "}
                      <span className="font-normal text-[#4E5E56]">{act.entity}</span>
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-[#6E7F76]">{act.details}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#84958C]">
                    {act.created_at.slice(0, 16)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-[#DFDDD3] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-[#102A1F]">
              Pesan Pengunjung Terbaru
            </h2>
            <Link
              href="/admin/pesan"
              className="text-[12.5px] font-semibold text-[#1B4332] hover:underline"
            >
              Lihat Semua →
            </Link>
          </div>
          {data.recentMessages.length === 0 ? (
            <p className="py-8 text-center text-[13.5px] text-[#6E7F76]">
              Belum ada pesan masuk.
            </p>
          ) : (
            <ul className="divide-y divide-[#EFECE4]">
              {data.recentMessages.map((msg) => (
                <li key={msg.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13.5px] font-semibold text-[#102A1F] truncate">
                      {msg.name}{" "}
                      {msg.is_read === 0 && (
                        <span className="ml-1 inline-block h-2 w-2 rounded-full bg-[#C8523A]" />
                      )}
                    </p>
                    <span className="shrink-0 rounded-full bg-[#F8F5EE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#7A5236]">
                      {msg.source === "customer_service" ? "CS" : "Kontak"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13px] font-medium text-[#2D6A4F] truncate">
                    {msg.subject}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[#6E7F76] line-clamp-1">
                    {msg.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Quick policy status card */}
      <div className="rounded-3xl border border-[#DFDDD3] bg-[#EEF3EF] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5 text-[#1B4332]" />
          <p className="text-[13.5px] text-[#102A1F]">
            Saat ini terdapat <strong>{data.policiesCount} dokumen kebijakan</strong> yang terdaftar di repositori tata kelola. Pastikan PDF resmi telah diunggah sebelum publikasi luas.
          </p>
        </div>
        <Link
          href="/admin/kebijakan"
          className="text-[13px] font-bold text-[#1B4332] hover:underline"
        >
          Kelola Kebijakan PDF →
        </Link>
      </div>
    </div>
  );
}
