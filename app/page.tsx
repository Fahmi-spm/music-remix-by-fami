export default function HomePage() {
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
      <div style={{ maxWidth: 1000, width: "100%", textAlign: "center" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: 52,
              padding: "0 22px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.05)",
              fontWeight: 800,
              fontSize: 13,
              letterSpacing: "0.22em",
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            MUSIC REMIX BY FAMI
          </div>
        </div>

        <h1
          style={{
            fontSize: "clamp(38px, 8vw, 72px)",
            lineHeight: 1.02,
            margin: 0,
            fontWeight: 900,
          }}
        >
          Premium Music Remix Studio
        </h1>

        <p
          style={{
            maxWidth: 760,
            margin: "18px auto 0",
            color: "#94a3b8",
            lineHeight: 1.8,
            fontSize: 18,
          }}
        >
          Login real, admin approval, project database, waveform premium, upload drag-drop, dan export MP3 asli sudah siap dipakai.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 14,
            flexWrap: "wrap",
            marginTop: 28,
          }}
        >
          <a
            href="/login"
            style={{
              minWidth: 170,
              height: 52,
              borderRadius: 16,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              textDecoration: "none",
              fontWeight: 800,
              background:
                "linear-gradient(90deg, #22d3ee, #60a5fa, #a78bfa)",
              color: "#020617",
            }}
          >
            Login
          </a>

          <a
            href="/register"
            style={{
              minWidth: 170,
              height: 52,
              borderRadius: 16,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              textDecoration: "none",
              fontWeight: 800,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.05)",
              color: "white",
            }}
          >
            Register
          </a>

          <a
            href="/studio"
            style={{
              minWidth: 170,
              height: 52,
              borderRadius: 16,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              textDecoration: "none",
              fontWeight: 800,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.05)",
              color: "white",
            }}
          >
            Buka Studio
          </a>
        </div>
      </div>
    </main>
  );
}