"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Block = "S" | "P" | "D" | "F";
type Mode = "catalog" | "developmental" | "relational";

type Stage = {
  name: string;
  ages: string;
  feel: string;
  description: string;
};

type Faculty = {
  id: string;
  symbol: string;
  name: string;
  block: Block;
  definition: string;
};

type FacultyState = {
  stage: number;
  accessibility: number;
};

type Mood = {
  intensity: number;
  turbulence: number;
  coherence: number;
  valence: number;
  arousal: number;
  openness: number;
};

type Snapshot = {
  id: string;
  createdAt: string;
  name: string;
  mode: Mode;
  activeStage: number;
  selectedId: string;
  facultyState: Record<string, FacultyState>;
  mood: Mood;
};

const TAU = Math.PI * 2;

const STAGES: Stage[] = [
  { name: "Imprinting", ages: "0–1", feel: "Raw emergence", description: "Immediate sensation, attachment cues, and the first traces of safety." },
  { name: "Autogenic", ages: "1–3", feel: "Reflexive repetition", description: "The self begins to act, repeat, resist, and discover its own momentum." },
  { name: "Intentional", ages: "3–5", feel: "Patterned recognition", description: "Purpose appears through play, imitation, language, and directed wanting." },
  { name: "Competence", ages: "5–7", feel: "Early symbolization", description: "Skill, rules, symbols, and practical mastery become visible." },
  { name: "Mirror", ages: "7–10", feel: "Social encoding", description: "The self is reflected through comparison, recognition, and belonging." },
  { name: "Bonding", ages: "10–13", feel: "Deliberate choice", description: "Affiliation, loyalty, differentiation, and social judgment intensify." },
  { name: "Generative", ages: "13–18", feel: "Reflective control", description: "Identity is tested through agency, ideals, risk, and authorship." },
  { name: "Integration", ages: "18–30", feel: "Identity integration", description: "Multiple roles and capacities are coordinated into a workable life." },
  { name: "Reflection", ages: "30–45", feel: "Generative action", description: "Experience becomes pattern, contribution, revision, and sustained craft." },
  { name: "Transcendence", ages: "45–60", feel: "Wise discernment", description: "Priorities sharpen through perspective, limitation, care, and choice." },
  { name: "Unity", ages: "60–75", feel: "Legacy orientation", description: "Knowledge is compressed into stewardship, transmission, and acceptance." },
  { name: "Return", ages: "75+", feel: "Distilled transcendence", description: "The arc returns toward presence, essence, relation, and release." },
];

const FACULTIES: Faculty[] = [
  { id: "PTMF-001", symbol: "Ps", name: "Primary Sensation", block: "S", definition: "Registers immediate sensory qualities before deliberate interpretation." },
  { id: "PTMF-002", symbol: "At", name: "Attention", block: "S", definition: "Selects and sustains what becomes foreground in experience." },
  { id: "PTMF-003", symbol: "PMA", name: "Present Moment Awareness", block: "S", definition: "Maintains contact with the presently unfolding field." },
  { id: "PTMF-004", symbol: "Es", name: "Basic Emotion", block: "S", definition: "Generates rapid affective orientation toward events and needs." },
  { id: "PTMF-005", symbol: "In", name: "Intentionality", block: "S", definition: "Directs awareness or action toward an object, aim, or possibility." },
  { id: "PTMF-006", symbol: "Pc", name: "Perception", block: "P", definition: "Organizes sensory input into coherent objects, scenes, and events." },
  { id: "PTMF-007", symbol: "It", name: "Interpretation", block: "P", definition: "Assigns context and provisional meaning to what is perceived." },
  { id: "PTMF-008", symbol: "Mr", name: "Memory Recall", block: "P", definition: "Reactivates prior experience for present use and comparison." },
  { id: "PTMF-009", symbol: "Lt", name: "Language & Thought", block: "P", definition: "Shapes and communicates experience through symbols and propositions." },
  { id: "PTMF-010", symbol: "Rs", name: "Reasoning", block: "P", definition: "Transforms premises, evidence, and relations into conclusions." },
  { id: "PTMF-011", symbol: "Im", name: "Imagination", block: "P", definition: "Constructs possibilities beyond the immediately given." },
  { id: "PTMF-012", symbol: "Pl", name: "Planning", block: "P", definition: "Orders intended actions across constraints, time, and goals." },
  { id: "PTMF-013", symbol: "Sa", name: "Self-Awareness", block: "P", definition: "Makes one’s own condition, position, and activity available for reflection." },
  { id: "PTMF-014", symbol: "Jd", name: "Judgment", block: "P", definition: "Evaluates alternatives by criteria, consequence, and context." },
  { id: "PTMF-015", symbol: "Dm", name: "Decision Making", block: "P", definition: "Commits among alternatives and converts evaluation into direction." },
  { id: "PTMF-016", symbol: "Ee", name: "Emotional Experience", block: "D", definition: "Integrates bodily feeling, affect, appraisal, and personal meaning." },
  { id: "PTMF-017", symbol: "Ep", name: "Empathy", block: "D", definition: "Models and responds to another person’s felt perspective." },
  { id: "PTMF-018", symbol: "Mrl", name: "Moral Reasoning", block: "D", definition: "Considers obligation, harm, care, justice, and responsibility." },
  { id: "PTMF-019", symbol: "Mc", name: "Metacognition", block: "D", definition: "Observes and regulates one’s own cognitive processes." },
  { id: "PTMF-020", symbol: "Vw", name: "Volition / Willpower", block: "D", definition: "Sustains chosen action through resistance, uncertainty, or delay." },
  { id: "PTMF-021", symbol: "Ct", name: "Temporal Awareness", block: "F", definition: "Locates experience within duration, sequence, anticipation, and finitude." },
  { id: "PTMF-022", symbol: "Cn", name: "Narrative Identity", block: "F", definition: "Organizes remembered and anticipated life into a revisable self-story." },
  { id: "PTMF-023", symbol: "Mp", name: "Meaning & Purpose", block: "F", definition: "Relates activity to value, direction, vocation, and significance." },
  { id: "PTMF-024", symbol: "Tr", name: "Transcendence", block: "F", definition: "Orients the self toward realities, values, or relations beyond itself." },
];

const BLOCKS: Record<Block, { name: string; color: string; radius: number }> = {
  S: { name: "Sensory", color: "#63d5ff", radius: 0.34 },
  P: { name: "Processing", color: "#72e8b3", radius: 0.49 },
  D: { name: "Deliberative", color: "#ffb467", radius: 0.64 },
  F: { name: "Integrative", color: "#b69aff", radius: 0.79 },
};

const MODE_COPY: Record<Mode, { label: string; rule: string }> = {
  catalog: { label: "Catalog", rule: "Rings show categorical block membership." },
  developmental: { label: "Developmental", rule: "Angle selects developmental context; rings remain categorical." },
  relational: { label: "Relational", rule: "Angle selects context; radius describes provisional accessibility." },
};

const MOOD_DIMENSIONS: { key: keyof Mood; label: string }[] = [
  { key: "intensity", label: "Intensity" },
  { key: "turbulence", label: "Turbulence" },
  { key: "coherence", label: "Coherence" },
  { key: "valence", label: "Valence" },
  { key: "arousal", label: "Arousal" },
  { key: "openness", label: "Openness" },
];

const DEFAULT_MOOD: Mood = { intensity: 0.48, turbulence: 0.24, coherence: 0.72, valence: 0.56, arousal: 0.42, openness: 0.64 };
const STORAGE_KEY = "selfClock3DFacultyLab.v0.3";

const defaultFacultyState = (): Record<string, FacultyState> =>
  Object.fromEntries(FACULTIES.map((faculty, index) => [faculty.id, { stage: (index * 5 + Math.floor(index / 4)) % 12, accessibility: 0.36 + (index % 6) * 0.1 }]));

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  return { r: value >> 16, g: (value >> 8) & 255, b: value & 255 };
}

function drawOrb(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, selected: boolean, symbol: string, alpha: number) {
  const rgb = hexToRgb(color);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = color;
  ctx.shadowBlur = selected ? 28 : 13;
  const glow = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.1, x, y, radius);
  glow.addColorStop(0, "#ffffff");
  glow.addColorStop(0.18, color);
  glow.addColorStop(0.66, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, .6)`);
  glow.addColorStop(1, "rgba(3, 8, 20, .94)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = selected ? "#ffffff" : `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, .72)`;
  ctx.lineWidth = selected ? 2.1 : 0.8;
  ctx.stroke();
  ctx.fillStyle = selected ? "#07111e" : "#dcecff";
  ctx.font = `${selected ? 700 : 600} ${Math.max(8, radius * 0.7)}px ui-sans-serif, system-ui`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(symbol, x, y + 0.5);
  ctx.restore();
}

function ClockField({ mode, activeStage, selectedId, facultyState, mood, onSelect, onMove }: {
  mode: Mode;
  activeStage: number;
  selectedId: string;
  facultyState: Record<string, FacultyState>;
  mood: Mood;
  onSelect: (id: string) => void;
  onMove: (id: string, stage: number, accessibility: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const geometryRef = useRef<{ width: number; height: number; cx: number; cy: number; scale: number; nodes: { id: string; x: number; y: number }[] }>({ width: 0, height: 0, cx: 0, cy: 0, scale: 1, nodes: [] });
  const draggingRef = useRef<string | null>(null);
  const hoverRef = useRef<string | null>(null);
  const rotationRef = useRef({ x: 0, y: 0 });
  const targetRotationRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    let start = performance.now();

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const width = rect.width;
      const height = rect.height;
      const cx = width * 0.5;
      const cy = height * 0.53;
      const scale = Math.min(width * 0.43, height * 0.6);
      const t = (now - start) / 1000;
      rotationRef.current.x += (targetRotationRef.current.x - rotationRef.current.x) * 0.035;
      rotationRef.current.y += (targetRotationRef.current.y - rotationRef.current.y) * 0.035;
      const tilt = 0.54 + rotationRef.current.y * 0.08;
      const spin = rotationRef.current.x * 0.08;
      ctx.clearRect(0, 0, width, height);

      const backdrop = ctx.createRadialGradient(cx, cy * 0.86, 0, cx, cy, scale * 1.6);
      backdrop.addColorStop(0, "rgba(32, 79, 130, .18)");
      backdrop.addColorStop(0.48, "rgba(10, 20, 42, .12)");
      backdrop.addColorStop(1, "rgba(2, 5, 14, 0)");
      ctx.fillStyle = backdrop;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < 86; i++) {
        const px = ((i * 137.51) % 100) / 100 * width;
        const py = ((i * 67.17) % 100) / 100 * height;
        const twinkle = 0.12 + Math.sin(t * 0.7 + i) * 0.06;
        ctx.fillStyle = `rgba(174, 211, 255, ${twinkle})`;
        ctx.fillRect(px, py, i % 7 === 0 ? 1.3 : 0.7, i % 7 === 0 ? 1.3 : 0.7);
      }

      const project = (radius: number, angle: number, lift = 0) => {
        const a = angle + spin;
        const x = cx + Math.cos(a) * radius * scale;
        const y = cy + Math.sin(a) * radius * scale * tilt - lift;
        const depth = (Math.sin(a) + 1) / 2;
        return { x, y, depth };
      };

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, tilt);
      const plate = ctx.createRadialGradient(-scale * 0.22, -scale * 0.28, scale * 0.06, 0, 0, scale);
      plate.addColorStop(0, "rgba(30, 63, 105, .17)");
      plate.addColorStop(0.62, "rgba(8, 18, 38, .4)");
      plate.addColorStop(1, "rgba(2, 7, 18, .72)");
      ctx.fillStyle = plate;
      ctx.beginPath();
      ctx.arc(0, 0, scale * 0.94, 0, TAU);
      ctx.fill();

      const sectorStart = -Math.PI / 2 + activeStage * TAU / 12 + spin;
      ctx.fillStyle = "rgba(103, 221, 255, .075)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, scale * 0.94, sectorStart - TAU / 24, sectorStart + TAU / 24);
      ctx.closePath();
      ctx.fill();

      Object.entries(BLOCKS).forEach(([key, block]) => {
        const visible = mode !== "relational";
        ctx.strokeStyle = visible ? `${block.color}44` : "rgba(150, 181, 223, .14)";
        ctx.lineWidth = key === "F" ? 1.4 : 0.8;
        ctx.setLineDash(key === "P" || key === "F" ? [3, 7] : []);
        ctx.beginPath();
        ctx.arc(0, 0, scale * block.radius, 0, TAU);
        ctx.stroke();
      });
      if (mode === "relational") {
        [0.28, 0.45, 0.62, 0.79].forEach((radius) => {
          ctx.strokeStyle = "rgba(154, 181, 220, .12)";
          ctx.setLineDash([2, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, scale * radius, 0, TAU);
          ctx.stroke();
        });
      }
      ctx.setLineDash([]);
      for (let i = 0; i < 12; i++) {
        const angle = -Math.PI / 2 + i * TAU / 12 + spin;
        ctx.strokeStyle = i === activeStage ? "rgba(112, 221, 255, .65)" : "rgba(137, 164, 204, .13)";
        ctx.lineWidth = i === activeStage ? 1.4 : 0.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * scale * 0.16, Math.sin(angle) * scale * 0.16);
        ctx.lineTo(Math.cos(angle) * scale * 0.94, Math.sin(angle) * scale * 0.94);
        ctx.stroke();
      }
      ctx.restore();

      const pointerPoint = project(0.91, -Math.PI / 2 + activeStage * TAU / 12);
      const pointerGlow = ctx.createLinearGradient(cx, cy, pointerPoint.x, pointerPoint.y);
      pointerGlow.addColorStop(0, "rgba(111, 224, 255, .06)");
      pointerGlow.addColorStop(1, "rgba(111, 224, 255, .84)");
      ctx.strokeStyle = pointerGlow;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(pointerPoint.x, pointerPoint.y);
      ctx.stroke();

      const nodes = FACULTIES.map((faculty, index) => {
        const inBlock = FACULTIES.filter((candidate) => candidate.block === faculty.block);
        const localIndex = inBlock.findIndex((candidate) => candidate.id === faculty.id);
        const current = facultyState[faculty.id];
        const angle = mode === "catalog"
          ? -Math.PI / 2 + localIndex / inBlock.length * TAU + ["S", "P", "D", "F"].indexOf(faculty.block) * 0.11
          : -Math.PI / 2 + current.stage * TAU / 12;
        const radius = mode === "relational" ? 0.25 + current.accessibility * 0.57 : BLOCKS[faculty.block].radius;
        const bob = mode === "catalog" ? Math.sin(t * (0.55 + mood.arousal) + index * 1.7) * (0.8 + mood.turbulence * 4) : 0;
        const p = project(radius, angle, 5 + bob);
        return { faculty, x: p.x, y: p.y, depth: p.depth, radius: 10 + p.depth * 3 };
      }).sort((a, b) => a.depth - b.depth);

      const selectedNode = nodes.find((node) => node.faculty.id === selectedId);
      if (selectedNode) {
        ctx.strokeStyle = `${BLOCKS[selectedNode.faculty.block].color}42`;
        ctx.lineWidth = 0.9;
        ctx.setLineDash([3, 6]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(selectedNode.x, selectedNode.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      nodes.forEach((node) => drawOrb(
        ctx,
        node.x,
        node.y,
        node.radius + (node.faculty.id === selectedId ? 2 : 0),
        BLOCKS[node.faculty.block].color,
        node.faculty.id === selectedId,
        node.faculty.symbol,
        0.72 + node.depth * 0.28,
      ));

      const coreRadius = 34 + mood.intensity * 12;
      const core = ctx.createRadialGradient(cx - 13, cy - 16, 3, cx, cy, coreRadius + 9);
      core.addColorStop(0, "#ffffff");
      core.addColorStop(0.15, mood.valence > .5 ? "#d4fff5" : "#d8e7ff");
      core.addColorStop(0.45, mood.openness > .5 ? "#4784c2" : "#555d91");
      core.addColorStop(0.78, "#15233d");
      core.addColorStop(1, "rgba(4, 8, 20, .35)");
      ctx.shadowColor = "#5edcff";
      ctx.shadowBlur = 18 + mood.coherence * 28;
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy - 3, coreRadius, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#eefcff";
      ctx.font = "700 10px ui-sans-serif, system-ui";
      ctx.letterSpacing = "2px";
      ctx.textAlign = "center";
      ctx.fillText("SELF", cx, cy + 1);

      geometryRef.current = { width, height, cx, cy, scale, nodes: nodes.map((node) => ({ id: node.faculty.id, x: node.x, y: node.y })) };
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [activeStage, facultyState, mode, mood, selectedId]);

  const findNode = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    return geometryRef.current.nodes
      .map((node) => ({ ...node, distance: Math.hypot(node.x - x, node.y - y) }))
      .filter((node) => node.distance < 25)
      .sort((a, b) => a.distance - b.distance)[0] ?? null;
  };

  const moveSelected = useCallback((id: string, clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const g = geometryRef.current;
    const nx = (clientX - rect.left - g.cx) / g.scale;
    const nz = (clientY - rect.top - g.cy) / (g.scale * 0.54);
    let angle = Math.atan2(nz, nx) + Math.PI / 2;
    if (angle < 0) angle += TAU;
    const stage = Math.round(angle / (TAU / 12)) % 12;
    const accessibility = clamp((Math.hypot(nx, nz) - 0.25) / 0.57, 0, 1);
    onMove(id, stage, accessibility);
  }, [onMove]);

  return (
    <canvas
      ref={canvasRef}
      className="clock-canvas"
      aria-label="Interactive orbital map of the twenty-four faculties"
      onPointerDown={(event) => {
        const node = findNode(event.clientX, event.clientY);
        if (node) {
          draggingRef.current = node.id;
          onSelect(node.id);
          event.currentTarget.setPointerCapture(event.pointerId);
        }
      }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        targetRotationRef.current = {
          x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
        };
        if (draggingRef.current && mode !== "catalog") moveSelected(draggingRef.current, event.clientX, event.clientY);
        const node = findNode(event.clientX, event.clientY);
        if (node?.id !== hoverRef.current) {
          hoverRef.current = node?.id ?? null;
          event.currentTarget.style.cursor = node ? (mode === "catalog" ? "pointer" : "grab") : "crosshair";
        }
      }}
      onPointerUp={(event) => {
        draggingRef.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onPointerLeave={() => {
        if (!draggingRef.current) targetRotationRef.current = { x: 0, y: 0 };
      }}
    />
  );
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("developmental");
  const [activeStage, setActiveStage] = useState(7);
  const [selectedId, setSelectedId] = useState("PTMF-013");
  const [facultyState, setFacultyState] = useState<Record<string, FacultyState>>(defaultFacultyState);
  const [search, setSearch] = useState("");
  const [block, setBlock] = useState<Block | "ALL">("ALL");
  const [panelOpen, setPanelOpen] = useState(false);
  const [hintVisible, setHintVisible] = useState(true);
  const [mood, setMood] = useState<Mood>(DEFAULT_MOOD);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [toast, setToast] = useState("");
  const hydrated = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved?.facultyState) setFacultyState(saved.facultyState);
      if (saved?.mood) setMood({ ...DEFAULT_MOOD, ...saved.mood });
      if (saved?.notes) setNotes(saved.notes);
      if (Array.isArray(saved?.snapshots)) setSnapshots(saved.snapshots.slice(0, 12));
      if (saved?.mode && Object.prototype.hasOwnProperty.call(MODE_COPY, saved.mode)) setMode(saved.mode);
      if (Number.isInteger(saved?.activeStage)) setActiveStage(clamp(saved.activeStage, 0, 11));
      if (FACULTIES.some((faculty) => faculty.id === saved?.selectedId)) setSelectedId(saved.selectedId);
    } catch {
      // A malformed local state simply falls back to the working baseline.
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode, activeStage, selectedId, facultyState, mood, notes, snapshots }));
  }, [activeStage, facultyState, mode, mood, notes, selectedId, snapshots]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selected = FACULTIES.find((faculty) => faculty.id === selectedId) ?? FACULTIES[12];
  const current = facultyState[selected.id];
  const filtered = useMemo(() => FACULTIES.filter((faculty) => {
    const matchesBlock = block === "ALL" || faculty.block === block;
    const query = search.trim().toLowerCase();
    return matchesBlock && (!query || `${faculty.name} ${faculty.symbol} ${faculty.id}`.toLowerCase().includes(query));
  }), [block, search]);

  const moveFaculty = useCallback((id: string, stage: number, accessibility: number) => {
    setFacultyState((previous) => ({ ...previous, [id]: { stage, accessibility } }));
    setActiveStage(stage);
    setHintVisible(false);
  }, []);

  const saveSnapshot = () => {
    const now = new Date();
    const snapshot: Snapshot = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
      createdAt: now.toISOString(),
      name: `${STAGES[activeStage].name} · ${selected.symbol}`,
      mode,
      activeStage,
      selectedId,
      facultyState: JSON.parse(JSON.stringify(facultyState)),
      mood: { ...mood },
    };
    setSnapshots((previous) => [snapshot, ...previous].slice(0, 12));
    setToast("Constellation saved locally");
  };

  const restoreSnapshot = (snapshot: Snapshot) => {
    setMode(snapshot.mode);
    setActiveStage(snapshot.activeStage);
    setSelectedId(snapshot.selectedId);
    setFacultyState(snapshot.facultyState);
    setMood(snapshot.mood);
    setToast("Constellation restored");
  };

  const exportState = () => {
    const payload = {
      schemaVersion: "0.3.0",
      project: "PROJECT.SELF_CLOCK.001",
      taxonomy: "PTMF-24 working branch",
      exportedAt: new Date().toISOString(),
      mode,
      activeStage,
      selectedId,
      facultyState,
      mood,
      notes,
      snapshots,
      authority: "USER_AUTHORED_PROVISIONAL",
      interpretationBoundary: "Reflective and pedagogic; not diagnostic, clinical, or predictive.",
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `self-clock-constellation-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setToast("State exported as JSON");
  };

  const resetState = () => {
    setMode("developmental");
    setActiveStage(7);
    setSelectedId("PTMF-013");
    setFacultyState(defaultFacultyState());
    setMood(DEFAULT_MOOD);
    setNotes({});
    setHintVisible(true);
    setToast("Working field reset");
  };

  return (
    <main className="lab-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><span /><span /><span /></div>
          <div>
            <p className="brand-kicker">ONLY WHEN PROMPTED · PROJECT.SELF_CLOCK.001</p>
            <h1>Self Clock <em>3D Faculty Lab</em></h1>
          </div>
        </div>
        <div className="topbar-meta">
          <button className="header-action" onClick={saveSnapshot}>Save constellation</button>
          <button className="header-action" onClick={() => setLedgerOpen((value) => !value)}>{ledgerOpen ? "Close ledger" : "Open ledger"}</button>
          <span className="status-pill"><i /> Working model</span>
          <span className="version-pill">PTMF-24 · v0.3</span>
          <button className="mobile-panel-button" onClick={() => setPanelOpen((value) => !value)} aria-label="Toggle faculty panel">{panelOpen ? "Close" : "Explore"}</button>
        </div>
      </header>

      <section className="workspace">
        <aside className={`left-panel ${panelOpen ? "panel-open" : ""}`}>
          <div className="panel-heading">
            <div><p className="micro-label">FACULTY INDEX</p><h2>Twenty-four capacities</h2></div>
            <span className="count-chip">{filtered.length}</span>
          </div>
          <p className="panel-intro">Select a faculty to inspect it. In developmental and relational modes, drag its orb around the field.</p>
          <label className="search-box">
            <span>⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search faculties" aria-label="Search faculties" />
          </label>
          <div className="block-filter" aria-label="Filter faculties by block">
            {(["ALL", "S", "P", "D", "F"] as const).map((value) => (
              <button key={value} className={block === value ? "active" : ""} onClick={() => setBlock(value)}>{value === "ALL" ? "All" : value}</button>
            ))}
          </div>
          <div className="faculty-list">
            {filtered.map((faculty) => (
              <button key={faculty.id} className={`faculty-row ${selected.id === faculty.id ? "selected" : ""}`} onClick={() => { setSelectedId(faculty.id); setActiveStage(facultyState[faculty.id].stage); setPanelOpen(false); }}>
                <span className="faculty-symbol" style={{ "--faculty-color": BLOCKS[faculty.block].color } as React.CSSProperties}>{faculty.symbol}</span>
                <span className="faculty-row-copy"><strong>{faculty.name}</strong><small>{faculty.id} · {faculty.block}-Block</small></span>
                <span className="row-stage">{String(facultyState[faculty.id].stage + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
          <div className="block-key">
            {(Object.entries(BLOCKS) as [Block, (typeof BLOCKS)[Block]][]).map(([key, value]) => <span key={key}><i style={{ background: value.color }} />{key} · {value.name}</span>)}
          </div>
        </aside>

        <section className="scene-panel">
          <div className="mode-switch" role="group" aria-label="Interpretation mode">
            {(Object.keys(MODE_COPY) as Mode[]).map((value) => (
              <button key={value} className={mode === value ? "active" : ""} onClick={() => { setMode(value); setHintVisible(value !== "catalog"); }}>
                <span>{MODE_COPY[value].label}</span>
                <small>{value === "catalog" ? "Block" : value === "developmental" ? "Stage" : "Access"}</small>
              </button>
            ))}
          </div>
          <div className="scene-meta scene-meta-left">
            <p>INTERPRETATION MODE</p>
            <strong>{MODE_COPY[mode].label}</strong>
            <span>{MODE_COPY[mode].rule}</span>
          </div>
          <div className="scene-meta scene-meta-right">
            <p>ACTIVE FIELD</p>
            <strong>{String(activeStage + 1).padStart(2, "0")} · {STAGES[activeStage].name}</strong>
            <span>{STAGES[activeStage].ages} years · {STAGES[activeStage].feel}</span>
          </div>
          <ClockField mode={mode} activeStage={activeStage} selectedId={selectedId} facultyState={facultyState} mood={mood} onSelect={(id) => { setSelectedId(id); setActiveStage(facultyState[id].stage); }} onMove={moveFaculty} />
          {hintVisible && mode !== "catalog" && <div className="interaction-hint"><span>↻</span> Drag a faculty orb around its ring to change developmental context.</div>}
          <div className="scene-footer">
            <span><i className="live-dot" /> Local constellation · unsaved</span>
            <span>Center = fixed Self reference</span>
          </div>
          <div className={`ledger-drawer ${ledgerOpen ? "open" : ""}`}>
            <div className="ledger-heading">
              <div><p className="micro-label">REVERSIBLE STATE</p><h3>Constellation ledger</h3></div>
              <button onClick={() => setLedgerOpen(false)} aria-label="Close ledger">×</button>
            </div>
            <div className="ledger-grid">
              <section>
                <h4>Field character</h4>
                <div className="mood-grid">
                  {MOOD_DIMENSIONS.map((dimension) => (
                    <label key={dimension.key}>
                      <span>{dimension.label}<b>{Math.round(mood[dimension.key] * 100)}</b></span>
                      <input type="range" min="0" max="100" value={Math.round(mood[dimension.key] * 100)} onChange={(event) => setMood((previous) => ({ ...previous, [dimension.key]: Number(event.target.value) / 100 }))} />
                    </label>
                  ))}
                </div>
              </section>
              <section>
                <h4>Memory provenance</h4>
                <label className="note-field">
                  <span>Reflection attached to {selected.symbol}</span>
                  <textarea value={notes[selected.id] ?? ""} onChange={(event) => setNotes((previous) => ({ ...previous, [selected.id]: event.target.value }))} placeholder="What does this placement mean to you?" rows={4} />
                </label>
                <p className="local-note">Stored only in this browser unless you export the state.</p>
              </section>
            </div>
            <div className="ledger-actions">
              <button className="primary-action" onClick={saveSnapshot}>Save snapshot</button>
              <button onClick={exportState}>Export JSON</button>
              <button onClick={resetState}>Reset field</button>
            </div>
            <div className="snapshot-strip">
              {snapshots.length === 0 ? <p>No saved constellations yet.</p> : snapshots.slice(0, 4).map((snapshot) => (
                <button key={snapshot.id} onClick={() => restoreSnapshot(snapshot)}><strong>{snapshot.name}</strong><span>{new Date(snapshot.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span></button>
              ))}
            </div>
          </div>
        </section>

        <aside className="right-panel">
          <section className="faculty-card">
            <div className="faculty-card-head">
              <div className="hero-symbol" style={{ "--faculty-color": BLOCKS[selected.block].color } as React.CSSProperties}>{selected.symbol}</div>
              <div><p>{selected.id} · {selected.block}-BLOCK</p><h2>{selected.name}</h2></div>
            </div>
            <p className="faculty-definition">{selected.definition}</p>
            <div className="faculty-facts">
              <div><span>Current stage</span><strong>{String(current.stage + 1).padStart(2, "0")} · {STAGES[current.stage].name}</strong></div>
              <div><span>Stage expression</span><strong>{STAGES[current.stage].feel}</strong></div>
              <div><span>Accessibility</span><strong>{Math.round(current.accessibility * 100)}% <i className="confidence-bar"><b style={{ width: `${Math.round(current.accessibility * 100)}%`, background: BLOCKS[selected.block].color }} /></i></strong></div>
            </div>
          </section>

          <section className="stage-card">
            <div className="stage-card-number">{String(activeStage + 1).padStart(2, "0")}</div>
            <p className="micro-label">DEVELOPMENTAL CONTEXT</p>
            <h3>{STAGES[activeStage].name}</h3>
            <p>{STAGES[activeStage].description}</p>
            <div className="stage-navigation">
              <button onClick={() => setActiveStage((value) => (value + 11) % 12)} aria-label="Previous stage">←</button>
              <div className="stage-dots">{STAGES.map((_, index) => <button key={index} aria-label={`Stage ${index + 1}`} className={activeStage === index ? "active" : ""} onClick={() => setActiveStage(index)} />)}</div>
              <button onClick={() => setActiveStage((value) => (value + 1) % 12)} aria-label="Next stage">→</button>
            </div>
          </section>

          <section className="boundary-card">
            <span>INTERPRETIVE BOUNDARY</span>
            <p>This model records a chosen representation at a moment in time. It is reflective and pedagogic—not diagnostic, clinical, or predictive.</p>
          </section>
          <section className="quick-actions">
            <button onClick={() => setLedgerOpen(true)}><span>◌</span><strong>Reflect</strong><small>Note + mood</small></button>
            <button onClick={saveSnapshot}><span>◇</span><strong>Record</strong><small>Save state</small></button>
            <button onClick={exportState}><span>↓</span><strong>Export</strong><small>JSON handoff</small></button>
          </section>
        </aside>
      </section>
      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}
