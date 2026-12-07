import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AP_DISTRICT_POINTS,
  AP_HUB_CONNECTIONS,
  AP_REGION_DIVIDERS,
  AP_STATE_PATH
} from '../data/apLocations';
import { CivicIssue, DistrictMapPoint, Language } from '../types/civic';

interface AndhraPradeshMapBackgroundProps {
  language: Language;
  issues: CivicIssue[];
  selectedDistrictId?: string | null;
  interactiveMode?: boolean;
  onSelectDistrict?: (districtId: string | null) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  hue: string;
}

export const AndhraPradeshMapBackground: React.FC<
  AndhraPradeshMapBackgroundProps
> = ({
  language,
  issues,
  selectedDistrictId,
  interactiveMode = false,
  onSelectDistrict
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredDistrict, setHoveredDistrict] =
    useState<DistrictMapPoint | null>(null);

  const issueCountsByDistrict = useMemo(() => {
    const counts: Record<string, { total: number; high: number }> = {};
    for (const issue of issues) {
      const id = issue.location.districtId;
      if (!counts[id]) counts[id] = { total: 0, high: 0 };
      counts[id].total += 1;
      if (issue.severity === 'high' && issue.status !== 'resolved') {
        counts[id].high += 1;
      }
    }
    return counts;
  }, [issues]);

  const districtById = useMemo(() => {
    const map: Record<string, DistrictMapPoint> = {};
    for (const d of AP_DISTRICT_POINTS) {
      map[d.id] = d;
    }
    return map;
  }, []);

  // Ambient floating particles + Bay of Bengal shimmer on HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const hues = ['#38bdf8', '#f472b6', '#a78bfa', '#34d399', '#fbbf24'];
    const particles: Particle[] = Array.from({ length: 42 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35 - 0.12,
      radius: 1.2 + Math.random() * 2.2,
      alpha: 0.25 + Math.random() * 0.45,
      hue: hues[idx % hues.length]
    }));

    let tick = 0;
    const render = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      // Subtle animated radar wave sweep across viewport
      const sweepX = ((Math.sin(tick * 0.45) + 1) * 0.5) * width;
      const sweepGrad = ctx.createRadialGradient(
        sweepX,
        height * 0.48,
        10,
        sweepX,
        height * 0.48,
        Math.max(width, height) * 0.48
      );
      sweepGrad.addColorStop(0, 'rgba(56, 189, 248, 0.09)');
      sweepGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.04)');
      sweepGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.hue;
        ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(tick * 2 + p.x));
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animationFrameId = window.requestAnimationFrame(render);
    };

    render();
    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const activePoint = hoveredDistrict
    ? hoveredDistrict
    : selectedDistrictId
      ? districtById[selectedDistrictId] ?? null
      : null;

  return (
    <div
      className={`ap-map-backdrop ${interactiveMode ? 'ap-map-interactive' : ''}`}
      aria-hidden={!interactiveMode}
    >
      {/* Ambient particle & wave canvas */}
      <canvas ref={canvasRef} className="ap-particle-canvas" />

      {/* Subtle architectural coordinate grid */}
      <div className="ap-grid-overlay" />

      {/* Animated Andhra Pradesh SVG Vector Map */}
      <div className="ap-svg-stage">
        <svg
          viewBox="0 0 1000 760"
          preserveAspectRatio="xMidYMid meet"
          className="ap-svg-map"
        >
          <defs>
            <linearGradient id="apBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.82" />
              <stop offset="48%" stopColor="#312e81" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.86" />
            </linearGradient>

            <linearGradient id="apBorderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="35%" stopColor="#c084fc" />
              <stop offset="70%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#2dd4bf" />
            </linearGradient>

            <linearGradient id="apArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#f472b6" stopOpacity="0.9" />
            </linearGradient>

            <filter id="apGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <radialGradient id="bayOfBengalGlow" cx="76%" cy="55%" r="48%">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Bay of Bengal coastal atmosphere */}
          <circle cx="780" cy="460" r="340" fill="url(#bayOfBengalGlow)" />

          {/* Outer aura shadow of Andhra Pradesh */}
          <path
            d={AP_STATE_PATH}
            fill="none"
            stroke="#38bdf8"
            strokeOpacity="0.22"
            strokeWidth="16"
            filter="url(#apGlow)"
          />

          {/* Main Andhra Pradesh landmass */}
          <path
            d={AP_STATE_PATH}
            fill="url(#apBodyGrad)"
            stroke="url(#apBorderGrad)"
            strokeWidth="3.2"
            strokeLinejoin="round"
            className="ap-state-silhouette"
          />

          {/* Animated traveling light pulse along the AP state perimeter */}
          <path
            d={AP_STATE_PATH}
            fill="none"
            stroke="#f8fafc"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="110 1850"
            className="ap-perimeter-runner"
            filter="url(#apGlow)"
          />

          {/* Internal region curves (Rayalaseema / Coastal / North Andhra) */}
          {AP_REGION_DIVIDERS.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="#94a3b8"
              strokeOpacity="0.24"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
          ))}

          {/* Regional watermarks */}
          <text x="260" y="530" className="ap-region-label">
            {language === 'te' ? 'రాయలసీమ' : 'RAYALASEEMA'}
          </text>
          <text x="585" y="425" className="ap-region-label">
            {language === 'te' ? 'కోస్తా ఆంధ్ర' : 'COASTAL ANDHRA'}
          </text>
          <text x="815" y="170" className="ap-region-label">
            {language === 'te' ? 'ఉత్తరాంధ్ర' : 'NORTH ANDHRA'}
          </text>

          {/* Animated civic network arcs linking AP district hubs */}
          {AP_HUB_CONNECTIONS.map(([fromId, toId], idx) => {
            const from = districtById[fromId];
            const to = districtById[toId];
            if (!from || !to) return null;
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2 - 26;
            const dPath = `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
            const isActiveLink =
              selectedDistrictId &&
              (fromId === selectedDistrictId || toId === selectedDistrictId);
            return (
              <g key={`${fromId}-${toId}`}>
                <path
                  d={dPath}
                  fill="none"
                  stroke={isActiveLink ? '#f472b6' : '#38bdf8'}
                  strokeOpacity={isActiveLink ? 0.55 : 0.16}
                  strokeWidth={isActiveLink ? 2 : 1.2}
                />
                <path
                  d={dPath}
                  fill="none"
                  stroke="url(#apArcGrad)"
                  strokeWidth={isActiveLink ? 2.8 : 1.8}
                  strokeDasharray="18 140"
                  strokeLinecap="round"
                  className="ap-network-stream"
                  style={{ animationDelay: `${idx * 0.35}s` }}
                />
              </g>
            );
          })}

          {/* All 26 Andhra Pradesh District Nodes */}
          {AP_DISTRICT_POINTS.map((dist, idx) => {
            const stats = issueCountsByDistrict[dist.id];
            const hasIssues = Boolean(stats && stats.total > 0);
            const isSelected = selectedDistrictId === dist.id;
            const isHovered = hoveredDistrict?.id === dist.id;
            const showLabel =
              interactiveMode || dist.hub || isSelected || isHovered || hasIssues;

            return (
              <g
                key={dist.id}
                transform={`translate(${dist.x}, ${dist.y})`}
                className={`ap-district-node ${interactiveMode ? 'is-clickable' : ''}`}
                onMouseEnter={() => setHoveredDistrict(dist)}
                onMouseLeave={() => setHoveredDistrict(null)}
                onClick={(e) => {
                  if (!interactiveMode || !onSelectDistrict) return;
                  e.stopPropagation();
                  onSelectDistrict(isSelected ? null : dist.id);
                }}
              >
                {/* Soft district territory aura */}
                <circle
                  r={isSelected ? dist.zoneRadius * 1.35 : dist.zoneRadius}
                  fill={dist.color}
                  fillOpacity={isSelected ? 0.24 : hasIssues ? 0.12 : 0.05}
                  stroke={dist.color}
                  strokeOpacity={isSelected ? 0.72 : 0.18}
                  strokeWidth={isSelected ? 1.8 : 0.8}
                />

                {/* Pulsing civic activity ring */}
                {(dist.hub || hasIssues || isSelected) && (
                  <circle
                    r={isSelected ? 22 : 15}
                    fill="none"
                    stroke={dist.color}
                    strokeWidth={isSelected ? 2.2 : 1.5}
                    className="ap-pulse-ring"
                    style={{ animationDelay: `${(idx % 7) * 0.4}s` }}
                  />
                )}

                {/* District center beacon */}
                <circle
                  r={isSelected ? 7.5 : dist.hub ? 5.2 : 3.6}
                  fill={isSelected ? '#ffffff' : dist.color}
                  stroke="#0f172a"
                  strokeWidth="1.5"
                  filter={isSelected || dist.hub ? 'url(#apGlow)' : undefined}
                />

                {/* Issue count badge on map */}
                {stats && stats.total > 0 && (
                  <g transform="translate(10, -12)">
                    <rect
                      x="-9"
                      y="-8"
                      width="18"
                      height="15"
                      rx="7.5"
                      fill={stats.high > 0 ? '#f43f5e' : '#0ea5e9'}
                      stroke="#0f172a"
                      strokeWidth="1.2"
                    />
                    <text
                      textAnchor="middle"
                      y="3"
                      fontSize="9"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {stats.total}
                    </text>
                  </g>
                )}

                {/* District name label */}
                {showLabel && (
                  <text
                    y={isSelected ? 22 : 16}
                    textAnchor="middle"
                    className={`ap-district-label ${isSelected ? 'is-selected' : ''}`}
                  >
                    {language === 'te' ? dist.nameTe : dist.name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Floating active district callout pill in interactive mode */}
      {activePoint && (
        <div className="ap-map-callout">
          <span
            className="ap-callout-dot"
            style={{ backgroundColor: activePoint.color }}
          />
          <div>
            <div className="ap-callout-title">
              {language === 'te' ? activePoint.nameTe : activePoint.name}
              <span className="ap-callout-sub">
                {' '}
                · {language === 'te' ? activePoint.name : activePoint.nameTe}
              </span>
            </div>
            <div className="ap-callout-meta">
              {activePoint.region} ·{' '}
              {issueCountsByDistrict[activePoint.id]?.total ?? 0}{' '}
              {language === 'te' ? 'ఫిర్యాదులు' : 'active reports'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
