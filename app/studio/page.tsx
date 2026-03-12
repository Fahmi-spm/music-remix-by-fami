"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Download,
  Play,
  Pause,
  RotateCcw,
  Music2,
  Sparkles,
  Moon,
  Sun,
  SkipBack,
  Scissors,
  Wand2,
  Disc3,
  AudioWaveform,
  LogOut,
  Shield,
  FolderPlus,
  SlidersHorizontal,
  Headphones,
  Waves,
  Activity,
  Gauge,
  Radio,
} from "lucide-react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile } from "@ffmpeg/util";

type ThemeMode = "dark" | "light";

type SessionUser = {
  id: string;
  username: string;
  role: string;
  approved: boolean;
  enabled: boolean;
};

type ProjectItem = {
  id: string;
  title: string;
  status: string;
  createdAt: string;
};

type HistoryEntry = {
  id: string;
  fileName: string;
  presetName: string;
  duration: number;
  createdAt: number;
};

type SmartPresetKey =
  | "clean"
  | "slowReverb"
  | "mellow"
  | "smart"
  | "air"
  | "warm"
  | "night"
  | "cinematic"
  | "vocalPolish"
  | "wideClean"
  | "clubPunch"
  | "deepSpace";

const PRESETS: Record<
  SmartPresetKey,
  {
    label: string;
    gain: number;
    lowpass: number;
    highpass: number;
    echo: number;
    reverb: number;
    slowReverb: boolean;
    normalize: boolean;
    stereoBoost: number;
    chorusMix: number;
    bassBoost: number;
    presenceBoost: number;
    limiterDrive: number;
    pulseDepth: number;
    pulseDivision: number;
    rhythmAmount: number;
    rhythmSharpness: number;
  }
> = {
  clean: {
    label: "Clean",
    gain: 1,
    lowpass: 20000,
    highpass: 20,
    echo: 0.03,
    reverb: 0.03,
    slowReverb: false,
    normalize: false,
    stereoBoost: 0.04,
    chorusMix: 0,
    bassBoost: 0.2,
    presenceBoost: 0.1,
    limiterDrive: 0.1,
    pulseDepth: 0,
    pulseDivision: 1,
    rhythmAmount: 0,
    rhythmSharpness: 0.8,
  },
  slowReverb: {
    label: "Slow Reverb",
    gain: 1.03,
    lowpass: 15600,
    highpass: 42,
    echo: 0.09,
    reverb: 0.17,
    slowReverb: true,
    normalize: true,
    stereoBoost: 0.14,
    chorusMix: 0.012,
    bassBoost: 0.34,
    presenceBoost: 0.12,
    limiterDrive: 0.18,
    pulseDepth: 0,
    pulseDivision: 1,
    rhythmAmount: 0,
    rhythmSharpness: 0.8,
  },
  mellow: {
    label: "Mellow",
    gain: 1.02,
    lowpass: 15000,
    highpass: 60,
    echo: 0.07,
    reverb: 0.1,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.06,
    chorusMix: 0.01,
    bassBoost: 0.28,
    presenceBoost: 0.12,
    limiterDrive: 0.14,
    pulseDepth: 0,
    pulseDivision: 1,
    rhythmAmount: 0,
    rhythmSharpness: 0.8,
  },
  smart: {
    label: "Smart Remix",
    gain: 1.04,
    lowpass: 17000,
    highpass: 55,
    echo: 0.08,
    reverb: 0.11,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.1,
    chorusMix: 0.012,
    bassBoost: 0.42,
    presenceBoost: 0.24,
    limiterDrive: 0.22,
    pulseDepth: 0.08,
    pulseDivision: 1,
    rhythmAmount: 0.12,
    rhythmSharpness: 0.85,
  },
  air: {
    label: "Air Lift",
    gain: 1.03,
    lowpass: 17800,
    highpass: 88,
    echo: 0.05,
    reverb: 0.07,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.1,
    chorusMix: 0.01,
    bassBoost: 0.15,
    presenceBoost: 0.35,
    limiterDrive: 0.12,
    pulseDepth: 0,
    pulseDivision: 1,
    rhythmAmount: 0,
    rhythmSharpness: 0.8,
  },
  warm: {
    label: "Warm Tape",
    gain: 1.02,
    lowpass: 14000,
    highpass: 45,
    echo: 0.04,
    reverb: 0.05,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.04,
    chorusMix: 0.008,
    bassBoost: 0.38,
    presenceBoost: 0.08,
    limiterDrive: 0.12,
    pulseDepth: 0,
    pulseDivision: 1,
    rhythmAmount: 0,
    rhythmSharpness: 0.8,
  },
  night: {
    label: "Night Drive",
    gain: 1.03,
    lowpass: 14800,
    highpass: 34,
    echo: 0.08,
    reverb: 0.14,
    slowReverb: true,
    normalize: true,
    stereoBoost: 0.12,
    chorusMix: 0.014,
    bassBoost: 0.48,
    presenceBoost: 0.1,
    limiterDrive: 0.2,
    pulseDepth: 0.05,
    pulseDivision: 1,
    rhythmAmount: 0.08,
    rhythmSharpness: 0.84,
  },
  cinematic: {
    label: "Cinematic",
    gain: 1.03,
    lowpass: 16000,
    highpass: 40,
    echo: 0.07,
    reverb: 0.17,
    slowReverb: true,
    normalize: true,
    stereoBoost: 0.13,
    chorusMix: 0.014,
    bassBoost: 0.36,
    presenceBoost: 0.14,
    limiterDrive: 0.2,
    pulseDepth: 0.04,
    pulseDivision: 1,
    rhythmAmount: 0.06,
    rhythmSharpness: 0.82,
  },
  vocalPolish: {
    label: "Vocal Polish",
    gain: 1.04,
    lowpass: 15800,
    highpass: 88,
    echo: 0.03,
    reverb: 0.06,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.06,
    chorusMix: 0.004,
    bassBoost: 0.1,
    presenceBoost: 0.48,
    limiterDrive: 0.18,
    pulseDepth: 0,
    pulseDivision: 1,
    rhythmAmount: 0,
    rhythmSharpness: 0.8,
  },
  wideClean: {
    label: "Wide Clean",
    gain: 1.03,
    lowpass: 17800,
    highpass: 52,
    echo: 0.04,
    reverb: 0.08,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.16,
    chorusMix: 0.012,
    bassBoost: 0.24,
    presenceBoost: 0.18,
    limiterDrive: 0.16,
    pulseDepth: 0,
    pulseDivision: 1,
    rhythmAmount: 0,
    rhythmSharpness: 0.8,
  },
  clubPunch: {
    label: "Club Punch",
    gain: 1.04,
    lowpass: 18800,
    highpass: 28,
    echo: 0.02,
    reverb: 0.03,
    slowReverb: false,
    normalize: true,
    stereoBoost: 0.08,
    chorusMix: 0.002,
    bassBoost: 0.95,
    presenceBoost: 0.26,
    limiterDrive: 0.3,
    pulseDepth: 0.12,
    pulseDivision: 2,
    rhythmAmount: 0.2,
    rhythmSharpness: 0.95,
  },
  deepSpace: {
    label: "Deep Space",
    gain: 1.03,
    lowpass: 15200,
    highpass: 38,
    echo: 0.11,
    reverb: 0.19,
    slowReverb: true,
    normalize: true,
    stereoBoost: 0.17,
    chorusMix: 0.02,
    bassBoost: 0.46,
    presenceBoost: 0.12,
    limiterDrive: 0.24,
    pulseDepth: 0.08,
    pulseDivision: 2,
    rhythmAmount: 0.14,
    rhythmSharpness: 0.88,
  },
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getFriendlyAudioError(error: unknown) {
  if (!error) return "Terjadi kesalahan saat memutar audio.";

  if (error instanceof Error) {
    if (error.name === "NotAllowedError") {
      return "Browser meminta interaksi dulu. Tekan play sekali lagi.";
    }
    if (error.name === "AbortError") {
      return "Playback dihentikan.";
    }
    return error.message || "Terjadi kesalahan saat memutar audio.";
  }

  return "Terjadi kesalahan saat memutar audio.";
}

function interleave(left: Float32Array, right: Float32Array) {
  const length = left.length + right.length;
  const result = new Float32Array(length);
  let inputIndex = 0;
  for (let i = 0; i < length; ) {
    result[i++] = left[inputIndex];
    result[i++] = right[inputIndex];
    inputIndex++;
  }
  return result;
}

function encodeWav(audioBuffer: AudioBuffer) {
  const numChannels = Math.min(audioBuffer.numberOfChannels, 2);
  const sampleRate = audioBuffer.sampleRate;
  const bitDepth = 16;

  const samples =
    numChannels === 2
      ? interleave(
          audioBuffer.getChannelData(0),
          audioBuffer.getChannelData(1)
        )
      : audioBuffer.getChannelData(0);

  const blockAlign = (numChannels * bitDepth) / 8;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  function writeString(offset: number, text: string) {
    for (let i = 0; i < text.length; i++) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  }

  let offset = 0;
  writeString(offset, "RIFF");
  offset += 4;
  view.setUint32(offset, 36 + dataSize, true);
  offset += 4;
  writeString(offset, "WAVE");
  offset += 4;
  writeString(offset, "fmt ");
  offset += 4;
  view.setUint32(offset, 16, true);
  offset += 4;
  view.setUint16(offset, 1, true);
  offset += 2;
  view.setUint16(offset, numChannels, true);
  offset += 2;
  view.setUint32(offset, sampleRate, true);
  offset += 4;
  view.setUint32(offset, byteRate, true);
  offset += 4;
  view.setUint16(offset, blockAlign, true);
  offset += 2;
  view.setUint16(offset, bitDepth, true);
  offset += 2;
  writeString(offset, "data");
  offset += 4;
  view.setUint32(offset, dataSize, true);
  offset += 4;

  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = clamp(samples[i], -1, 1);
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Blob([view], { type: "audio/wav" });
}

async function wavBlobToMp3Blob(
  wavBlob: Blob,
  ffmpegRefObj: React.MutableRefObject<FFmpeg | null>
) {
  if (!ffmpegRefObj.current) {
    ffmpegRefObj.current = new FFmpeg();
  }

  const ffmpeg = ffmpegRefObj.current;

  if (!ffmpeg.loaded) {
    await ffmpeg.load();
  }

  try {
    await ffmpeg.deleteFile("input.wav");
  } catch {}

  try {
    await ffmpeg.deleteFile("output.mp3");
  } catch {}

  await ffmpeg.writeFile("input.wav", await fetchFile(wavBlob));

  await ffmpeg.exec([
    "-i",
    "input.wav",
    "-codec:a",
    "libmp3lame",
    "-b:a",
    "320k",
    "output.mp3",
  ]);

  const data = await ffmpeg.readFile("output.mp3");
  const uint8 = data as Uint8Array;
  const copied = new Uint8Array(uint8);
  const arrayBuffer = copied.buffer as ArrayBuffer;

  return new Blob([arrayBuffer], { type: "audio/mpeg" });
}

function duplicateBuffer(
  ctx: BaseAudioContext,
  audioBuffer: AudioBuffer,
  startFrame = 0,
  endFrame = audioBuffer.length
) {
  const frameCount = Math.max(1, endFrame - startFrame);
  const duplicated = ctx.createBuffer(
    audioBuffer.numberOfChannels,
    frameCount,
    audioBuffer.sampleRate
  );

  for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
    const src = audioBuffer.getChannelData(channel);
    const dst = duplicated.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      dst[i] = src[startFrame + i] ?? 0;
    }
  }

  return duplicated;
}

function reverseBufferInPlace(audioBuffer: AudioBuffer) {
  for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
    audioBuffer.getChannelData(channel).reverse();
  }
  return audioBuffer;
}

function normalizeAudioBuffer(audioBuffer: AudioBuffer, targetPeak = 0.9) {
  let peak = 0;

  for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
    const data = audioBuffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) {
      peak = Math.max(peak, Math.abs(data[i]));
    }
  }

  if (peak === 0) return audioBuffer;

  const scale = targetPeak / peak;
  for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
    const data = audioBuffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) {
      data[i] = clamp(data[i] * scale, -1, 1);
    }
  }

  return audioBuffer;
}

function applyFadeToBuffer(
  audioBuffer: AudioBuffer,
  fadeInSeconds: number,
  fadeOutSeconds: number
) {
  const fadeInSamples = Math.floor(fadeInSeconds * audioBuffer.sampleRate);
  const fadeOutSamples = Math.floor(fadeOutSeconds * audioBuffer.sampleRate);

  for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
    const data = audioBuffer.getChannelData(channel);
    const total = data.length;

    for (let i = 0; i < Math.min(fadeInSamples, total); i++) {
      data[i] *= i / Math.max(1, fadeInSamples);
    }

    for (let i = 0; i < Math.min(fadeOutSamples, total); i++) {
      const index = total - 1 - i;
      data[index] *= i / Math.max(1, fadeOutSamples);
    }
  }

  return audioBuffer;
}

function createConvolverImpulse(
  ctx: BaseAudioContext,
  seconds = 2.3,
  decay = 2.1
) {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(seconds * sampleRate));
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      const n = Math.random() * 2 - 1;
      data[i] = n * Math.pow(1 - i / length, decay);
    }
  }

  return impulse;
}

function downloadBlobUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function createHistoryEntry(
  fileName: string,
  presetName: string,
  duration: number,
  createdAt: number
): HistoryEntry {
  return {
    id: `${fileName}-${createdAt}`,
    fileName,
    presetName,
    duration,
    createdAt,
  };
}

function estimateBpm(audioBuffer: AudioBuffer) {
  const data = audioBuffer.getChannelData(0);
  const sampleRate = audioBuffer.sampleRate;
  const windowSize = 1024;
  const energies: number[] = [];

  for (let i = 0; i < data.length; i += windowSize) {
    let energy = 0;
    const end = Math.min(i + windowSize, data.length);
    for (let j = i; j < end; j++) {
      const s = data[j];
      energy += s * s;
    }
    energies.push(energy / Math.max(1, end - i));
  }

  if (energies.length < 8) return 0;

  const avgEnergy =
    energies.reduce((sum, value) => sum + value, 0) / energies.length;
  const threshold = avgEnergy * 1.45;

  const peaks: number[] = [];
  for (let i = 1; i < energies.length - 1; i++) {
    if (
      energies[i] > threshold &&
      energies[i] > energies[i - 1] &&
      energies[i] > energies[i + 1]
    ) {
      peaks.push(i);
    }
  }

  if (peaks.length < 2) return 0;

  const intervals: number[] = [];
  for (let i = 1; i < peaks.length; i++) {
    const diff = peaks[i] - peaks[i - 1];
    if (diff > 0) intervals.push(diff);
  }

  if (!intervals.length) return 0;

  const avgInterval =
    intervals.reduce((sum, value) => sum + value, 0) / intervals.length;

  const secondsPerBeat = (avgInterval * windowSize) / sampleRate;
  if (!Number.isFinite(secondsPerBeat) || secondsPerBeat <= 0) return 0;

  let bpm = 60 / secondsPerBeat;
  while (bpm < 70) bpm *= 2;
  while (bpm > 170) bpm /= 2;

  return Math.round(bpm);
}

export default function StudioPage() {
  const router = useRouter();

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const playbackSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const animationRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const waveformContainerRef = useRef<HTMLDivElement | null>(null);
  const waveSurferRef = useRef<any>(null);
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const restartPlaybackTimerRef = useRef<number | null>(null);

  const renderedFilenameRef = useRef("remix-output.wav");
  const playStartedAtRef = useRef(0);
  const playOffsetRef = useRef(0);
  const activePreviewEndRef = useRef(0);
  const isPlayingRef = useRef(false);
  const objectUrlRef = useRef<string | null>(null);

  const [ffmpegReady, setFfmpegReady] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [projectName, setProjectName] = useState("MUSIC REMIX BY FAMI");
  const [projectCreateName, setProjectCreateName] = useState("");

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [processedUrl, setProcessedUrl] = useState("");
  const [processedFormat, setProcessedFormat] = useState<"wav" | "mp3">("wav");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);

  const [playbackRate, setPlaybackRate] = useState(1);
  const [pitchSemitones, setPitchSemitones] = useState(0);
  const [gain, setGain] = useState(1);
  const [lowpass, setLowpass] = useState(20000);
  const [highpass, setHighpass] = useState(20);
  const [echoAmount, setEchoAmount] = useState(0.08);
  const [reverbMix, setReverbMix] = useState(0.08);
  const [reverse, setReverse] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(100);
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const [normalizeEnabled, setNormalizeEnabled] = useState(false);
  const [slowReverbMode, setSlowReverbMode] = useState(false);
  const [stereoBoost, setStereoBoost] = useState(0.08);
  const [chorusMix, setChorusMix] = useState(0.01);
  const [bassBoost, setBassBoost] = useState(0.3);
  const [presenceBoost, setPresenceBoost] = useState(0.2);
  const [limiterDrive, setLimiterDrive] = useState(0.15);
  const [pulseDepth, setPulseDepth] = useState(0);
  const [pulseDivision, setPulseDivision] = useState(1);
  const [rhythmAmount, setRhythmAmount] = useState(0);
  const [rhythmSharpness, setRhythmSharpness] = useState(0.85);
  const [rhythmPattern, setRhythmPattern] = useState(1);
  const [activePreset, setActivePreset] = useState<SmartPresetKey>("clean");
  const [detectedBpm, setDetectedBpm] = useState<number>(0);

  const [status, setStatus] = useState("Memuat studio...");
  const [statusTone, setStatusTone] = useState<"info" | "success" | "error">(
    "info"
  );

  useEffect(() => {
    document.title = "MUSIC REMIX BY FAMI";
    const savedTheme = localStorage.getItem("fami-theme");
    const savedHistory = localStorage.getItem("fami-history");

    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }

    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) setHistory(parsed);
      } catch {}
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function preloadFfmpeg() {
      try {
        if (!ffmpegRef.current) {
          ffmpegRef.current = new FFmpeg();
        }
        if (!ffmpegRef.current.loaded) {
          await ffmpegRef.current.load();
        }
        if (!cancelled) {
          setFfmpegReady(true);
        }
      } catch (error) {
        console.error("FFmpeg load error:", error);
      }
    }

    preloadFfmpeg();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("fami-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("fami-history", JSON.stringify(history.slice(0, 10)));
  }, [history]);

  useEffect(() => {
    return () => {
      if (processedUrl) URL.revokeObjectURL(processedUrl);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      if (restartPlaybackTimerRef.current) {
        window.clearTimeout(restartPlaybackTimerRef.current);
      }

      if (playbackSourceRef.current) {
        try {
          playbackSourceRef.current.stop();
        } catch {}
      }

      if (waveSurferRef.current) {
        try {
          waveSurferRef.current.destroy();
        } catch {}
        waveSurferRef.current = null;
      }

      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [processedUrl]);

  async function fetchMe() {
    try {
      const res = await fetch("/api/me", {
        credentials: "include",
      });

      if (!res.ok) {
        router.push("/login");
        return;
      }

      const data = await res.json();
      setSessionUser(data.user);
      setStatusTone("info");
      setStatus(`Selamat datang, ${data.user.username}.`);
    } catch {
      router.push("/login");
    } finally {
      setAuthLoading(false);
    }
  }

  async function fetchProjects() {
    try {
      const res = await fetch("/api/projects", {
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok) setProjects(data.projects || []);
    } catch {}
  }

  useEffect(() => {
    fetchMe();
    fetchProjects();
  }, []);

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();

    if (!projectCreateName.trim()) {
      setStatusTone("error");
      setStatus("Nama project wajib diisi.");
      return;
    }

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: projectCreateName.trim(),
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
            slowReverbMode,
            stereoBoost,
            chorusMix,
            bassBoost,
            presenceBoost,
            limiterDrive,
            pulseDepth,
            pulseDivision,
            rhythmAmount,
            rhythmSharpness,
            rhythmPattern,
            detectedBpm,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatusTone("error");
        setStatus(data.error || "Gagal membuat project.");
        return;
      }

      setProjectCreateName("");
      setStatusTone("success");
      setStatus("Project berhasil dibuat.");
      fetchProjects();
    } catch {
      setStatusTone("error");
      setStatus("Gagal membuat project.");
    }
  }

  async function handleLogoutReal() {
    await fetch("/api/logout", {
      method: "POST",
      credentials: "include",
    });
    router.push("/login");
    router.refresh();
  }

  const effectiveRate = useMemo(() => {
    const pitchFactor = Math.pow(2, pitchSemitones / 12);
    return clamp(playbackRate * pitchFactor, 0.5, 2);
  }, [playbackRate, pitchSemitones]);

  const trimmedDuration = useMemo(
    () => Math.max(0, duration * ((trimEnd - trimStart) / 100)),
    [duration, trimStart, trimEnd]
  );

  function setInfoStatus(message: string) {
    setStatusTone("info");
    setStatus(message);
  }

  function setSuccessStatus(message: string) {
    setStatusTone("success");
    setStatus(message);
  }

  function setErrorStatus(message: string) {
    setStatusTone("error");
    setStatus(message);
  }

  function clearPlaybackRestartTimer() {
    if (restartPlaybackTimerRef.current) {
      window.clearTimeout(restartPlaybackTimerRef.current);
      restartPlaybackTimerRef.current = null;
    }
  }

  function scheduleLiveRestart(nextTime?: number) {
    if (!isPlayingRef.current || !audioBuffer) return;

    clearPlaybackRestartTimer();

    const resumeAt = typeof nextTime === "number" ? nextTime : currentTime;

    restartPlaybackTimerRef.current = window.setTimeout(() => {
      startPlaybackAt(resumeAt);
    }, 120);
  }

  async function ensureAudioContext() {
    if (!audioContextRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as typeof window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;

      if (!Ctx) {
        throw new Error("AudioContext tidak tersedia di browser ini.");
      }

      audioContextRef.current = new Ctx();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      masterGainRef.current = audioContextRef.current.createGain();
      masterGainRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
    }

    if (audioContextRef.current.state === "suspended") {
      await audioContextRef.current.resume();
    }

    return audioContextRef.current;
  }

  async function initWaveform(fileUrl: string) {
    if (!waveformContainerRef.current) return;

    if (waveSurferRef.current) {
      try {
        waveSurferRef.current.destroy();
      } catch {}
      waveSurferRef.current = null;
    }

    const mod = await import("wavesurfer.js");
    const WaveSurfer = (mod as any).default || mod;
    const isDark = theme === "dark";

    const ws = WaveSurfer.create({
      container: waveformContainerRef.current,
      waveColor: isDark ? "#22d3ee" : "#0284c7",
      progressColor: isDark ? "#a78bfa" : "#7c3aed",
      cursorColor: isDark ? "#f472b6" : "#db2777",
      height: 180,
      normalize: true,
      barWidth: 2,
      barGap: 1,
      barRadius: 4,
      interact: true,
      dragToSeek: true,
      hideScrollbar: true,
      url: fileUrl,
    });

    ws.on("ready", () => {
      const dur = ws.getDuration();
      if (dur && Number.isFinite(dur)) {
        setDuration(dur);
      }
    });

    ws.on("interaction", () => {
      const time = ws.getCurrentTime?.() ?? 0;
      handleSeek(time);
    });

    waveSurferRef.current = ws;
  }

  useEffect(() => {
    if (!file || !objectUrlRef.current) return;
    initWaveform(objectUrlRef.current);
  }, [file, theme]);

  function stopPlayback() {
    clearPlaybackRestartTimer();

    if (playbackSourceRef.current) {
      playbackSourceRef.current.onended = null;
      try {
        playbackSourceRef.current.stop(0);
      } catch {}
      try {
        playbackSourceRef.current.disconnect();
      } catch {}
      playbackSourceRef.current = null;
    }

    isPlayingRef.current = false;
    setIsPlaying(false);

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }

  function resetControls() {
    stopPlayback();
    setPlaybackRate(1);
    setPitchSemitones(0);
    setGain(1);
    setLowpass(20000);
    setHighpass(20);
    setEchoAmount(0.08);
    setReverbMix(0.08);
    setReverse(false);
    setTrimStart(0);
    setTrimEnd(100);
    setFadeIn(0);
    setFadeOut(0);
    setNormalizeEnabled(false);
    setSlowReverbMode(false);
    setStereoBoost(0.08);
    setChorusMix(0.01);
    setBassBoost(0.3);
    setPresenceBoost(0.2);
    setLimiterDrive(0.15);
    setPulseDepth(0);
    setPulseDivision(1);
    setRhythmAmount(0);
    setRhythmSharpness(0.85);
    setRhythmPattern(1);
    setActivePreset("clean");
    setCurrentTime(0);
    playOffsetRef.current = 0;
    activePreviewEndRef.current = 0;
    setInfoStatus("Kontrol remix direset ke setelan awal.");
  }

  function updateProgressLoop() {
    if (!audioBuffer || !audioContextRef.current || !isPlayingRef.current) {
      return;
    }

    const elapsed = Math.max(
      0,
      audioContextRef.current.currentTime - playStartedAtRef.current
    );
    const previewEnd = activePreviewEndRef.current || audioBuffer.duration;
    const nextTime = clamp(
      playOffsetRef.current + elapsed * effectiveRate,
      0,
      previewEnd
    );

    setCurrentTime(nextTime);

    if (waveSurferRef.current?.setTime) {
      try {
        waveSurferRef.current.setTime(nextTime);
      } catch {}
    }

    if (nextTime >= previewEnd - 0.02) {
      stopPlayback();
      const fallback = (trimStart / 100) * (audioBuffer.duration || 0);
      setCurrentTime(fallback);
      playOffsetRef.current = fallback;
      setInfoStatus("Playback selesai.");
      return;
    }

    animationRef.current = requestAnimationFrame(updateProgressLoop);
  }

  async function readFile(selectedFile: File) {
    const arrayBuffer = await selectedFile.arrayBuffer();
    const Ctx =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!Ctx) throw new Error("AudioContext tidak tersedia.");

    const tempContext = new Ctx();
    const decoded = await tempContext.decodeAudioData(arrayBuffer.slice(0));
    await tempContext.close();
    return decoded;
  }

  async function handleFileSelection(selectedFile?: File) {
    if (!selectedFile) return;

    stopPlayback();
    setCurrentTime(0);
    playOffsetRef.current = 0;
    activePreviewEndRef.current = 0;
    setFile(selectedFile);
    setInfoStatus("Memuat audio...");

    try {
      const decoded = await readFile(selectedFile);
      setAudioBuffer(decoded);
      setDuration(decoded.duration);
      setDetectedBpm(estimateBpm(decoded));

      if (processedUrl) {
        URL.revokeObjectURL(processedUrl);
      }
      setProcessedUrl("");

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      objectUrlRef.current = URL.createObjectURL(selectedFile);

      renderedFilenameRef.current = `${(
        selectedFile.name || "remix-output"
      ).replace(/\.[^/.]+$/, "")}-remix.wav`;

      await initWaveform(objectUrlRef.current);

      setSuccessStatus("Audio siap dipreview dan di-remix.");
      setHistory((prev) =>
        [
          createHistoryEntry(
            selectedFile.name,
            PRESETS[activePreset].label,
            decoded.duration,
            Date.now()
          ),
          ...prev,
        ].slice(0, 10)
      );
    } catch (err) {
      console.error(err);
      setAudioBuffer(null);
      setDuration(0);
      setDetectedBpm(0);
      setErrorStatus("File belum dapat diproses. Gunakan audio yang valid.");
    }
  }

  function buildProcessedBuffer(ctx: BaseAudioContext) {
    if (!audioBuffer) return null;

    const totalLength = audioBuffer.length;
    const startFrame = Math.floor((clamp(trimStart, 0, 100) / 100) * totalLength);
    const endFrame = Math.max(
      startFrame + 1,
      Math.floor((clamp(trimEnd, 0, 100) / 100) * totalLength)
    );

    let working = duplicateBuffer(ctx, audioBuffer, startFrame, endFrame);

    if (reverse) working = reverseBufferInPlace(working);
    working = applyFadeToBuffer(working, fadeIn, fadeOut);

    if (normalizeEnabled) {
      working = normalizeAudioBuffer(working, 0.9);
    }

    return working;
  }

  function connectFxChain(
    ctx: BaseAudioContext,
    source: AudioNode,
    destination: AudioNode
  ) {
    const bass = ctx.createBiquadFilter();
    bass.type = "lowshelf";
    bass.frequency.value = 120;
    bass.gain.value = clamp(bassBoost * 10, 0, 16);

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = clamp(highpass, 20, 2500);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = clamp(lowpass, 800, 20000);

    const presence = ctx.createBiquadFilter();
    presence.type = "peaking";
    presence.frequency.value = 3200;
    presence.Q.value = 0.8;
    presence.gain.value = clamp(presenceBoost * 6, -4, 8);

    const baseGain = ctx.createGain();
    baseGain.gain.value = clamp(gain, 0.65, 1.08);

    const pulseGate = ctx.createGain();
    pulseGate.gain.value = 1;

    const dry = ctx.createGain();
    dry.gain.value = 1;

    const delay = ctx.createDelay(1.5);
    delay.delayTime.value = slowReverbMode ? 0.16 : 0.11;

    const feedback = ctx.createGain();
    feedback.gain.value = slowReverbMode
      ? clamp(echoAmount + 0.03, 0, 0.26)
      : clamp(echoAmount, 0, 0.22);

    const echoWet = ctx.createGain();
    echoWet.gain.value = slowReverbMode
      ? clamp(echoAmount + 0.02, 0, 0.16)
      : clamp(echoAmount, 0, 0.14);

    const convolver = ctx.createConvolver();
    convolver.buffer = createConvolverImpulse(
      ctx,
      slowReverbMode ? 2.5 : 1.7,
      slowReverbMode ? 2.2 : 1.8
    );

    const reverbSend = ctx.createGain();
    reverbSend.gain.value = slowReverbMode
      ? clamp(reverbMix + 0.02, 0, 0.18)
      : clamp(reverbMix, 0, 0.16);

    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = slowReverbMode
      ? clamp(reverbMix + 0.01, 0, 0.15)
      : clamp(reverbMix, 0, 0.13);

    const chorusDelay = ctx.createDelay(0.08);
    chorusDelay.delayTime.value = 0.012;

    const chorusWet = ctx.createGain();
    chorusWet.gain.value = clamp(chorusMix, 0, 0.03);

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18 - limiterDrive * 10;
    compressor.knee.value = 20;
    compressor.ratio.value = 3 + limiterDrive * 4;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.2;

    source.connect(bass);
    bass.connect(hp);
    hp.connect(lp);
    lp.connect(presence);
    presence.connect(baseGain);
    baseGain.connect(pulseGate);

    if (pulseDepth > 0.001 || rhythmAmount > 0.001) {
      const bpm = detectedBpm || 120;
      const pulseHz = Math.max(
        0.5,
        (bpm / 60) * pulseDivision * Math.max(1, rhythmPattern)
      );

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const pulseBias = ctx.createConstantSource();

      const combinedDepth = clamp(
        pulseDepth * 0.6 + rhythmAmount * 0.8,
        0,
        0.92
      );

      pulseGate.gain.value = 1 - combinedDepth * 0.55;

      lfo.type = "square";
      lfo.frequency.value = pulseHz;
      lfoGain.gain.value =
        combinedDepth * clamp(rhythmSharpness, 0.2, 1) * 0.45;
      pulseBias.offset.value = 1 - combinedDepth * 0.15;

      pulseBias.connect(pulseGate.gain);
      lfo.connect(lfoGain);
      lfoGain.connect(pulseGate.gain);

      pulseBias.start();
      lfo.start();
    }

    pulseGate.connect(dry);
    dry.connect(compressor);

    pulseGate.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(echoWet);
    echoWet.connect(compressor);

    pulseGate.connect(reverbSend);
    reverbSend.connect(convolver);
    convolver.connect(reverbReturn);
    reverbReturn.connect(compressor);

    pulseGate.connect(chorusDelay);
    chorusDelay.connect(chorusWet);
    chorusWet.connect(compressor);

    if (ctx instanceof AudioContext || ctx instanceof OfflineAudioContext) {
      try {
        const splitter = ctx.createChannelSplitter(2);
        const merger = ctx.createChannelMerger(2);
        const leftGain = ctx.createGain();
        const rightGain = ctx.createGain();

        leftGain.gain.value = 1 + clamp(stereoBoost, 0, 0.18) * 0.35;
        rightGain.gain.value = 1 + clamp(stereoBoost, 0, 0.18) * 0.35;

        pulseGate.connect(splitter);
        splitter.connect(leftGain, 0);
        splitter.connect(rightGain, 1);
        leftGain.connect(merger, 0, 0);
        rightGain.connect(merger, 0, 1);
        merger.connect(compressor);
      } catch {}
    }

    compressor.connect(destination);
  }

  async function startPlaybackAt(startAt: number) {
    if (!audioBuffer) return;

    try {
      const ctx = await ensureAudioContext();
      stopPlayback();

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.playbackRate.value = effectiveRate;

      if (!masterGainRef.current) {
        throw new Error("Master audio belum siap.");
      }

      connectFxChain(ctx, source, masterGainRef.current);

      const trimStartSeconds = (trimStart / 100) * audioBuffer.duration;
      const trimEndSeconds = Math.max(
        trimStartSeconds + 0.01,
        (trimEnd / 100) * audioBuffer.duration
      );

      let playbackStart = clamp(startAt, trimStartSeconds, trimEndSeconds - 0.01);

      if (playbackStart >= trimEndSeconds - 0.02) {
        playbackStart = trimStartSeconds;
      }

      const playbackWindow = Math.max(0.01, trimEndSeconds - playbackStart);

      playbackSourceRef.current = source;
      playStartedAtRef.current = ctx.currentTime;
      playOffsetRef.current = playbackStart;
      activePreviewEndRef.current = trimEndSeconds;
      isPlayingRef.current = true;

      source.onended = () => {
        if (!isPlayingRef.current) return;
        isPlayingRef.current = false;
        setIsPlaying(false);
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
          animationRef.current = null;
        }
        setCurrentTime(trimStartSeconds);
        playOffsetRef.current = trimStartSeconds;
      };

      source.start(0, playbackStart, playbackWindow / effectiveRate);
      setCurrentTime(playbackStart);

      if (waveSurferRef.current?.setTime) {
        try {
          waveSurferRef.current.setTime(playbackStart);
        } catch {}
      }

      setIsPlaying(true);
      setSuccessStatus("Playback aktif.");
      animationRef.current = requestAnimationFrame(updateProgressLoop);
    } catch (err) {
      console.error(err);
      stopPlayback();
      setErrorStatus(getFriendlyAudioError(err));
    }
  }

  async function playPreview() {
    if (!audioBuffer) {
      setInfoStatus("Pilih audio terlebih dulu.");
      return;
    }

    if (isPlayingRef.current) {
      stopPlayback();
      setInfoStatus("Playback dijeda.");
      return;
    }

    await startPlaybackAt(currentTime);
  }

  async function renderProcessedAudio() {
    const Ctx =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!Ctx) throw new Error("AudioContext tidak tersedia.");

    const tempContext = new Ctx();
    const prepared = buildProcessedBuffer(tempContext);
    if (!prepared) throw new Error("Audio belum tersedia.");

    const playbackAdjustedLength = Math.max(
      1,
      Math.ceil(prepared.length / effectiveRate)
    );

    const offline = new OfflineAudioContext(
      prepared.numberOfChannels,
      playbackAdjustedLength,
      prepared.sampleRate
    );

    const source = offline.createBufferSource();
    source.buffer = prepared;
    source.playbackRate.value = effectiveRate;

    connectFxChain(offline, source, offline.destination);
    source.start(0);

    const rendered = await offline.startRendering();
    await tempContext.close();
    return rendered;
  }

  async function processAudio(mode: "wav" | "mp3" = "wav") {
    if (!audioBuffer) {
      setInfoStatus("Pilih audio sebelum render.");
      return;
    }

    setIsProcessing(true);
    setProgress(8);
    setInfoStatus(
      mode === "mp3" ? "Membuat hasil remix MP3..." : "Membuat hasil remix WAV..."
    );

    try {
      setProgress(20);
      const rendered = await renderProcessedAudio();
      setProgress(72);

      const wavBlob = encodeWav(rendered);

      let finalBlob: Blob = wavBlob;
      let finalExt: "wav" | "mp3" = "wav";

      if (mode === "mp3") {
        setProgress(82);
        finalBlob = await wavBlobToMp3Blob(wavBlob, ffmpegRef);
        finalExt = "mp3";
      }

      if (processedUrl) {
        URL.revokeObjectURL(processedUrl);
      }

      const outUrl = URL.createObjectURL(finalBlob);
      setProcessedUrl(outUrl);
      setProcessedFormat(finalExt);
      setProgress(100);

      renderedFilenameRef.current = `${(
        projectName.trim() || "music-remix-by-fami"
      )}-remix.${finalExt}`;

      setSuccessStatus(
        finalExt === "mp3"
          ? "Render MP3 selesai. Hasil siap diunduh."
          : "Render WAV selesai. Hasil siap diunduh."
      );

      setHistory((prev) =>
        [
          createHistoryEntry(
            `${file?.name || "audio"}.${finalExt}`,
            PRESETS[activePreset].label,
            rendered.duration,
            Date.now()
          ),
          ...prev,
        ].slice(0, 10)
      );
    } catch (err) {
      console.error(err);
      setErrorStatus(
        mode === "mp3"
          ? "Render MP3 gagal. Coba ulang setelah MP3 engine selesai dimuat."
          : "Render WAV gagal. Coba lagi."
      );
    } finally {
      if (audioBuffer) {
        const safeTime = clamp(currentTime, 0, audioBuffer.duration || 0);
        setCurrentTime(safeTime);
        playOffsetRef.current = safeTime;
      }
      setIsProcessing(false);
    }
  }

  function handleDownloadResult() {
    if (!processedUrl) {
      setInfoStatus("Render hasil remix terlebih dulu.");
      return;
    }

    downloadBlobUrl(processedUrl, renderedFilenameRef.current);

    if (audioBuffer) {
      const safeTime = clamp(currentTime, 0, audioBuffer.duration || 0);
      setCurrentTime(safeTime);
      playOffsetRef.current = safeTime;
    }

    setSuccessStatus(`File ${processedFormat.toUpperCase()} siap disimpan.`);
  }

  function applyPreset(key: SmartPresetKey) {
    const preset = PRESETS[key];
    setActivePreset(key);
    setGain(preset.gain);
    setLowpass(preset.lowpass);
    setHighpass(preset.highpass);
    setEchoAmount(preset.echo);
    setReverbMix(preset.reverb);
    setReverse(false);
    setFadeIn(0.04);
    setFadeOut(0.06);
    setNormalizeEnabled(preset.normalize);
    setSlowReverbMode(preset.slowReverb);
    setStereoBoost(preset.stereoBoost);
    setChorusMix(preset.chorusMix);
    setBassBoost(preset.bassBoost);
    setPresenceBoost(preset.presenceBoost);
    setLimiterDrive(preset.limiterDrive);
    setPulseDepth(preset.pulseDepth);
    setPulseDivision(preset.pulseDivision);
    setRhythmAmount(preset.rhythmAmount);
    setRhythmSharpness(preset.rhythmSharpness);
    setInfoStatus(`Preset ${preset.label} diterapkan.`);
  }

  function applyAutoPitch() {
    setPitchSemitones((prev) => clamp(prev + 1, -12, 12));
    setPlaybackRate(1);
    setNormalizeEnabled(true);
    setFadeIn(0.04);
    setFadeOut(0.06);
    setHighpass(46);
    setLowpass(16900);
    setReverbMix(0.07);
    setEchoAmount(0.03);
    setStereoBoost(0.06);
    setChorusMix(0.008);
    setBassBoost(0.24);
    setPresenceBoost(0.24);
    setLimiterDrive(0.18);
    setInfoStatus("Auto Pitch diterapkan.");
  }

  function applyAutoEnhance() {
    setGain(1.04);
    setNormalizeEnabled(true);
    setLowpass(17200);
    setHighpass(58);
    setStereoBoost(0.1);
    setEchoAmount(0.05);
    setReverbMix(0.08);
    setChorusMix(0.01);
    setBassBoost(0.45);
    setPresenceBoost(0.26);
    setLimiterDrive(0.22);
    setPulseDepth(0.06);
    setPulseDivision(1);
    setRhythmAmount(0.1);
    setRhythmSharpness(0.88);
    setInfoStatus("Auto Enhance diterapkan.");
  }

  function applyAutoFocus() {
    setHighpass(82);
    setLowpass(16200);
    setReverbMix(0.05);
    setEchoAmount(0.03);
    setChorusMix(0.003);
    setStereoBoost(0.05);
    setNormalizeEnabled(true);
    setFadeIn(0.03);
    setFadeOut(0.05);
    setBassBoost(0.18);
    setPresenceBoost(0.42);
    setLimiterDrive(0.18);
    setPulseDepth(0);
    setRhythmAmount(0);
    setInfoStatus("Auto Focus diterapkan.");
  }

  function applyAutoAir() {
    applyPreset("air");
    setInfoStatus("Auto Air diterapkan.");
  }

  function applyAutoWarm() {
    applyPreset("warm");
    setInfoStatus("Auto Warm diterapkan.");
  }

  function applyAutoNight() {
    applyPreset("night");
    setInfoStatus("Auto Night diterapkan.");
  }

  function applyAutoVocalPolish() {
    applyPreset("vocalPolish");
    setInfoStatus("Auto Vocal Polish diterapkan.");
  }

  function applyAutoWideClean() {
    applyPreset("wideClean");
    setInfoStatus("Auto Wide Clean diterapkan.");
  }

  function detectBpmNow() {
    if (!audioBuffer) {
      setErrorStatus("Upload audio dulu untuk deteksi BPM.");
      return;
    }

    const bpm = estimateBpm(audioBuffer);
    setDetectedBpm(bpm);

    if (bpm > 0) {
      setSuccessStatus(`BPM terdeteksi: ${bpm}`);
    } else {
      setErrorStatus("BPM belum bisa terbaca jelas dari audio ini.");
    }
  }

  function applyBeatSyncRemix() {
    if (!audioBuffer) {
      setErrorStatus("Upload audio dulu untuk Beat Sync.");
      return;
    }

    const bpm = detectedBpm || estimateBpm(audioBuffer);
    if (!bpm) {
      setErrorStatus("BPM belum terdeteksi. Jalankan Detect BPM dulu.");
      return;
    }

    setDetectedBpm(bpm);

    const quarter = 60 / bpm;
    const eighth = quarter / 2;

    const syncEcho = clamp(eighth * 0.42, 0.04, 0.1);
    const syncReverb = clamp(quarter * 0.14, 0.07, 0.13);

    setPlaybackRate(1);
    setPitchSemitones(0);
    setGain(1.04);
    setHighpass(52);
    setLowpass(17400);
    setEchoAmount(syncEcho);
    setReverbMix(syncReverb);
    setStereoBoost(0.11);
    setChorusMix(0.01);
    setBassBoost(0.55);
    setPresenceBoost(0.22);
    setLimiterDrive(0.24);
    setNormalizeEnabled(true);
    setSlowReverbMode(false);
    setFadeIn(0.04);
    setFadeOut(0.06);
    setPulseDepth(0.12);
    setPulseDivision(2);
    setRhythmAmount(0.22);
    setRhythmSharpness(0.92);
    setRhythmPattern(bpm >= 128 ? 2 : 1);
    setInfoStatus(`Beat Sync diterapkan untuk ${bpm} BPM.`);
  }

  function applyRhythmDrive() {
    const bpm = detectedBpm || 120;
    setDetectedBpm(bpm);

    setPulseDepth(0.18);
    setPulseDivision(bpm >= 120 ? 2 : 1);
    setRhythmAmount(0.32);
    setRhythmSharpness(0.92);
    setRhythmPattern(bpm >= 128 ? 2 : 1);

    setEchoAmount(0.05);
    setReverbMix(0.07);
    setStereoBoost(0.1);
    setLimiterDrive(0.22);

    setInfoStatus(`Rhythm Drive aktif untuk ${bpm} BPM.`);
  }

  function applyRhythmBounce() {
    const bpm = detectedBpm || 120;
    setDetectedBpm(bpm);

    setPulseDepth(0.1);
    setPulseDivision(2);
    setRhythmAmount(0.24);
    setRhythmSharpness(0.75);
    setRhythmPattern(2);

    setBassBoost(0.42);
    setEchoAmount(0.04);
    setStereoBoost(0.08);

    setInfoStatus(`Rhythm Bounce aktif untuk ${bpm} BPM.`);
  }

  function applyRhythmRemix() {
    if (!audioBuffer) {
      setErrorStatus("Upload audio dulu untuk Rhythm Remix.");
      return;
    }

    const bpm = detectedBpm || estimateBpm(audioBuffer) || 120;
    setDetectedBpm(bpm);

    setGain(1.03);
    setHighpass(48);
    setLowpass(17000);
    setEchoAmount(0.06);
    setReverbMix(0.08);
    setStereoBoost(0.1);
    setChorusMix(0.008);
    setBassBoost(0.42);
    setPresenceBoost(0.2);
    setLimiterDrive(0.22);
    setNormalizeEnabled(true);
    setSlowReverbMode(false);
    setPulseDepth(0.18);
    setPulseDivision(bpm >= 120 ? 2 : 1);
    setRhythmAmount(0.3);
    setRhythmSharpness(0.9);
    setRhythmPattern(bpm >= 128 ? 2 : 1);
    setInfoStatus(`Rhythm Remix aktif untuk ${bpm} BPM.`);
  }

  function handleSeek(time: number) {
    const next = clamp(time, 0, duration);
    setCurrentTime(next);
    playOffsetRef.current = next;

    if (waveSurferRef.current?.setTime) {
      try {
        waveSurferRef.current.setTime(next);
      } catch {}
    }

    if (isPlayingRef.current) {
      scheduleLiveRestart(next);
    }
  }

  useEffect(() => {
    if (!isPlayingRef.current || !audioBuffer) return;
    scheduleLiveRestart();
    return () => clearPlaybackRestartTimer();
  }, [
    gain,
    lowpass,
    highpass,
    echoAmount,
    reverbMix,
    stereoBoost,
    chorusMix,
    bassBoost,
    presenceBoost,
    limiterDrive,
    pulseDepth,
    pulseDivision,
    slowReverbMode,
    normalizeEnabled,
    trimStart,
    trimEnd,
    fadeIn,
    fadeOut,
    reverse,
    rhythmAmount,
    rhythmSharpness,
    rhythmPattern,
    playbackRate,
    pitchSemitones,
  ]);

  const palette =
    theme === "dark"
      ? {
          page: "linear-gradient(180deg,#020617 0%,#07111f 38%,#040814 100%)",
          text: "#ffffff",
          sub: "#cbd5e1",
          card: "rgba(2,6,23,0.72)",
          border: "rgba(255,255,255,0.1)",
          panel: "rgba(255,255,255,0.05)",
          button: "#0f172a",
          soft: "rgba(255,255,255,0.04)",
        }
      : {
          page: "linear-gradient(180deg,#eef6ff 0%,#f8fbff 35%,#ffffff 100%)",
          text: "#0f172a",
          sub: "#475569",
          card: "rgba(255,255,255,0.94)",
          border: "rgba(15,23,42,0.12)",
          panel: "rgba(15,23,42,0.04)",
          button: "#ffffff",
          soft: "rgba(15,23,42,0.03)",
        };

  const solidButtonStyle: React.CSSProperties = {
    borderRadius: 16,
    border: "1px solid rgba(34,211,238,0.2)",
    background: "linear-gradient(90deg,#22d3ee,#60a5fa,#a78bfa)",
    color: "#020617",
    padding: "12px 18px",
    fontWeight: 800,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    cursor: "pointer",
    textDecoration: "none",
    justifyContent: "center",
  };

  const outlineButtonStyle: React.CSSProperties = {
    borderRadius: 16,
    border: `1px solid ${palette.border}`,
    background: palette.button,
    color: palette.text,
    padding: "12px 18px",
    fontWeight: 700,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    cursor: "pointer",
    textDecoration: "none",
    justifyContent: "center",
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 14,
    border: `1px solid ${palette.border}`,
    background: palette.panel,
    color: palette.text,
    outline: "none",
  };

  const cardStyle: React.CSSProperties = {
    background: palette.card,
    border: `1px solid ${palette.border}`,
    borderRadius: 30,
    padding: 24,
    boxShadow: "0 20px 60px rgba(0,0,0,0.24)",
    backdropFilter: "blur(16px)",
  };

  const statusStyle =
    statusTone === "success"
      ? {
          background: "rgba(16,185,129,0.12)",
          border: "1px solid rgba(16,185,129,0.25)",
          color: "#bbf7d0",
        }
      : statusTone === "error"
      ? {
          background: "rgba(244,63,94,0.12)",
          border: "1px solid rgba(244,63,94,0.25)",
          color: "#fecdd3",
        }
      : {
          background: "rgba(34,211,238,0.12)",
          border: "1px solid rgba(34,211,238,0.25)",
          color: "#cffafe",
        };

  if (authLoading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background:
            "linear-gradient(180deg,#020617 0%,#07111f 38%,#040814 100%)",
          color: "#fff",
          fontFamily:
            'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        }}
      >
        Memuat studio...
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: palette.page,
        color: palette.text,
        padding: 20,
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      <div style={{ maxWidth: 1380, margin: "0 auto" }}>
        <div
          style={{
            display: "grid",
            gap: 24,
            gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
            marginBottom: 24,
          }}
        >
          <div style={cardStyle}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 16,
                marginBottom: 18,
              }}
            >
              <div style={{ display: "flex", justifyContent: "center" }}>
                <div
                  style={{
                    borderRadius: 999,
                    border: `1px solid ${palette.border}`,
                    background:
                      theme === "dark"
                        ? "linear-gradient(90deg, rgba(34,211,238,0.08), rgba(96,165,250,0.08), rgba(167,139,250,0.08))"
                        : "linear-gradient(90deg, rgba(34,211,238,0.12), rgba(96,165,250,0.12), rgba(167,139,250,0.12))",
                    padding: "12px 24px",
                    fontWeight: 900,
                    letterSpacing: "0.24em",
                    fontSize: 13,
                    textAlign: "center",
                    whiteSpace: "nowrap",
                    boxShadow: "0 10px 40px rgba(0,0,0,0.12)",
                  }}
                >
                  MUSIC REMIX BY FAMI
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 12,
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    borderRadius: 999,
                    background: palette.panel,
                    padding: "10px 14px",
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  {sessionUser?.username}
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    onClick={() =>
                      setTheme((prev) => (prev === "dark" ? "light" : "dark"))
                    }
                    style={outlineButtonStyle}
                  >
                    {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                    {theme === "dark" ? "Light" : "Dark"}
                  </button>

                  {sessionUser?.role === "OWNER" ? (
                    <a href="/admin" style={outlineButtonStyle}>
                      <Shield size={16} />
                      Admin
                    </a>
                  ) : null}

                  <button onClick={handleLogoutReal} style={outlineButtonStyle}>
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </div>
            </div>

            <h1
              style={{
                fontSize: "clamp(34px, 6vw, 58px)",
                lineHeight: 1.02,
                margin: 0,
                fontWeight: 900,
                letterSpacing: "-0.03em",
              }}
            >
              Remix lebih hidup, ritme lebih kerasa, tweak sambil play tetap jalan.
            </h1>

            <p
              style={{
                color: palette.sub,
                lineHeight: 1.85,
                marginTop: 16,
                fontSize: 16,
                maxWidth: 760,
              }}
            >
              Sekarang kamu bisa mainin bass, presence, pitch, tempo, reverb,
              stereo, chorus, rhythm pulse, beat sync, dan rhythm remix sambil
              lagu tetap muter.
            </p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setDragActive(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const dropped = e.dataTransfer.files?.[0];
                handleFileSelection(dropped);
              }}
              style={{
                marginTop: 20,
                borderRadius: 24,
                border: `1px dashed ${
                  dragActive ? "rgba(34,211,238,0.8)" : palette.border
                }`,
                background: dragActive
                  ? "rgba(34,211,238,0.08)"
                  : palette.soft,
                padding: 22,
              }}
            >
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 16,
                    display: "grid",
                    placeItems: "center",
                    background: "rgba(255,255,255,0.08)",
                  }}
                >
                  <Upload size={22} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800 }}>Upload / Drag & Drop Audio</div>
                  <div style={{ color: palette.sub, marginTop: 6, lineHeight: 1.6 }}>
                    Tarik file audio ke sini atau klik tombol upload untuk mulai remix.
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 18 }}>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  style={solidButtonStyle}
                >
                  <Upload size={16} />
                  Upload Music
                </button>

                <button
                  onClick={() => processAudio("wav")}
                  disabled={!audioBuffer || isProcessing}
                  style={outlineButtonStyle}
                >
                  <Music2 size={16} />
                  Render WAV
                </button>

                <button
                  onClick={() => processAudio("mp3")}
                  disabled={!audioBuffer || isProcessing || !ffmpegReady}
                  style={{
                    ...outlineButtonStyle,
                    opacity: !ffmpegReady ? 0.6 : 1,
                  }}
                >
                  <Download size={16} />
                  {ffmpegReady ? "Export MP3" : "Loading MP3 Engine..."}
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                style={{ display: "none" }}
                onChange={(e) => handleFileSelection(e.target.files?.[0])}
              />
            </div>
          </div>

          <div
            style={{
              ...cardStyle,
              display: "grid",
              gap: 14,
            }}
          >
            {[
              [
                AudioWaveform,
                "Live Tweak Stabil",
                "Saat lagi play lalu kamu ubah bass, pitch, reverb, rhythm, atau slider lain, preview otomatis refresh dari posisi sekarang.",
              ],
              [
                Gauge,
                "Ritme Lebih Terasa",
                "Rhythm Drive, Rhythm Bounce, Beat Sync, dan Rhythm Remix sekarang lebih kebaca dibanding sebelumnya.",
              ],
              [
                Radio,
                "Pitch Lebih Bebas",
                "Pitch sekarang tidak mentok 1-2-3 lagi. Slider bebas dari -12 sampai +12 semitone.",
              ],
            ].map(([Icon, title, text]) => {
              const IconComp = Icon as React.ComponentType<{ size?: number }>;
              return (
                <div
                  key={title as string}
                  style={{
                    display: "flex",
                    gap: 14,
                    alignItems: "flex-start",
                    borderRadius: 22,
                    border: `1px solid ${palette.border}`,
                    background: palette.panel,
                    padding: 16,
                  }}
                >
                  <div
                    style={{
                      borderRadius: 16,
                      background: "rgba(255,255,255,0.08)",
                      padding: 12,
                    }}
                  >
                    <IconComp size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800 }}>{title as string}</div>
                    <div
                      style={{
                        color: palette.sub,
                        fontSize: 14,
                        lineHeight: 1.7,
                        marginTop: 6,
                      }}
                    >
                      {text as string}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gap: 24,
            gridTemplateColumns: "minmax(0,1.18fr) minmax(320px,0.82fr)",
          }}
        >
          <div style={{ display: "grid", gap: 24 }}>
            <div style={cardStyle}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "center",
                  marginBottom: 18,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 800 }}>Live Preview</div>
                <div
                  style={{
                    borderRadius: 999,
                    background: "rgba(16,185,129,0.14)",
                    color: theme === "dark" ? "#bbf7d0" : "#065f46",
                    padding: "8px 12px",
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  {file ? file.name : "No file loaded"}
                </div>
              </div>

              <div
                style={{
                  borderRadius: 22,
                  border: `1px solid ${palette.border}`,
                  background: "rgba(0,0,0,0.18)",
                  padding: 12,
                }}
              >
                <div
                  ref={waveformContainerRef}
                  style={{
                    width: "100%",
                    minHeight: 180,
                    borderRadius: 18,
                    overflow: "hidden",
                  }}
                />
              </div>

              <div
                style={{
                  marginTop: 14,
                  borderRadius: 18,
                  border: `1px solid ${palette.border}`,
                  background: palette.panel,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 14,
                    color: palette.sub,
                    marginBottom: 8,
                  }}
                >
                  <span>Seek Music</span>
                  <span>
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step={0.01}
                  value={currentTime}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  style={{ width: "100%" }}
                  disabled={!audioBuffer}
                />

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: palette.sub,
                    fontSize: 12,
                    marginTop: 8,
                  }}
                >
                  <span>00:00</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <div
                style={{
                  marginTop: 16,
                  borderRadius: 20,
                  border: `1px solid ${palette.border}`,
                  background: "rgba(0,0,0,0.2)",
                  padding: 16,
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gap: 12,
                    gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
                    marginBottom: 12,
                  }}
                >
                  {[
                    ["Now", formatTime(currentTime)],
                    ["Total", formatTime(duration)],
                    ["Trim", formatTime(trimmedDuration)],
                    ["BPM", detectedBpm ? String(detectedBpm) : "--"],
                  ].map(([title, value]) => (
                    <div
                      key={title}
                      style={{
                        borderRadius: 14,
                        border: `1px solid ${palette.border}`,
                        background: palette.panel,
                        padding: 12,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 11,
                          textTransform: "uppercase",
                          color: palette.sub,
                          letterSpacing: "0.08em",
                          marginBottom: 4,
                        }}
                      >
                        {title}
                      </div>
                      <div style={{ fontWeight: 800 }}>{value}</div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: palette.sub,
                    fontSize: 14,
                    marginBottom: 10,
                  }}
                >
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>

                <div
                  style={{
                    height: 8,
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.08)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                      background: "linear-gradient(90deg,#22d3ee,#60a5fa,#a78bfa)",
                    }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 18 }}>
                <button onClick={playPreview} disabled={!audioBuffer} style={solidButtonStyle}>
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  {isPlaying ? "Pause" : "Play"}
                </button>

                <button onClick={() => handleSeek(0)} style={outlineButtonStyle}>
                  <SkipBack size={16} />
                  Back to Start
                </button>

                <button onClick={resetControls} style={outlineButtonStyle}>
                  <RotateCcw size={16} />
                  Reset
                </button>

                <button
                  onClick={handleDownloadResult}
                  disabled={!processedUrl}
                  style={solidButtonStyle}
                >
                  <Download size={16} />
                  Download Result
                </button>
              </div>

              <div style={{ ...statusStyle, borderRadius: 18, padding: 16, marginTop: 18 }}>
                {status}
              </div>

              {isProcessing && (
                <div style={{ marginTop: 16 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      color: palette.sub,
                      fontSize: 14,
                      marginBottom: 8,
                    }}
                  >
                    <span>Processing</span>
                    <span>{progress}%</span>
                  </div>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 999,
                      background: "rgba(255,255,255,0.08)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${progress}%`,
                        background: "linear-gradient(90deg,#22d3ee,#60a5fa,#a78bfa)",
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div style={cardStyle}>
              <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>
                Recent Render History
              </div>

              {history.length === 0 ? (
                <div style={{ color: palette.sub, fontSize: 14 }}>
                  Belum ada riwayat render.
                </div>
              ) : (
                <div style={{ display: "grid", gap: 12 }}>
                  {history.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        borderRadius: 18,
                        border: `1px solid ${palette.border}`,
                        background: palette.panel,
                        padding: 14,
                      }}
                    >
                      <div style={{ fontWeight: 800 }}>{item.fileName}</div>
                      <div style={{ marginTop: 6, color: palette.sub, fontSize: 14 }}>
                        {item.presetName} • {formatTime(item.duration)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "grid", gap: 24 }}>
            <div style={cardStyle}>
              <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>
                Auto Engine
              </div>

              <div
                style={{
                  display: "grid",
                  gap: 10,
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                  marginBottom: 18,
                }}
              >
                <button onClick={detectBpmNow} style={solidButtonStyle}>
                  <Activity size={16} />
                  Detect BPM
                </button>

                <button onClick={applyBeatSyncRemix} style={outlineButtonStyle}>
                  <Gauge size={16} />
                  Beat Sync
                </button>

                <button onClick={applyRhythmDrive} style={outlineButtonStyle}>
                  <Radio size={16} />
                  Rhythm Drive
                </button>

                <button onClick={applyRhythmBounce} style={outlineButtonStyle}>
                  <Gauge size={16} />
                  Rhythm Bounce
                </button>

                <button onClick={applyRhythmRemix} style={outlineButtonStyle}>
                  <Radio size={16} />
                  Rhythm Remix
                </button>

                <button onClick={applyAutoEnhance} style={outlineButtonStyle}>
                  <SlidersHorizontal size={16} />
                  Auto Enhance
                </button>

                <button onClick={applyAutoFocus} style={outlineButtonStyle}>
                  <Headphones size={16} />
                  Auto Focus
                </button>

                <button onClick={applyAutoPitch} style={outlineButtonStyle}>
                  <Wand2 size={16} />
                  Auto Pitch
                </button>

                <button onClick={applyAutoVocalPolish} style={outlineButtonStyle}>
                  <Headphones size={16} />
                  Vocal Polish
                </button>

                <button onClick={applyAutoWideClean} style={outlineButtonStyle}>
                  <Waves size={16} />
                  Wide Clean
                </button>

                <button onClick={() => applyPreset("smart")} style={outlineButtonStyle}>
                  <Sparkles size={16} />
                  Smart Remix
                </button>

                <button onClick={applyAutoAir} style={outlineButtonStyle}>
                  <Waves size={16} />
                  Auto Air
                </button>

                <button onClick={applyAutoWarm} style={outlineButtonStyle}>
                  <Disc3 size={16} />
                  Auto Warm
                </button>

                <button onClick={applyAutoNight} style={outlineButtonStyle}>
                  <Moon size={16} />
                  Auto Night
                </button>
              </div>

              <div style={{ color: palette.sub, fontSize: 14, marginBottom: 10 }}>
                Preset Efek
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
                      ...outlineButtonStyle,
                      background:
                        activePreset === key
                          ? "rgba(34,211,238,0.14)"
                          : outlineButtonStyle.background,
                    }}
                  >
                    <Sparkles size={16} />
                    {PRESETS[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div style={cardStyle}>
              <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>
                Remix Controls
              </div>

              {[
                ["Speed", playbackRate, setPlaybackRate, 0.5, 2, 0.01, "x"],
                ["Pitch", pitchSemitones, setPitchSemitones, -12, 12, 1, " st"],
                ["Gain", gain, setGain, 0.8, 1.12, 0.01, "x"],
                ["Bass", bassBoost, setBassBoost, 0, 1.5, 0.01, ""],
                ["Presence", presenceBoost, setPresenceBoost, 0, 1.2, 0.01, ""],
                ["Limiter", limiterDrive, setLimiterDrive, 0, 0.5, 0.01, ""],
                ["Pulse Depth", pulseDepth, setPulseDepth, 0, 0.5, 0.01, ""],
                ["Pulse Rate", pulseDivision, setPulseDivision, 1, 4, 1, "x"],
                ["Rhythm Amount", rhythmAmount, setRhythmAmount, 0, 0.8, 0.01, ""],
                ["Rhythm Sharpness", rhythmSharpness, setRhythmSharpness, 0.2, 1, 0.01, ""],
                ["Rhythm Pattern", rhythmPattern, setRhythmPattern, 1, 4, 1, "x"],
                ["Low-pass", lowpass, setLowpass, 8000, 20000, 50, " Hz"],
                ["High-pass", highpass, setHighpass, 20, 150, 1, " Hz"],
                ["Echo", echoAmount, setEchoAmount, 0, 0.18, 0.01, ""],
                ["Reverb", reverbMix, setReverbMix, 0, 0.2, 0.01, ""],
                ["Stereo", stereoBoost, setStereoBoost, 0, 0.18, 0.01, ""],
                ["Chorus", chorusMix, setChorusMix, 0, 0.03, 0.001, ""],
                ["Fade In", fadeIn, setFadeIn, 0, 3, 0.05, " s"],
                ["Fade Out", fadeOut, setFadeOut, 0, 3, 0.05, " s"],
              ].map(([label, value, setter, min, max, step, suffix]) => (
                <div key={label as string} style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      color: palette.sub,
                      fontSize: 14,
                      marginBottom: 8,
                    }}
                  >
                    <span>{label as string}</span>
                    <span>
                      {Number(value).toFixed(Number(step) >= 1 ? 0 : 3)}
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
                  borderRadius: 18,
                  border: `1px solid ${palette.border}`,
                  background: "rgba(0,0,0,0.2)",
                  padding: 16,
                  marginBottom: 18,
                }}
              >
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
                  <Scissors size={16} />
                  <strong>Trim Range</strong>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      color: palette.sub,
                      fontSize: 14,
                      marginBottom: 8,
                    }}
                  >
                    <span>Trim Start</span>
                    <span>{trimStart.toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={99}
                    step={1}
                    value={trimStart}
                    onChange={(e) =>
                      setTrimStart(Math.min(Number(e.target.value), trimEnd - 1))
                    }
                    style={{ width: "100%" }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      color: palette.sub,
                      fontSize: 14,
                      marginBottom: 8,
                    }}
                  >
                    <span>Trim End</span>
                    <span>{trimEnd.toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    step={1}
                    value={trimEnd}
                    onChange={(e) =>
                      setTrimEnd(Math.max(Number(e.target.value), trimStart + 1))
                    }
                    style={{ width: "100%" }}
                  />
                </div>

                <div style={{ marginTop: 12, color: palette.sub, fontSize: 14 }}>
                  Durasi aktif: {formatTime(trimmedDuration)}
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gap: 10,
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                }}
              >
                <button
                  onClick={() => setReverse((prev) => !prev)}
                  style={outlineButtonStyle}
                >
                  Reverse: {reverse ? "On" : "Off"}
                </button>

                <button
                  onClick={() => setNormalizeEnabled((prev) => !prev)}
                  style={outlineButtonStyle}
                >
                  Normalize: {normalizeEnabled ? "On" : "Off"}
                </button>

                <button
                  onClick={() => setSlowReverbMode((prev) => !prev)}
                  style={outlineButtonStyle}
                >
                  Slow Reverb: {slowReverbMode ? "On" : "Off"}
                </button>

                <button
                  onClick={() => {
                    setPitchSemitones(0);
                    setPlaybackRate(1);
                    setInfoStatus("Pitch dan speed direset.");
                  }}
                  style={outlineButtonStyle}
                >
                  Reset Pitch/Speed
                </button>
              </div>
            </div>

            <div style={cardStyle}>
              <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>
                Project Database
              </div>

              <form onSubmit={handleCreateProject} style={{ display: "grid", gap: 12 }}>
                <input
                  value={projectCreateName}
                  onChange={(e) => setProjectCreateName(e.target.value)}
                  placeholder="Nama project baru"
                  style={inputStyle}
                />

                <button type="submit" style={solidButtonStyle}>
                  <FolderPlus size={16} />
                  Buat Project
                </button>
              </form>

              <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
                {projects.length === 0 ? (
                  <div style={{ color: palette.sub }}>Belum ada project database.</div>
                ) : (
                  projects.map((project) => (
                    <div
                      key={project.id}
                      style={{
                        borderRadius: 18,
                        border: `1px solid ${palette.border}`,
                        background: palette.panel,
                        padding: 14,
                      }}
                    >
                      <div style={{ fontWeight: 800 }}>{project.title}</div>
                      <div style={{ marginTop: 6, color: palette.sub, fontSize: 14 }}>
                        Status: {project.status}
                      </div>
                      <div style={{ marginTop: 4, color: palette.sub, fontSize: 13 }}>
                        {new Date(project.createdAt).toLocaleString()}
                      </div>

                      <a
                        href={`/projects/${project.id}`}
                        style={{
                          marginTop: 12,
                          display: "inline-flex",
                          textDecoration: "none",
                          borderRadius: 14,
                          padding: "10px 14px",
                          background: "linear-gradient(90deg,#22d3ee,#60a5fa,#a78bfa)",
                          color: "#020617",
                          fontWeight: 800,
                        }}
                      >
                        Buka Project
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}