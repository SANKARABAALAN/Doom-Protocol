"use client";

import React from "react";

interface EnergyBranchProps {
  /** 0..1 progress of branch energy extension from central core to the 3 panels */
  progress: number;
  activeIndex: number;
}

/**
 * Organic animated energy conduits branching from the central 3D reactor
 * to each of the three round chambers. Draws progressively with travelling
 * emerald energy packets.
 */
export function EnergyBranch({ progress, activeIndex }: EnergyBranchProps) {
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const leftP = clamp(progress * 1.15);
  const centerP = clamp((progress - 0.08) * 1.18);
  const rightP = clamp((progress - 0.16) * 1.22);

  const branches = [
    {
      id: "branch-left",
      d: "M 600 0 C 600 72, 220 34, 185 168",
      prog: leftP,
      active: activeIndex >= 0,
      delay: "0s",
    },
    {
      id: "branch-center",
      d: "M 600 0 C 598 56, 602 112, 600 168",
      prog: centerP,
      active: activeIndex >= 1,
      delay: "0.45s",
    },
    {
      id: "branch-right",
      d: "M 600 0 C 600 72, 980 34, 1015 168",
      prog: rightP,
      active: activeIndex >= 2,
      delay: "0.9s",
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto hidden h-[170px] w-full max-w-[1280px] lg:block"
    >
      <svg
        viewBox="0 0 1200 170"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <filter id="energyBranchGlow" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient
            id="branchStrokeGrad"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="0"
            y2="170"
          >
            <stop offset="0%" stopColor="#d7ffec" />
            <stop offset="35%" stopColor="#00D878" />
            <stop offset="100%" stopColor="#008a4d" />
          </linearGradient>
        </defs>

        {branches.map((b) => (
          <g key={b.id}>
            {/* Dim structural metal conduit path */}
            <path
              d={b.d}
              fill="none"
              stroke="rgba(48,57,56,0.55)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Energized glowing emerald stream */}
            <path
              id={b.id}
              d={b.d}
              fill="none"
              stroke="url(#branchStrokeGrad)"
              strokeWidth="2.8"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - b.prog}
              filter="url(#energyBranchGlow)"
              style={{
                transition: "stroke-dashoffset 0.18s linear",
              }}
            />
            {/* Secondary plasma shimmer trace */}
            {b.prog > 0.2 && (
              <path
                d={b.d}
                fill="none"
                stroke="#e0fff0"
                strokeWidth="1.2"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="0.08 0.92"
                opacity={b.active ? 0.95 : 0.45}
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="1"
                  to="0"
                  dur="2.4s"
                  begin={b.delay}
                  repeatCount="indefinite"
                />
              </path>
            )}
          </g>
        ))}

        {/* Terminal junction nodes right above each round panel */}
        {[
          { x: 185, y: 168, lit: leftP > 0.9 },
          { x: 600, y: 168, lit: centerP > 0.9 },
          { x: 1015, y: 168, lit: rightP > 0.9 },
        ].map((node, i) => (
          <g key={i}>
            <circle
              cx={node.x}
              cy={node.y}
              r={node.lit ? 7 : 4}
              fill={node.lit ? "#00D878" : "#303938"}
              filter={node.lit ? "url(#energyBranchGlow)" : undefined}
              className="transition-all duration-500"
            />
            {node.lit && (
              <circle
                cx={node.x}
                cy={node.y}
                r="12"
                fill="none"
                stroke="#00D878"
                strokeWidth="1"
                opacity="0.6"
              >
                <animate attributeName="r" from="6" to="18" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.85" to="0" dur="1.8s" repeatCount="indefinite" />
              </circle>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
