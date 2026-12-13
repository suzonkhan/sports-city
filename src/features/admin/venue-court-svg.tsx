"use client";

import type { BookableSportId, Unit } from "@/data/units";

/**
 * Vector court & pitch markings for the 3D venue floor.
 * Uses currentColor so status colors stay token-driven from the parent tile.
 */
export function CourtSurfaceSvg({
  sport,
  area,
  active,
}: {
  sport: BookableSportId;
  area?: Unit["area"];
  active?: boolean;
}) {
  switch (sport) {
    case "padel":
      return (
        <svg
          viewBox="0 0 120 72"
          aria-hidden="true"
          className="h-full w-full text-stage-foreground/75"
        >
          {/* Outer glass cage boundary */}
          <rect
            x="4"
            y="4"
            width="112"
            height="64"
            rx="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          {/* Center net */}
          <line
            x1="60"
            y1="2"
            x2="60"
            y2="70"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
          {/* Service lines */}
          <line
            x1="24"
            y1="4"
            x2="24"
            y2="68"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.7"
          />
          <line
            x1="96"
            y1="4"
            x2="96"
            y2="68"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.7"
          />
          {/* Center service divider */}
          <line
            x1="24"
            y1="36"
            x2="96"
            y2="36"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.7"
          />
          {active && (
            <circle
              cx="44"
              cy="26"
              r="3"
              fill="currentColor"
              className="animate-bounce"
            />
          )}
        </svg>
      );

    case "futsal":
      return (
        <svg
          viewBox="0 0 140 84"
          aria-hidden="true"
          className="h-full w-full text-stage-foreground/80"
        >
          <rect
            x="5"
            y="5"
            width="130"
            height="74"
            rx="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <line
            x1="70"
            y1="5"
            x2="70"
            y2="79"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle
            cx="70"
            cy="42"
            r="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="70" cy="42" r="2" fill="currentColor" />
          {/* Left & right penalty arcs */}
          <path
            d="M 5 24 A 18 18 0 0 1 5 60"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M 135 24 A 18 18 0 0 0 135 60"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {/* Goals */}
          <rect
            x="1"
            y="34"
            width="4"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <rect
            x="135"
            y="34"
            width="4"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {active && (
            <circle
              cx="84"
              cy="42"
              r="3.2"
              fill="currentColor"
              className="animate-pulse"
            />
          )}
        </svg>
      );

    case "football":
      return (
        <svg
          viewBox="0 0 220 120"
          aria-hidden="true"
          className="h-full w-full text-stage-foreground/80"
        >
          {/* Pitch stripes */}
          <rect
            x="8"
            y="8"
            width="204"
            height="104"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <line
            x1="110"
            y1="8"
            x2="110"
            y2="112"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <circle
            cx="110"
            cy="60"
            r="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <circle cx="110" cy="60" r="2.5" fill="currentColor" />
          {/* Left penalty & 6-yard boxes */}
          <rect
            x="8"
            y="30"
            width="30"
            height="60"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <rect
            x="8"
            y="43"
            width="11"
            height="34"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M 38 45 A 16 16 0 0 1 38 75"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          {/* Right penalty & 6-yard boxes */}
          <rect
            x="182"
            y="30"
            width="30"
            height="60"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <rect
            x="201"
            y="43"
            width="11"
            height="34"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M 182 45 A 16 16 0 0 0 182 75"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          {/* Goals */}
          <rect
            x="2"
            y="49"
            width="6"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <rect
            x="212"
            y="49"
            width="6"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          {active && (
            <circle
              cx="126"
              cy="56"
              r="3.8"
              fill="currentColor"
              className="animate-pulse"
            />
          )}
        </svg>
      );

    case "badminton":
      return (
        <svg
          viewBox="0 0 74 116"
          aria-hidden="true"
          className="h-full w-full text-stage-foreground/80"
        >
          <rect
            x="6"
            y="5"
            width="62"
            height="106"
            rx="2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          {/* Singles sidelines */}
          <line
            x1="12"
            y1="5"
            x2="12"
            y2="111"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.7"
          />
          <line
            x1="62"
            y1="5"
            x2="62"
            y2="111"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.7"
          />
          {/* Doubles back service lines */}
          <line
            x1="6"
            y1="14"
            x2="68"
            y2="14"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.7"
          />
          <line
            x1="6"
            y1="102"
            x2="68"
            y2="102"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.7"
          />
          {/* Short service lines */}
          <line
            x1="6"
            y1="40"
            x2="68"
            y2="40"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.7"
          />
          <line
            x1="6"
            y1="76"
            x2="68"
            y2="76"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.7"
          />
          {/* Center service lines */}
          <line
            x1="37"
            y1="5"
            x2="37"
            y2="40"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.7"
          />
          <line
            x1="37"
            y1="76"
            x2="37"
            y2="111"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.7"
          />
          {/* Net */}
          <line
            x1="3"
            y1="58"
            x2="71"
            y2="58"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="2 2"
          />
          {active && (
            <circle
              cx="37"
              cy="48"
              r="2.8"
              fill="currentColor"
              className="animate-bounce"
            />
          )}
        </svg>
      );

    case "squash":
      return (
        <svg
          viewBox="0 0 80 108"
          aria-hidden="true"
          className="h-full w-full text-stage-foreground/80"
        >
          <rect
            x="6"
            y="6"
            width="68"
            height="96"
            rx="2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          {/* Front wall tin */}
          <line
            x1="6"
            y1="11"
            x2="74"
            y2="11"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          {/* Short line */}
          <line
            x1="6"
            y1="58"
            x2="74"
            y2="58"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {/* Half court line */}
          <line
            x1="40"
            y1="58"
            x2="40"
            y2="102"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {/* Service boxes */}
          <rect
            x="6"
            y="58"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.75"
          />
          <rect
            x="54"
            y="58"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.75"
          />
          {active && (
            <circle
              cx="40"
              cy="38"
              r="2.8"
              fill="currentColor"
              className="animate-pulse"
            />
          )}
        </svg>
      );

    case "basketball":
      return (
        <svg
          viewBox="0 0 220 118"
          aria-hidden="true"
          className="h-full w-full text-stage-foreground/85"
        >
          <rect
            x="6"
            y="6"
            width="208"
            height="106"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          {/* Center line & circle */}
          <line
            x1="110"
            y1="6"
            x2="110"
            y2="112"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <circle
            cx="110"
            cy="59"
            r="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          {/* Left key & 3pt arc */}
          <rect
            x="6"
            y="41"
            width="36"
            height="36"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle
            cx="42"
            cy="59"
            r="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M 6 20 L 28 20 A 42 42 0 0 1 28 98 L 6 98"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="15" cy="59" r="3.5" fill="none" stroke="currentColor" />
          {/* Right key & 3pt arc */}
          <rect
            x="178"
            y="41"
            width="36"
            height="36"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle
            cx="178"
            cy="59"
            r="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M 214 20 L 192 20 A 42 42 0 0 0 192 98 L 214 98"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="205" cy="59" r="3.5" fill="none" stroke="currentColor" />
          {active && (
            <circle
              cx="94"
              cy="52"
              r="4"
              fill="currentColor"
              className="animate-bounce"
            />
          )}
        </svg>
      );

    case "swimming":
      return (
        <svg
          viewBox="0 0 240 116"
          aria-hidden="true"
          className="h-full w-full text-stage-foreground/80"
        >
          <rect
            x="6"
            y="6"
            width="228"
            height="104"
            rx="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          {[24, 42, 60, 78, 96].map((y) => (
            <path
              key={y}
              d={`M 14 ${y} Q 42 ${y - 4}, 70 ${y} T 126 ${y} T 182 ${y} T 226 ${y}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
              opacity="0.7"
            />
          ))}
          {active && (
            <circle
              cx="166"
              cy="58"
              r="4.5"
              fill="currentColor"
              className="animate-pulse"
            />
          )}
        </svg>
      );

    case "cricket":
      if (area === "field") {
        return (
          <svg
            viewBox="0 0 180 120"
            aria-hidden="true"
            className="h-full w-full text-stage-foreground/80"
          >
            {/* Outer oval boundary */}
            <ellipse
              cx="90"
              cy="60"
              rx="82"
              ry="52"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            {/* 30-yard inner circle */}
            <ellipse
              cx="90"
              cy="60"
              rx="50"
              ry="32"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 3"
              opacity="0.75"
            />
            {/* Central pitch strip */}
            <rect
              x="74"
              y="52"
              width="32"
              height="16"
              rx="1.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            />
            <line
              x1="78"
              y1="52"
              x2="78"
              y2="68"
              stroke="currentColor"
              strokeWidth="1"
            />
            <line
              x1="102"
              y1="52"
              x2="102"
              y2="68"
              stroke="currentColor"
              strokeWidth="1"
            />
            {active && (
              <circle
                cx="90"
                cy="60"
                r="3.2"
                fill="currentColor"
                className="animate-pulse"
              />
            )}
          </svg>
        );
      }
      return (
        <svg
          viewBox="0 0 64 112"
          aria-hidden="true"
          className="h-full w-full text-stage-foreground/80"
        >
          {/* Net cage outline */}
          <rect
            x="6"
            y="5"
            width="52"
            height="102"
            rx="2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          {/* Pitch lane */}
          <rect
            x="20"
            y="14"
            width="24"
            height="84"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
            opacity="0.8"
          />
          {/* Crease markings */}
          <line
            x1="14"
            y1="26"
            x2="50"
            y2="26"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <line
            x1="14"
            y1="86"
            x2="50"
            y2="86"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          {active && (
            <circle
              cx="32"
              cy="54"
              r="3"
              fill="currentColor"
              className="animate-bounce"
            />
          )}
        </svg>
      );
  }
}
