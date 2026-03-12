"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Register gagal.");
        setLoading(false);
        return;
      }

      setMessage(data.message || "Akun berhasil dibuat.");
      setTimeout(() => {
        router.push("/login");
      }, 1400);
    } catch (err) {
      setError("Terjadi error saat register.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(180deg, #020617 0%, #071226 35%, #030712 100%)",
        color: "white",
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          borderRadius: 28,
          border: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(14px)",
          padding: 28,
          boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: 46,
              padding: "0 18px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.05)",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.18em",
              whiteSpace: "nowrap",
            }}
          >
            MUSIC REMIX BY FAMI
          </div>

          <h1
            style={{
              marginTop: 20,
              marginBottom: 8,
              fontSize: 36,
              lineHeight: 1.1,
            }}
          >
            Buat Akun
          </h1>

          <p style={{ color: "#94a3b8", lineHeight: 1.7 }}>
            Register akun baru untuk masuk ke studio remix.
          </p>
        </div>

        <form onSubmit={handleRegister} style={{ display: "grid", gap: 14 }}>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            style={{
              width: "100%",
              height: 52,
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.05)",
              color: "white",
              padding: "0 16px",
              outline: "none",
            }}
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            style={{
              width: "100%",
              height: 52,
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.05)",
              color: "white",
              padding: "0 16px",
              outline: "none",
            }}
          />

          {error ? (
            <div
              style={{
                borderRadius: 16,
                padding: 14,
                background: "rgba(244,63,94,0.12)",
                border: "1px solid rgba(244,63,94,0.25)",
                color: "#fecdd3",
              }}
            >
              {error}
            </div>
          ) : null}

          {message ? (
            <div
              style={{
                borderRadius: 16,
                padding: 14,
                background: "rgba(16,185,129,0.12)",
                border: "1px solid rgba(16,185,129,0.25)",
                color: "#bbf7d0",
              }}
            >
              {message}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            style={{
              height: 52,
              border: "none",
              borderRadius: 16,
              fontWeight: 700,
              cursor: "pointer",
              background:
                "linear-gradient(90deg, #22d3ee, #60a5fa, #a78bfa)",
              color: "#020617",
            }}
          >
            {loading ? "Memproses..." : "Register"}
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            color: "#94a3b8",
            textAlign: "center",
          }}
        >
          Sudah punya akun? <a href="/login" style={{ color: "white" }}>Login</a>
        </div>
      </div>
    </main>
  );
}