"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export default function LogoutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/logout", { method: "POST", body: {} });
      window.location.href = "/";
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể đăng xuất. Vui lòng thử lại.");
      setBusy(false);
    }
  }

  return (
    <span className="app-shell-logout-wrap">
      <button
        className="app-shell-logout"
        type="button"
        onClick={() => void logout()}
        disabled={busy}
        aria-busy={busy}
        aria-label={busy ? "Đang đăng xuất" : "Đăng xuất"}
        title={busy ? "Đang đăng xuất…" : "Đăng xuất"}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 17l5-5-5-5" />
          <path d="M15 12H3" />
          <path d="M12 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
        </svg>
      </button>
      {error && <span className="app-shell-logout-error" role="alert">{error}</span>}
    </span>
  );
}
