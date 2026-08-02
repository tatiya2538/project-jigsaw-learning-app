"use client";

/**
 * Vector puzzle overlay: cutting lines + optional piece numbers + outer border.
 * Lines stay as SVG paths so export / future SVG can keep them editable.
 */
export default function PuzzleCanvas({
  puzzle,
  settings,
  width,
  height,
}) {
  if (!puzzle?.pieces?.length) return null;

  const {
    borderWidth = 1.5,
    borderColor = "#ffffff",
    showCuttingLine = true,
    showPieceNumber = false,
    showOuterBorder = true,
  } = settings || {};

  const margin = puzzle.page?.margin ?? 24;
  const contentW = width - margin * 2;
  const contentH = height - margin * 2;

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      {showOuterBorder ? (
        <rect
          x={margin}
          y={margin}
          width={contentW}
          height={contentH}
          fill="none"
          stroke={borderColor}
          strokeWidth={borderWidth * 1.25}
        />
      ) : null}

      {showCuttingLine
        ? puzzle.pieces.map((piece) => (
            <path
              key={piece.id}
              d={piece.path}
              fill="none"
              stroke={borderColor}
              strokeWidth={borderWidth}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))
        : null}

      {showPieceNumber
        ? puzzle.pieces.map((piece) => (
            <g key={`${piece.id}-num`}>
              <circle
                cx={piece.cx}
                cy={piece.cy}
                r={Math.max(10, Math.min(contentW, contentH) / (puzzle.pieces.length + 8))}
                fill="rgba(0,0,0,0.35)"
              />
              <text
                x={piece.cx}
                y={piece.cy}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#ffffff"
                fontSize={Math.max(11, Math.min(contentW, contentH) / (puzzle.pieces.length + 6))}
                fontWeight="700"
                fontFamily="Sarabun, sans-serif"
              >
                {piece.index}
              </text>
            </g>
          ))
        : null}
    </svg>
  );
}
