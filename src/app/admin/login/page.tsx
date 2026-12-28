"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, User, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk ke dashboard.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Koneksi server bermasalah. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8F5EE]">
      {/* Editorial Forest Left Panel */}
      <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden bg-[#102A1F] p-12 text-[#F8F5EE]">
        <img
          src="/images/cta-forest.jpg"
          alt="Hutan tropis Indonesia"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0E241A]/95 via-[#143326]/82 to-[#102A1F]/70" />

        <div className="relative z-10">
          <BrandLogo variant="light" />
        </div>

        <div className="relative z-10 max-w-lg space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#CFE2D5]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Autentikasi Terlindungi Server</span>
          </div>
          <h1 className="text-4xl xl:text-[2.75rem] leading-[1.12] font-semibold tracking-[-0.025em]">
            Dashboard Pengelolaan Konten Yayasan Wanatani
          </h1>
          <p className="text-[15px] leading-relaxed text-[#C9DDD0]">
            Kelola halaman beranda, program strategis, kebijakan PDF, dokumentasi lapangan, statistik dampak, publikasi artikel, navigasi, dan pesan pengunjung secara terpusat.
          </p>
        </div>

        <div className="relative z-10 text-[12.5px] text-[#9EB7A8]">
          Empowering People, Restoring Landscapes.
        </div>
      </div>

      {/* Login Form Right Panel */}
      <div className="lg:col-span-6 flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden">
            <BrandLogo variant="dark" />
          </div>

          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2D6A4F] hover:text-[#102A1F] mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Website Publik</span>
            </Link>
            <h2 className="font-serif text-3xl font-medium text-[#102A1F]">
              Masuk Admin
            </h2>
            <p className="mt-2 text-[14px] text-[#4E5E56]">
              Masukkan kredensial pengelola resmi yang terdaftar di sistem.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#DFDDD3] bg-white p-7 sm:p-8 shadow-[0_14px_40px_rgba(16,42,31,0.07)] space-y-5"
          >
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-[#102A1F]">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[#6E7F76]" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full rounded-xl border border-[#D8DCD6] bg-[#F8F5EE]/50 pl-10 pr-4 py-3 text-[14.5px] text-[#1B2822] outline-none focus:border-[#1B4332] focus:bg-white focus:ring-2 focus:ring-[#1B4332]/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-[#102A1F]">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[#6E7F76]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#D8DCD6] bg-[#F8F5EE]/50 pl-10 pr-11 py-3 text-[14.5px] text-[#1B2822] outline-none focus:border-[#1B4332] focus:bg-white focus:ring-2 focus:ring-[#1B4332]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Tampilkan kata sandi"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6E7F76] hover:text-[#1B4332] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3.5 text-[14px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <span>Masuk ke Dashboard</span>
              )}
            </button>
          </form>

          <p className="text-center text-[12px] text-[#6E7F76]">
            Seluruh sesi login diamankan dengan cookie HttpOnly dan pencatatan audit server.
          </p>
        </div>
      </div>
    </div>
  );
}
