import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronRight,
  Compass,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Sparkles,
  Target,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  buildCategoryOrbitPlanets,
  buildConstellationHubs,
  type CareerSpecialisationNode,
  type ConstellationHubNode,
  type ConstellationPlanetNode,
} from '../../domain/constellationEngine';
import type { BroadCareerCategoryId } from '../../types/domain';
import { ActionButton, Panel } from '../ui/Primitives';

interface CareerConstellationProps {
  selectedCategory: BroadCareerCategoryId | null;
  selectedPlanetId: string | null;
  primaryCareerId: string | null;
  savedCareerIds: string[];
  comparedCareerIds: string[];
  onSelectCategory: (categoryId: BroadCareerCategoryId | null) => void;
  onSelectPlanet: (careerId: string | null) => void;
  onOpenCareerDetail: (careerId: string) => void;
  onSelectPrimaryGoal: (careerId: string) => void;
  onToggleSaveCareer: (careerId: string) => void;
  onToggleCompareCareer: (careerId: string) => void;
}

const STARFIELD_POINTS = [
  { x: 64, y: 58, r: 1.4, o: 0.55 },
  { x: 142, y: 92, r: 1.1, o: 0.4 },
  { x: 288, y: 66, r: 1.6, o: 0.65 },
  { x: 374, y: 184, r: 1.1, o: 0.35 },
  { x: 562, y: 74, r: 1.5, o: 0.6 },
  { x: 652, y: 112, r: 1.0, o: 0.4 },
  { x: 856, y: 76, r: 1.6, o: 0.65 },
  { x: 928, y: 162, r: 1.2, o: 0.45 },
  { x: 96, y: 278, r: 1.3, o: 0.45 },
  { x: 184, y: 368, r: 1.0, o: 0.35 },
  { x: 432, y: 274, r: 1.4, o: 0.5 },
  { x: 586, y: 256, r: 1.1, o: 0.4 },
  { x: 892, y: 304, r: 1.5, o: 0.55 },
  { x: 944, y: 416, r: 1.2, o: 0.4 },
  { x: 82, y: 468, r: 1.5, o: 0.5 },
  { x: 294, y: 576, r: 1.3, o: 0.55 },
  { x: 422, y: 592, r: 1.1, o: 0.4 },
  { x: 632, y: 564, r: 1.5, o: 0.55 },
  { x: 762, y: 598, r: 1.2, o: 0.45 },
  { x: 912, y: 566, r: 1.4, o: 0.5 },
];

function shortenLabel(title: string, maxLen = 20): string {
  if (title.length <= maxLen) return title;
  return `${title.slice(0, maxLen - 1).trim()}…`;
}

export function CareerConstellation({
  selectedCategory,
  selectedPlanetId,
  primaryCareerId,
  savedCareerIds,
  comparedCareerIds,
  onSelectCategory,
  onSelectPlanet,
  onOpenCareerDetail,
  onSelectPrimaryGoal,
  onToggleSaveCareer,
  onToggleCompareCareer,
}: CareerConstellationProps) {
  const [zoom, setZoom] = useState(1);
  const [hoveredHubId, setHoveredHubId] = useState<BroadCareerCategoryId | null>(null);
  const [focusedHubId, setFocusedHubId] = useState<BroadCareerCategoryId | null>(null);
  const [hoveredPlanetId, setHoveredPlanetId] = useState<string | null>(null);
  const [focusedPlanetId, setFocusedPlanetId] = useState<string | null>(null);
  const [activeSpecialisation, setActiveSpecialisation] =
    useState<CareerSpecialisationNode | null>(null);

  useEffect(() => {
    setFocusedHubId(null);
    setFocusedPlanetId(null);
  }, [selectedCategory]);

  const hubs = useMemo(() => buildConstellationHubs(), []);
  const hubById = useMemo(() => {
    const map = new Map<BroadCareerCategoryId, ConstellationHubNode>();
    for (const h of hubs) map.set(h.id, h);
    return map;
  }, [hubs]);

  const activeHub = selectedCategory ? hubById.get(selectedCategory) ?? null : null;

  const orbitPlanets = useMemo<ConstellationPlanetNode[]>(() => {
    if (!selectedCategory) return [];
    return buildCategoryOrbitPlanets(selectedCategory, 500, 320);
  }, [selectedCategory]);

  const activePlanet = useMemo<ConstellationPlanetNode | null>(() => {
    if (!selectedCategory || orbitPlanets.length === 0) return null;
    if (selectedPlanetId) {
      const exact = orbitPlanets.find((p) => p.career.id === selectedPlanetId);
      if (exact) return exact;
    }
    // Prefer primary career if in this category, otherwise first planet
    const primaryInRealm = primaryCareerId
      ? orbitPlanets.find((p) => p.career.id === primaryCareerId)
      : undefined;
    return primaryInRealm ?? orbitPlanets[0];
  }, [selectedCategory, orbitPlanets, selectedPlanetId, primaryCareerId]);

  // Unique constellation edges between hubs
  const hubEdges = useMemo(() => {
    const seen = new Set<string>();
    const edges: Array<{ from: ConstellationHubNode; to: ConstellationHubNode; key: string }> = [];
    for (const hub of hubs) {
      for (const targetId of hub.connectedHubIds) {
        const target = hubById.get(targetId);
        if (!target) continue;
        const key = [hub.id, target.id].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({ from: hub, to: target, key });
      }
    }
    return edges;
  }, [hubs, hubById]);

  const handleEnterHub = (categoryId: BroadCareerCategoryId) => {
    setZoom(1);
    setFocusedHubId(null);
    setFocusedPlanetId(null);
    setActiveSpecialisation(null);
    onSelectCategory(categoryId);
    const planets = buildCategoryOrbitPlanets(categoryId, 500, 320);
    if (planets.length > 0) {
      const preferred =
        planets.find((p) => p.career.id === primaryCareerId) ?? planets[0];
      onSelectPlanet(preferred.career.id);
    } else {
      onSelectPlanet(null);
    }
  };

  const handleBackToGalaxy = () => {
    setZoom(1);
    setFocusedHubId(null);
    setFocusedPlanetId(null);
    setActiveSpecialisation(null);
    onSelectCategory(null);
    onSelectPlanet(null);
  };

  const handlePickPlanet = (careerId: string) => {
    setActiveSpecialisation(null);
    onSelectPlanet(careerId);
  };

  const zoomIn = () => setZoom((z) => Math.min(1.35, Number((z + 0.15).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
  const resetView = () => setZoom(1);

  const isSaved = activePlanet ? savedCareerIds.includes(activePlanet.career.id) : false;
  const isPrimary = activePlanet ? primaryCareerId === activePlanet.career.id : false;
  const isCompared = activePlanet
    ? comparedCareerIds.includes(activePlanet.career.id)
    : false;

  const relatedPlanets = useMemo(() => {
    if (!activePlanet) return [];
    return orbitPlanets
      .filter((p) => p.career.id !== activePlanet.career.id)
      .slice(0, 4);
  }, [activePlanet, orbitPlanets]);

  return (
    <div className="space-y-5">
      {/* MOBILE DEDICATED TOUCH VIEW (< md) */}
      <div className="md:hidden space-y-4">
        {!activeHub ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                8 Career Realms · Tap to explore orbits
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {hubs.map((hub) => (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => handleEnterHub(hub.id)}
                  className="w-full min-h-[72px] text-left rounded-2xl p-4 bg-white/95 dark:bg-[#0D132B]/90 border border-indigo-200/70 dark:border-indigo-500/25 shadow-sm flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center text-white font-display font-bold text-sm shadow-md"
                      style={{
                        background: `radial-gradient(circle at 30% 30%, ${hub.colorHex}, #0B1026)`,
                        boxShadow: `0 0 18px ${hub.glowHex}`,
                      }}
                    >
                      {hub.careerCount}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#0D1229] dark:text-[#F4F7FF] font-display truncate">
                        {hub.label}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-[#A5B1D4] line-clamp-1 mt-0.5">
                        {hub.tagline}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-indigo-500 dark:text-indigo-300 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleBackToGalaxy}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-sm font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-500/25 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>All Realms</span>
              </button>
              <span className="text-xs font-mono text-slate-500 dark:text-[#A5B1D4]">
                {orbitPlanets.length} paths
              </span>
            </div>

            <div className="rounded-2xl p-4 bg-gradient-to-br from-[#0B1026] via-[#131C3F] to-[#1E1B4B] text-white border border-indigo-400/30">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: activeHub.colorHex, boxShadow: `0 0 10px ${activeHub.colorHex}` }}
                />
                <h2 className="text-base font-bold font-display">{activeHub.label}</h2>
              </div>
              <p className="mt-1 text-xs text-indigo-100/80">{activeHub.tagline}</p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {orbitPlanets.map((planet) => {
                  const selected = activePlanet?.career.id === planet.career.id;
                  const planetPrimary = primaryCareerId === planet.career.id;
                  return (
                    <button
                      key={planet.career.id}
                      type="button"
                      onClick={() => handlePickPlanet(planet.career.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer border ${
                        selected
                          ? 'bg-indigo-500 text-white border-indigo-300 shadow-[0_0_16px_rgba(99,102,241,0.5)]'
                          : 'bg-white/10 text-indigo-100 border-white/15 hover:bg-white/15'
                      }`}
                    >
                      {planet.career.title}
                      {planetPrimary ? ' ★' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DESKTOP & TABLET INTERACTIVE CONSTELLATION CANVAS (>= md) */}
      <div className="hidden md:block">
        <div
          className="relative rounded-2xl overflow-hidden border border-indigo-200/80 dark:border-indigo-500/25 shadow-[0_12px_40px_rgba(15,23,60,0.14)] dark:shadow-[0_16px_50px_rgba(2,4,15,0.65)]"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 25% 20%, rgba(99, 102, 241, 0.24), transparent 55%), radial-gradient(ellipse 65% 65% at 80% 80%, rgba(14, 165, 233, 0.18), transparent 55%), linear-gradient(160deg, #070A18 0%, #0D1430 52%, #131233 100%)',
          }}
        >
          {/* Top Constellation Toolbar */}
          <div className="relative z-10 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10 bg-[#070A18]/55 backdrop-blur-md">
            <div className="flex items-center gap-2.5 min-w-0">
              {activeHub ? (
                <button
                  type="button"
                  onClick={handleBackToGalaxy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-100 bg-white/10 hover:bg-white/15 border border-white/15 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Galaxy Overview</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-200">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Career Constellation</span>
                </span>
              )}
              {activeHub ? (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-indigo-300/60 shrink-0" />
                  <span className="text-xs font-semibold text-white truncate">
                    {activeHub.label}
                  </span>
                  <span className="text-[11px] font-mono text-indigo-300/80">
                    ({orbitPlanets.length} planets)
                  </span>
                </>
              ) : (
                <span className="text-xs text-indigo-200/75 hidden lg:inline">
                  · Click any celestial hub to explore its orbiting careers & specialisations
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={zoomOut}
                aria-label="Zoom out constellation"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-indigo-100 bg-white/10 hover:bg-white/15 border border-white/10 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono tabular-nums text-indigo-200 w-10 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={zoomIn}
                aria-label="Zoom in constellation"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-indigo-100 bg-white/10 hover:bg-white/15 border border-white/10 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={resetView}
                aria-label="Reset constellation zoom"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-indigo-100 bg-white/10 hover:bg-white/15 border border-white/10 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive SVG Space */}
          <div className="relative w-full h-[400px] lg:h-[430px] overflow-hidden select-none">
            <svg
              viewBox="0 0 1000 640"
              role="img"
              aria-label={
                activeHub
                  ? `${activeHub.label} career constellation map`
                  : 'Interactive Career Constellation universe with 8 career realms'
              }
              className="w-full h-full transition-transform duration-300 ease-out"
              style={{ transform: `scale(${zoom})`, transformOrigin: '50% 50%' }}
            >
              <defs>
                <radialGradient id="constellationCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#818CF8" stopOpacity="0.32" />
                  <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#070A18" stopOpacity="0" />
                </radialGradient>
                <filter id="starGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft center nebula */}
              <circle cx="500" cy="320" r="290" fill="url(#constellationCoreGlow)" />

              {/* Decorative Starfield */}
              {STARFIELD_POINTS.map((star, idx) => (
                <circle
                  key={idx}
                  cx={star.x}
                  cy={star.y}
                  r={star.r}
                  fill="#E0E7FF"
                  opacity={star.o}
                />
              ))}

              {/* VIEW A: 8 CELESTIAL HUBS GALAXY OVERVIEW */}
              {!activeHub ? (
                <g>
                  {/* Glowing constellation pathways */}
                  {hubEdges.map(({ from, to, key }) => {
                    const highlighted =
                      hoveredHubId === from.id || hoveredHubId === to.id;
                    return (
                      <line
                        key={key}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke={highlighted ? '#93C5FD' : '#6366F1'}
                        strokeOpacity={highlighted ? 0.65 : 0.24}
                        strokeWidth={highlighted ? 2 : 1.2}
                        strokeDasharray={highlighted ? undefined : '4 5'}
                      />
                    );
                  })}

                  {/* 8 Celestial Category Hubs */}
                  {hubs.map((hub) => {
                    const isHovered = hoveredHubId === hub.id;
                    const isFocused = focusedHubId === hub.id;
                    const isHighlighted = isHovered || isFocused;
                    return (
                      <g
                        key={hub.id}
                        transform={`translate(${hub.x}, ${hub.y})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`Explore ${hub.label} (${hub.careerCount} careers)`}
                        onClick={() => handleEnterHub(hub.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleEnterHub(hub.id);
                          }
                        }}
                        onMouseEnter={() => setHoveredHubId(hub.id)}
                        onMouseLeave={() => setHoveredHubId(null)}
                        onFocus={() => setFocusedHubId(hub.id)}
                        onBlur={() =>
                          setFocusedHubId((prev) => (prev === hub.id ? null : prev))
                        }
                        className="cursor-pointer focus:outline-none"
                      >
                        {/* High-contrast keyboard focus ring */}
                        {isFocused ? (
                          <circle
                            r={hub.radius + 21}
                            fill="none"
                            stroke="#38BDF8"
                            strokeWidth="2.5"
                            strokeDasharray="5 4"
                            data-focus-ring="hub"
                          />
                        ) : null}
                        {/* Outer aura ring */}
                        <circle
                          r={isHighlighted ? hub.radius + 16 : hub.radius + 9}
                          fill={hub.colorHex}
                          fillOpacity={isHighlighted ? 0.22 : 0.1}
                          stroke={hub.colorHex}
                          strokeOpacity={isHighlighted ? 0.7 : 0.35}
                          strokeWidth="1.2"
                        />
                        {/* Orbital ring */}
                        <ellipse
                          rx={hub.radius + 18}
                          ry={Math.round((hub.radius + 18) * 0.42)}
                          fill="none"
                          stroke="#C7D2FE"
                          strokeOpacity={isHighlighted ? 0.45 : 0.18}
                          strokeWidth="1"
                          transform="rotate(-14)"
                        />
                        {/* Core planet */}
                        <circle
                          r={hub.radius}
                          fill="#0D1430"
                          stroke={isFocused ? '#FFFFFF' : hub.colorHex}
                          strokeWidth={isHighlighted ? 3 : 2.2}
                          filter="url(#starGlow)"
                        />
                        <circle
                          r={hub.radius - 4}
                          fill={hub.colorHex}
                          fillOpacity={isHighlighted ? 0.32 : 0.2}
                        />
                        {/* Hub label */}
                        <text
                          y="-4"
                          textAnchor="middle"
                          fill="#F8FAFC"
                          fontSize="13.5"
                          fontWeight="700"
                          style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}
                        >
                          {hub.shortLabel}
                        </text>
                        <text
                          y="15"
                          textAnchor="middle"
                          fill="#CBD5E1"
                          fontSize="11"
                          style={{ fontFamily: 'JetBrains Mono, monospace' }}
                        >
                          {hub.careerCount} paths
                        </text>
                      </g>
                    );
                  })}
                </g>
              ) : (
                /* VIEW B: ORBITING CAREER PLANETS AROUND ACTIVE HUB */
                <g>
                  {/* Orbital guide rings */}
                  <ellipse
                    cx="500"
                    cy="320"
                    rx="210"
                    ry="148"
                    fill="none"
                    stroke={activeHub.colorHex}
                    strokeOpacity="0.3"
                    strokeWidth="1.25"
                    strokeDasharray="5 6"
                  />
                  {orbitPlanets.some((p) => p.orbitRing === 2) ? (
                    <ellipse
                      cx="500"
                      cy="320"
                      rx="365"
                      ry="238"
                      fill="none"
                      stroke="#818CF8"
                      strokeOpacity="0.22"
                      strokeWidth="1.2"
                      strokeDasharray="4 7"
                    />
                  ) : null}

                  {/* Pathways from center hub to each career planet */}
                  {orbitPlanets.map((planet) => {
                    const selected = activePlanet?.career.id === planet.career.id;
                    const hovered = hoveredPlanetId === planet.career.id;
                    const focused = focusedPlanetId === planet.career.id;
                    return (
                      <line
                        key={`edge-${planet.career.id}`}
                        x1="500"
                        y1="320"
                        x2={planet.x}
                        y2={planet.y}
                        stroke={selected || hovered || focused ? activeHub.colorHex : '#818CF8'}
                        strokeOpacity={selected ? 0.85 : hovered || focused ? 0.6 : 0.22}
                        strokeWidth={selected ? 2.2 : 1.1}
                      />
                    );
                  })}

                  {/* Central Realm Sun/Hub */}
                  <g transform="translate(500, 320)">
                    <circle
                      r="66"
                      fill={activeHub.colorHex}
                      fillOpacity="0.16"
                      stroke={activeHub.colorHex}
                      strokeOpacity="0.55"
                      strokeWidth="1.5"
                    />
                    <circle
                      r="52"
                      fill="#0B112B"
                      stroke={activeHub.colorHex}
                      strokeWidth="2.5"
                      filter="url(#starGlow)"
                    />
                    <circle r="47" fill={activeHub.colorHex} fillOpacity="0.24" />
                    <text
                      y="-3"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="14"
                      fontWeight="700"
                      style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}
                    >
                      {activeHub.shortLabel}
                    </text>
                    <text
                      y="15"
                      textAnchor="middle"
                      fill="#CBD5E1"
                      fontSize="10.5"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    >
                      {orbitPlanets.length} careers
                    </text>
                  </g>

                  {/* Orbiting Career Planets */}
                  {orbitPlanets.map((planet) => {
                    const selected = activePlanet?.career.id === planet.career.id;
                    const hovered = hoveredPlanetId === planet.career.id;
                    const focused = focusedPlanetId === planet.career.id;
                    const planetPrimary = primaryCareerId === planet.career.id;
                    const planetSaved = savedCareerIds.includes(planet.career.id);
                    const r = selected ? 21 : hovered || focused ? 18 : 15;
                    const labelAbove = planet.y < 145;
                    const labelY = labelAbove ? -r - 10 : r + 18;

                    return (
                      <g
                        key={planet.career.id}
                        transform={`translate(${planet.x}, ${planet.y})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`Select ${planet.career.title}`}
                        onClick={() => handlePickPlanet(planet.career.id)}
                        onDoubleClick={() => onOpenCareerDetail(planet.career.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handlePickPlanet(planet.career.id);
                          }
                        }}
                        onMouseEnter={() => setHoveredPlanetId(planet.career.id)}
                        onMouseLeave={() => setHoveredPlanetId(null)}
                        onFocus={() => setFocusedPlanetId(planet.career.id)}
                        onBlur={() =>
                          setFocusedPlanetId((prev) =>
                            prev === planet.career.id ? null : prev
                          )
                        }
                        className="cursor-pointer focus:outline-none"
                      >
                        {focused ? (
                          <circle
                            r={r + 12}
                            fill="none"
                            stroke="#38BDF8"
                            strokeWidth="2.5"
                            strokeDasharray="4 3"
                            data-focus-ring="planet"
                          />
                        ) : null}

                        {selected || planetPrimary ? (
                          <circle
                            r={r + 8}
                            fill="none"
                            stroke={planetPrimary ? '#34D399' : activeHub.colorHex}
                            strokeOpacity="0.7"
                            strokeWidth="1.6"
                            strokeDasharray={planetPrimary ? undefined : '3 3'}
                          />
                        ) : null}

                        <circle
                          r={r}
                          fill={selected ? activeHub.colorHex : '#111A3B'}
                          stroke={
                            planetPrimary
                              ? '#34D399'
                              : selected || hovered || focused
                              ? '#FFFFFF'
                              : activeHub.colorHex
                          }
                          strokeWidth={selected || focused ? 2.5 : 1.8}
                          filter={selected ? 'url(#starGlow)' : undefined}
                        />

                        {/* Inner star dot */}
                        <circle
                          r={selected ? 4.5 : 3.2}
                          fill="#FFFFFF"
                          fillOpacity={selected ? 0.95 : 0.75}
                        />

                        {/* Saved indicator dot */}
                        {planetSaved ? (
                          <circle
                            cx={r - 2}
                            cy={-r + 2}
                            r="4"
                            fill="#FBBF24"
                            stroke="#070A18"
                            strokeWidth="1.2"
                          />
                        ) : null}

                        {/* Planet Label pill */}
                        <g transform={`translate(0, ${labelY})`}>
                          <rect
                            x="-76"
                            y="-11"
                            width="152"
                            height="20"
                            rx="10"
                            fill={selected ? '#1E293B' : '#090F24'}
                            fillOpacity={selected ? 0.95 : 0.86}
                            stroke={selected ? activeHub.colorHex : '#334155'}
                            strokeOpacity={selected ? 0.85 : 0.65}
                            strokeWidth="1"
                          />
                          <text
                            y="2.5"
                            textAnchor="middle"
                            fill={selected ? '#FFFFFF' : '#E2E8F0'}
                            fontSize="11"
                            fontWeight={selected ? '700' : '500'}
                            style={{ fontFamily: 'Inter, sans-serif' }}
                          >
                            {shortenLabel(planet.career.title, 21)}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              )}
            </svg>

            {/* Legend Pill Bottom-Left */}
            <div className="pointer-events-none absolute bottom-3 left-4 flex items-center gap-3 px-3 py-1.5 rounded-full bg-[#070A18]/75 border border-white/10 text-[11px] text-indigo-200/85 backdrop-blur-sm">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                My Goal
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Saved
              </span>
              <span className="hidden lg:inline text-indigo-300/70">
                · Click a planet to inspect specialisations
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CELESTIAL INSPECTOR PANEL (Shows active planet + specialisations + quick actions) */}
      {activeHub && activePlanet ? (
        <motion.div
          key={activePlanet.career.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Panel className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border"
                    style={{
                      color: activeHub.colorHex,
                      borderColor: `${activeHub.colorHex}55`,
                      backgroundColor: `${activeHub.colorHex}14`,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: activeHub.colorHex }}
                    />
                    {activeHub.label}
                  </span>
                  {isPrimary ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70">
                      <Check className="w-3 h-3" />
                      My Career Goal
                    </span>
                  ) : null}
                </div>

                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0D1229] dark:text-white font-display">
                  {activePlanet.career.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-[#A5B1D4] leading-relaxed">
                  {activePlanet.career.shortDescription}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <ActionButton
                  variant="primary"
                  size="sm"
                  onClick={() => onOpenCareerDetail(activePlanet.career.id)}
                >
                  <span>Full Career Guide</span>
                  <ArrowUpRight className="w-4 h-4" />
                </ActionButton>

                <ActionButton
                  variant={isPrimary ? 'secondary' : 'secondary'}
                  size="sm"
                  onClick={() => onSelectPrimaryGoal(activePlanet.career.id)}
                >
                  <Target className="w-4 h-4" />
                  <span>{isPrimary ? 'Active Goal' : 'Choose as Goal'}</span>
                </ActionButton>

                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() => onToggleSaveCareer(activePlanet.career.id)}
                >
                  <Bookmark
                    className={`w-4 h-4 ${isSaved ? 'fill-amber-400 text-amber-500' : ''}`}
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </ActionButton>

                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() => onToggleCompareCareer(activePlanet.career.id)}
                >
                  <Scale className="w-4 h-4" />
                  <span>{isCompared ? 'In Compare' : 'Compare'}</span>
                </ActionButton>
              </div>
            </div>

            {/* Connected Specialisations */}
            <div className="pt-4 border-t border-indigo-100/80 dark:border-indigo-500/20 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Specialisations orbiting {activePlanet.career.title}
                </h3>
                <span className="text-xs text-slate-500 dark:text-[#A5B1D4]">
                  {activePlanet.specialisations.length} branches
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {activePlanet.specialisations.map((spec) => {
                  const isSelectedSpec = activeSpecialisation?.id === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() =>
                        setActiveSpecialisation(isSelectedSpec ? null : spec)
                      }
                      className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                        isSelectedSpec
                          ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/60 dark:border-indigo-400'
                          : 'border-slate-200/80 bg-slate-50/70 hover:border-indigo-300 dark:border-indigo-500/20 dark:bg-[#111936]/75 dark:hover:border-indigo-400/50'
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#0D1229] dark:text-white font-display">
                        {spec.label}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-[#A5B1D4] leading-relaxed">
                        {spec.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Related Careers in the same Realm */}
            {relatedPlanets.length > 0 ? (
              <div className="pt-3 border-t border-indigo-100/80 dark:border-indigo-500/20 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-[#A5B1D4] mr-1">
                  Nearby in {activeHub.shortLabel}:
                </span>
                {relatedPlanets.map((rel) => (
                  <button
                    key={rel.career.id}
                    type="button"
                    onClick={() => handlePickPlanet(rel.career.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-50/70 hover:bg-indigo-100/80 text-indigo-800 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 dark:text-indigo-200 border border-indigo-200/60 dark:border-indigo-500/25 transition cursor-pointer"
                  >
                    {rel.career.title}
                  </button>
                ))}
              </div>
            ) : null}
          </Panel>
        </motion.div>
      ) : (
        /* Galaxy Overview Quick Guide Strip */
        <Panel className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0D1229] dark:text-white font-display">
                Navigate the Career Universe
              </p>
              <p className="text-xs text-slate-600 dark:text-[#A5B1D4] mt-0.5">
                Click any of the 8 celestial realms above — like Medicine, Technology, Science, or Arts — to reveal orbiting career planets and specialisations.
              </p>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}
