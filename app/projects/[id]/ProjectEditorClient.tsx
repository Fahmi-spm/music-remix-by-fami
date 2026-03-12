"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  ArrowLeft,
  Sparkles,
  Disc3,
  Wand2,
  Waves,
  Headphones,
} from "lucide-react";

type ProjectData = {
  id: string;
  title: string;
  status: string;
  settingsJson: any;
  createdAt: string;
  updatedAt: string;
};

type SmartPresetKey =
  | "clean"
  | "slowReverb"
  | "mellow"
  | "smart"
  | "air"
  | "warm"
  | "night"
  | "cinematic";

const PRESETS: Record<
  SmartPresetKey,
  {
    label: string;
    playbackRate: number;
    pitch: number;
    gain: number;
    lowpass: number;
    highpass: number;
    echo: number;
    reverb: number;
    slowReverb: boolean;
    normalize: boolean;
    stereoBoost: number;
    chorusMix: number;
  }
> = {
  clean: {
    label: "Clean",
    playbackRate: 1,
    pitch: 0,
    gain: 1,
    lowpass: 20000,
    highpass: 20,
    echo: 0.08,
    reverb: 0.06,
    slowReverb: false,
    normalize: false,
    stereoBoost: 0,
    chorusMix: 0,
  },
  slowReverb: {
    label: "Slow Reverb",
    playbackRate: 0.92,
    pitch: 0,
    gain: 1.02,
    lowpass: 16500,
    highpass: 40,
    echo: 0.24,
    reverb: 0.35,
    slowReverb: true,
    normalize: true,
    stereoBoost: 0.16,
    chorusMix: 0.08,
  },
  mellow: {
    label: "Mellow",
    playbackRate: 0.98,
    pitch: 0,
    gain: 1.03,
    lowpass: 15000,
    highpass: 65,
    echo: 0.14,
    reverb: 0.14,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.08,
    chorusMix: 0.04,
  },
  smart: {
    label: "Smart Remix",
    playbackRate: 0.97,
    pitch: 0,
    gain: 1.05,
    lowpass: 17000,
    highpass: 55,
    echo: 0.18,
    reverb: 0.2,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.14,
    chorusMix: 0.05,
  },
  air: {
    label: "Air Lift",
    playbackRate: 1,
    pitch: 0,
    gain: 1.04,
    lowpass: 18000,
    highpass: 90,
    echo: 0.09,
    reverb: 0.12,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.18,
    chorusMix: 0.03,
  },
  warm: {
    label: "Warm Tape",
    playbackRate: 0.99,
    pitch: -1,
    gain: 1.06,
    lowpass: 13500,
    highpass: 48,
    echo: 0.1,
    reverb: 0.1,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.06,
    chorusMix: 0.02,
  },
  night: {
    label: "Night Drive",
    playbackRate: 0.95,
    pitch: -1,
    gain: 1.05,
    lowpass: 15000,
    highpass: 38,
    echo: 0.2,
    reverb: 0.22,
    slowReverb: true,
    normalize: true,
    stereoBoost: 0.18,
    chorusMix: 0.06,
  },
  cinematic: {
    label: "Cinematic",
    playbackRate: 0.96,
    pitch: 0,
    gain: 1.08,
    lowpass: 16000,
    highpass: 42,
    echo: 0.16,
    reverb: 0.28,
    slowReverb: true,
    normalize: true,
    stereoBoost: 0.2,
    chorusMix: 0.07,
  },
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function ProjectEditorClient({
  projectId,
}: {
  projectId: string;
}) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [project, setProject] = useState<ProjectData | null>(null);

  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("draft");
  const [activePreset, setActivePreset] = useState<SmartPresetKey>("clean");

  const [playbackRate, setPlaybackRate] = useState(1);
  const [pitchSemitones, setPitchSemitones] = useState(0);
  const [gain, setGain] = useState(1);
  const [lowpass, setLowpass] = useState(20000);
  const [highpass, setHighpass] = useState(20);
  const [echoAmount, setEchoAmount] = useState(0.12);
  const [reverbMix, setReverbMix] = useState(0.12);
  const [reverse, setReverse] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(100);
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const [normalizeEnabled, setNormalizeEnabled] = useState(false);
  const [preserveTempo, setPreserveTempo] = useState(true);
  const [slowReverbMode, setSlowReverbMode] = useState(false);
  const [stereoBoost, setStereoBoost] = useState(0.12);
  const [chorusMix, setChorusMix] = useState(0.04);

  const [message, setMessage] = useState("Memuat project...");

  async function fetchProject() {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Gagal mengambil project.");
        setLoading(false);
        return;
      }

      const p = data.project as ProjectData;
      const s = p.settingsJson || {};

      setProject(p);
      setTitle(p.title || "");
      setStatus(p.status || "draft");
      setActivePreset((s.preset as SmartPresetKey) || "clean");

      setPlaybackRate(Number(s.playbackRate ?? 1));
      setPitchSemitones(Number(s.pitchSemitones ?? 0));
      setGain(Number(s.gain ?? 1));
      setLowpass(Number(s.lowpass ?? 20000));
      setHighpass(Number(s.highpass ?? 20));
      setEchoAmount(Number(s.echoAmount ?? 0.12));
      setReverbMix(Number(s.reverbMix ?? 0.12));
      setReverse(Boolean(s.reverse ?? false));
      setTrimStart(Number(s.trimStart ?? 0));
      setTrimEnd(Number(s.trimEnd ?? 100));
      setFadeIn(Number(s.fadeIn ?? 0));
      setFadeOut(Number(s.fadeOut ?? 0));
      setNormalizeEnabled(Boolean(s.normalizeEnabled ?? false));
      setPreserveTempo(Boolean(s.preserveTempo ?? true));
      setSlowReverbMode(Boolean(s.slowReverbMode ?? false));
      setStereoBoost(Number(s.stereoBoost ?? 0.12));
      setChorusMix(Number(s.chorusMix ?? 0.04));

      setMessage("Project berhasil dimuat.");
    } catch {
      setMessage("Gagal mengambil project.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  function applyPreset(key: SmartPresetKey) {
    const preset = PRESETS[key];
    setActivePreset(key);
    setPlaybackRate(preset.playbackRate);
    setPitchSemitones(preset.pitch);
    setGain(preset.gain);
    setLowpass(preset.lowpass);
    setHighpass(preset.highpass);
    setEchoAmount(preset.echo);
    setReverbMix(preset.reverb);
    setReverse(false);
    setFadeIn(0.05);
    setFadeOut(0.08);
    setNormalizeEnabled(preset.normalize);
    setSlowReverbMode(preset.slowReverb);
    setPreserveTempo(true);
    setStereoBoost(preset.stereoBoost);
    setChorusMix(preset.chorusMix);
    setMessage(`Preset ${preset.label} diterapkan.`);
  }

  function applyAutoEnhance() {
    setGain((v) => clamp(v + 0.08, 0.4, 2));
    setNormalizeEnabled(true);
    setLowpass((v) => clamp(v - 1200, 8000, 20000));
    setHighpass((v) => clamp(v + 18, 20, 2500));
    setStereoBoost((v) => clamp(v + 0.05, 0, 0.35));
    setEchoAmount((v) => clamp(v + 0.02, 0, 0.85));
    setMessage("Auto Enhance diterapkan.");
  }

  function applyAutoFocus() {
    setHighpass(85);
    setLowpass(16000);
    setReverbMix(0.1);
    setEchoAmount(0.08);
    setChorusMix(0.02);
    setStereoBoost(0.1);
    setNormalizeEnabled(true);
    setMessage("Auto Focus diterapkan.");
  }

  function applyAutoPitch() {
    setPitchSemitones((prev) => clamp(prev >= 3 ? -2 : prev + 1, -6, 6));
    setNormalizeEnabled(true);
    setFadeIn(0.05);
    setFadeOut(0.08);
    setReverbMix((prev) => clamp(prev + 0.05, 0, 0.75));
    setPreserveTempo(true);
    setMessage("Auto Pitch diterapkan.");
  }

  async function saveProject() {
    setSaving(true);
    setMessage("Menyimpan project...");

    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          status,
          settingsJson: {
            preset: activePreset,
            playbackRate,
            pitchSemitones,
            gain,
            lowpass,
            highpass,
            echoAmount,
            reverbMix,
            reverse,
            trimStart,
            trimEnd,
            fadeIn,
            fadeOut,
            normalizeEnabled,
            preserveTempo,
            slowReverbMode,
            stereoBoost,
            chorusMix,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Gagal menyimpan project.");
        setSaving(false);
        return;
      }

      setProject(data.project);
      setMessage("Project berhasil disimpan.");
    } catch {
      setMessage("Gagal menyimpan project.");
    } finally {
      setSaving(false);
    }
  }

  const panelStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 24,
    padding: 20,
  };

  const buttonStyle: React.CSSProperties = {
    borderRadius: 16,
    border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.06)",
    color: "white",
    padding: "12px 16px",
    fontWeight: 700,
    cursor: "pointer",
  };

  const solidButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    background: "linear-gradient(90deg,#22d3ee,#60a5fa,#a78bfa)",
    color: "#020617",
    border: "none",
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.05)",
    color: "white",
    outline: "none",
  };

  if (loading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "linear-gradient(180deg,#020617 0%,#07111f 38%,#040814 100%)",
          color: "white",
          display: "grid",
          placeItems: "center",
          padding: 24,
        }}
      >
        Memuat project...
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg,#020617 0%,#07111f 38%,#040814 100%)",
        color: "white",
        padding: 24,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gap: 24 }}>
        <div style={panelStyle}>
          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 13,
                  letterSpacing: "0.18em",
                  opacity: 0.8,
                  marginBottom: 10,
                }}
              >
                MUSIC REMIX BY FAMI
              </div>
              <h1 style={{ margin: 0, fontSize: 38 }}>Project Editor</h1>
              <div style={{ color: "#cbd5e1", marginTop: 10 }}>{message}</div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button onClick={() => router.push("/studio")} style={buttonStyle}>
                <ArrowLeft size={16} />
                Kembali
              </button>
              <button onClick={saveProject} disabled={saving} style={solidButtonStyle}>
                <Save size={16} />
                {saving ? "Menyimpan..." : "Simpan Project"}
              </button>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gap: 24,
            gridTemplateColumns: "minmax(0,1fr) minmax(320px,0.9fr)",
          }}
        >
          <div style={{ display: "grid", gap: 24 }}>
            <div style={panelStyle}>
              <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 14 }}>
                Info Project
              </div>

              <div style={{ display: "grid", gap: 14 }}>
                <div>
                  <div style={{ marginBottom: 8, color: "#cbd5e1" }}>Title</div>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />
                </div>

                <div>
                  <div style={{ marginBottom: 8, color: "#cbd5e1" }}>Status</div>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="draft">draft</option>
                    <option value="ready">ready</option>
                    <option value="archived">archived</option>
                  </select>
                </div>

                <div style={{ color: "#94a3b8", fontSize: 14 }}>
                  Project ID: {project?.id}
                </div>
              </div>
            </div>

            <div style={panelStyle}>
              <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 14 }}>
                Auto Engine
              </div>

              <div
                style={{
                  display: "grid",
                  gap: 10,
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                  marginBottom: 16,
                }}
              >
                <button onClick={() => applyPreset("smart")} style={solidButtonStyle}>
                  <Sparkles size={16} />
                  Smart Remix
                </button>
                <button onClick={applyAutoEnhance} style={buttonStyle}>
                  <Waves size={16} />
                  Auto Enhance
                </button>
                <button onClick={applyAutoFocus} style={buttonStyle}>
                  <Headphones size={16} />
                  Auto Focus
                </button>
                <button onClick={applyAutoPitch} style={buttonStyle}>
                  <Wand2 size={16} />
                  Auto Pitch
                </button>
                <button onClick={() => applyPreset("slowReverb")} style={buttonStyle}>
                  <Disc3 size={16} />
                  Slow Reverb
                </button>
                <button onClick={() => applyPreset("air")} style={buttonStyle}>
                  <Sparkles size={16} />
                  Air Lift
                </button>
              </div>

              <div
                style={{
                  display: "grid",
                  gap: 10,
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                }}
              >
                {(Object.keys(PRESETS) as SmartPresetKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => applyPreset(key)}
                    style={{
                      ...buttonStyle,
                      background:
                        activePreset === key
                          ? "rgba(34,211,238,0.18)"
                          : "rgba(255,255,255,0.06)",
                    }}
                  >
                    {PRESETS[key].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={panelStyle}>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 14 }}>
              Remix Settings
            </div>

            {[
              ["Speed", playbackRate, setPlaybackRate, 0.5, 1.2, 0.01, "x"],
              ["Pitch", pitchSemitones, setPitchSemitones, -6, 6, 1, " semitone"],
              ["Gain", gain, setGain, 0.4, 2, 0.01, "x"],
              ["Low-pass", lowpass, setLowpass, 800, 20000, 50, " Hz"],
              ["High-pass", highpass, setHighpass, 20, 2500, 10, " Hz"],
              ["Echo", echoAmount, setEchoAmount, 0, 0.85, 0.01, ""],
              ["Reverb", reverbMix, setReverbMix, 0, 0.85, 0.01, ""],
              ["Stereo", stereoBoost, setStereoBoost, 0, 0.35, 0.01, ""],
              ["Chorus", chorusMix, setChorusMix, 0, 0.25, 0.01, ""],
              ["Fade In", fadeIn, setFadeIn, 0, 5, 0.05, " s"],
              ["Fade Out", fadeOut, setFadeOut, 0, 5, 0.05, " s"],
              ["Trim Start", trimStart, setTrimStart, 0, 99, 1, "%"],
              ["Trim End", trimEnd, setTrimEnd, 1, 100, 1, "%"],
            ].map(([label, value, setter, min, max, step, suffix]) => (
              <div key={label as string} style={{ marginBottom: 16 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: "#cbd5e1",
                    fontSize: 14,
                    marginBottom: 8,
                  }}
                >
                  <span>{label as string}</span>
                  <span>
                    {Number(value).toFixed(Number(step) >= 1 ? 0 : 2)}
                    {suffix as string}
                  </span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={value as number}
                  onChange={(e) =>
                    (setter as React.Dispatch<React.SetStateAction<number>>)(
                      Number(e.target.value)
                    )
                  }
                  style={{ width: "100%" }}
                />
              </div>
            ))}

            <div
              style={{
                display: "grid",
                gap: 10,
                gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                marginTop: 10,
              }}
            >
              <button
                onClick={() => setReverse((prev) => !prev)}
                style={buttonStyle}
              >
                Reverse: {reverse ? "On" : "Off"}
              </button>

              <button
                onClick={() => setNormalizeEnabled((prev) => !prev)}
                style={buttonStyle}
              >
                Normalize: {normalizeEnabled ? "On" : "Off"}
              </button>

              <button
                onClick={() => setPreserveTempo((prev) => !prev)}
                style={buttonStyle}
              >
                Tempo Lock: {preserveTempo ? "On" : "Off"}
              </button>

              <button
                onClick={() => setSlowReverbMode((prev) => !prev)}
                style={buttonStyle}
              >
                Slow Reverb: {slowReverbMode ? "On" : "Off"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}