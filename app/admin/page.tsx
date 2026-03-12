"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type UserData = {
  id: string;
  username: string;
  role: string;
  approved: boolean;
  enabled: boolean;
  createdAt: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [me, setMe] = useState<any>(null);
  const [users, setUsers] = useState<UserData[]>([]);
  const [message, setMessage] = useState("");

  async function fetchMe() {
    const res = await fetch("/api/me", { credentials: "include" });
    const data = await res.json();

    if (!res.ok) {
      router.push("/login");
      return;
    }

    if (data.user.role !== "OWNER") {
      router.push("/studio");
      return;
    }

    setMe(data.user);
  }

  async function fetchUsers() {
    const res = await fetch("/api/admin/users", { credentials: "include" });
    const data = await res.json();

    if (res.ok) {
      setUsers(data.users || []);
    }
  }

  async function handleApprove(id: string) {
    setMessage("");

    const res = await fetch(`/api/admin/users/${id}/approve`, {
      method: "POST",
      credentials: "include",
    });

    const data = await res.json();

    if (res.ok) {
      setMessage("User berhasil di-approve.");
      fetchUsers();
    } else {
      setMessage(data.error || "Gagal approve user.");
    }
  }

  useEffect(() => {
    fetchMe();
    fetchUsers();
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(180deg, #020617 0%, #071226 35%, #030712 100%)",
        color: "white",
        padding: 24,
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: 48,
              padding: "0 20px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.05)",
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: "0.2em",
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            MUSIC REMIX BY FAMI
          </div>
        </div>

        <div
          style={{
            borderRadius: 24,
            border: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(255,255,255,0.05)",
            padding: 20,
            marginBottom: 24,
          }}
        >
          <div style={{ fontSize: 32, fontWeight: 800 }}>Admin Panel</div>
          <div style={{ marginTop: 10, color: "#94a3b8", lineHeight: 1.7 }}>
            Panel owner untuk approve akun user dan mengontrol akses studio.
          </div>
          <div style={{ marginTop: 12, color: "#cbd5e1" }}>
            Admin login: {me?.username || "-"}
          </div>
        </div>

        {message ? (
          <div
            style={{
              marginBottom: 18,
              borderRadius: 16,
              padding: 14,
              background: "rgba(255,255,255,0.05)",
              color: "#cbd5e1",
            }}
          >
            {message}
          </div>
        ) : null}

        <div
          style={{
            borderRadius: 24,
            border: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(255,255,255,0.05)",
            padding: 20,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>
            Daftar User
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {users.map((user) => (
              <div
                key={user.id}
                style={{
                  borderRadius: 18,
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.04)",
                  padding: 16,
                  display: "grid",
                  gap: 10,
                }}
              >
                <div><strong>Username:</strong> {user.username}</div>
                <div><strong>Role:</strong> {user.role}</div>
                <div><strong>Approved:</strong> {String(user.approved)}</div>
                <div><strong>Enabled:</strong> {String(user.enabled)}</div>

                {!user.approved ? (
                  <button
                    onClick={() => handleApprove(user.id)}
                    style={{
                      height: 44,
                      border: "none",
                      borderRadius: 14,
                      fontWeight: 800,
                      cursor: "pointer",
                      background:
                        "linear-gradient(90deg, #22d3ee, #60a5fa, #a78bfa)",
                      color: "#020617",
                    }}
                  >
                    Approve User
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}