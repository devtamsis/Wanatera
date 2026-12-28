import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";
import { contactMessageSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Mohon lengkapi formulir dengan benar." },
        { status: 400 }
      );
    }

    const year = new Date().getFullYear();
    const randomCode = crypto.randomBytes(2).toString("hex").toUpperCase();
    const seqRow = await dbGet<{ next_id: number | string }>(
      "SELECT COALESCE(MAX(id), 0) + 1 as next_id FROM messages"
    );
    const nextId = Number(seqRow?.next_id ?? 1);
    const ticketCode = `WNT-${year}-${String(nextId).padStart(4, "0")}-${randomCode}`;

    await dbRun(
      `INSERT INTO messages (ticket_code, source, name, email, phone, subject, message)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        ticketCode,
        parsed.data.source,
        parsed.data.name,
        parsed.data.email,
        parsed.data.phone || "",
        parsed.data.subject,
        parsed.data.message,
      ]
    );

    return NextResponse.json(
      {
        ok: true,
        ticket_code: ticketCode,
        message: "Pesan Anda berhasil terkirim dan akan segera ditindaklanjuti oleh tim kami.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Message submit error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengirim pesan." },
      { status: 500 }
    );
  }
}
