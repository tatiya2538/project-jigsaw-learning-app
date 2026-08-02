/**
 * Puzzle geometry generators.
 * Each template's createPieces(settings, page) returns piece descriptors:
 * { id, row, col, index, path, cx, cy }
 */

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function contentBox(page) {
  const margin = page.margin ?? 24;
  return {
    x: margin,
    y: margin,
    width: page.width - margin * 2,
    height: page.height - margin * 2,
  };
}

function tabSeed(row, col, edge) {
  // Deterministic pseudo-random for stable previews
  const n = (row + 1) * 17 + (col + 1) * 31 + edge.charCodeAt(0) * 13;
  return ((n * 9301 + 49297) % 233280) / 233280;
}

function tabDirection(row, col, edge) {
  // Horizontal edges: shared between row and row+1 → key by upper cell
  // Vertical edges: shared between col and col+1 → key by left cell
  if (edge === "bottom") {
    return tabSeed(row, col, "h") > 0.5 ? 1 : -1;
  }
  if (edge === "right") {
    return tabSeed(row, col, "v") > 0.5 ? 1 : -1;
  }
  if (edge === "top") {
    return -tabDirection(row - 1, col, "bottom");
  }
  if (edge === "left") {
    return -tabDirection(row, col - 1, "right");
  }
  return 1;
}

/**
 * Classic interlocking tab along edge (x0,y0) → (x1,y1).
 * dir +1 = tab bulges outward (away from piece center for that side).
 */
function jigsawEdge(x0, y0, x1, y1, side, dir, tabSize) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  let nx = 0;
  let ny = 0;
  if (side === "top") {
    nx = 0;
    ny = -1;
  } else if (side === "right") {
    nx = 1;
    ny = 0;
  } else if (side === "bottom") {
    nx = 0;
    ny = 1;
  } else {
    nx = -1;
    ny = 0;
  }

  const depth = tabSize * dir;
  const w = tabSize * 0.9;

  const at = (t, n = 0) => ({
    x: x0 + ux * len * t + nx * n,
    y: y0 + uy * len * t + ny * n,
  });

  // Neck → bulb → neck (cubic segments)
  const a = at(0.5 - w / len);
  const b = at(0.5 - (w * 0.35) / len, depth * 0.2);
  const c = at(0.5 - (w * 0.55) / len, depth);
  const d = at(0.5 + (w * 0.55) / len, depth);
  const e = at(0.5 + (w * 0.35) / len, depth * 0.2);
  const f = at(0.5 + w / len);

  const fmt = (p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;

  return [
    `L ${fmt(a)}`,
    `C ${fmt(b)} ${fmt(c)} ${fmt({ x: (c.x + d.x) / 2, y: (c.y + d.y) / 2 })}`,
    `C ${fmt(d)} ${fmt(e)} ${fmt(f)}`,
    `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
  ].join(" ");
}

function classicPiecePath(row, col, rows, cols, box, tabSize) {
  const cellW = box.width / cols;
  const cellH = box.height / rows;
  const x = box.x + col * cellW;
  const y = box.y + row * cellH;
  const x2 = x + cellW;
  const y2 = y + cellH;

  const topFlat = row === 0;
  const rightFlat = col === cols - 1;
  const bottomFlat = row === rows - 1;
  const leftFlat = col === 0;

  const parts = [`M ${x.toFixed(2)} ${y.toFixed(2)}`];

  // Top edge L→R
  if (topFlat) {
    parts.push(`L ${x2.toFixed(2)} ${y.toFixed(2)}`);
  } else {
    parts.push(
      jigsawEdge(x, y, x2, y, "top", tabDirection(row, col, "top"), tabSize),
    );
  }

  // Right edge T→B
  if (rightFlat) {
    parts.push(`L ${x2.toFixed(2)} ${y2.toFixed(2)}`);
  } else {
    parts.push(
      jigsawEdge(
        x2,
        y,
        x2,
        y2,
        "right",
        tabDirection(row, col, "right"),
        tabSize,
      ),
    );
  }

  // Bottom edge R→L
  if (bottomFlat) {
    parts.push(`L ${x.toFixed(2)} ${y2.toFixed(2)}`);
  } else {
    parts.push(
      jigsawEdge(
        x2,
        y2,
        x,
        y2,
        "bottom",
        tabDirection(row, col, "bottom"),
        tabSize,
      ),
    );
  }

  // Left edge B→T
  if (leftFlat) {
    parts.push(`L ${x.toFixed(2)} ${y.toFixed(2)}`);
  } else {
    parts.push(
      jigsawEdge(
        x,
        y2,
        x,
        y,
        "left",
        tabDirection(row, col, "left"),
        tabSize,
      ),
    );
  }

  parts.push("Z");
  return {
    path: parts.join(" "),
    cx: x + cellW / 2,
    cy: y + cellH / 2,
    bbox: {
      x: x - tabSize,
      y: y - tabSize,
      width: cellW + tabSize * 2,
      height: cellH + tabSize * 2,
    },
  };
}

function buildPieces(rows, cols, box, pathForCell) {
  const pieces = [];
  let index = 1;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const geom = pathForCell(row, col);
      pieces.push({
        id: `r${row}c${col}`,
        row,
        col,
        index,
        path: geom.path,
        cx: geom.cx,
        cy: geom.cy,
        bbox: geom.bbox,
      });
      index += 1;
    }
  }
  return pieces;
}

export function createRectanglePieces(settings, page) {
  const rows = clamp(Number(settings.rows) || 1, 1, 20);
  const cols = clamp(Number(settings.columns) || 1, 1, 20);
  const box = contentBox(page);
  const cellW = box.width / cols;
  const cellH = box.height / rows;

  return buildPieces(rows, cols, box, (row, col) => {
    const x = box.x + col * cellW;
    const y = box.y + row * cellH;
    return {
      path: `M ${x} ${y} H ${x + cellW} V ${y + cellH} H ${x} Z`,
      cx: x + cellW / 2,
      cy: y + cellH / 2,
      bbox: { x, y, width: cellW, height: cellH },
    };
  });
}

export function createRoundedRectanglePieces(settings, page) {
  const rows = clamp(Number(settings.rows) || 1, 1, 20);
  const cols = clamp(Number(settings.columns) || 1, 1, 20);
  const box = contentBox(page);
  const cellW = box.width / cols;
  const cellH = box.height / rows;
  const pieceSize = clamp(Number(settings.pieceSize) || 50, 10, 100);
  const radius = Math.min(cellW, cellH) * (0.08 + pieceSize / 500);

  return buildPieces(rows, cols, box, (row, col) => {
    const x = box.x + col * cellW;
    const y = box.y + row * cellH;
    const w = cellW;
    const h = cellH;
    const r = Math.min(radius, w / 2, h / 2);
    const path = [
      `M ${x + r} ${y}`,
      `H ${x + w - r}`,
      `Q ${x + w} ${y} ${x + w} ${y + r}`,
      `V ${y + h - r}`,
      `Q ${x + w} ${y + h} ${x + w - r} ${y + h}`,
      `H ${x + r}`,
      `Q ${x} ${y + h} ${x} ${y + h - r}`,
      `V ${y + r}`,
      `Q ${x} ${y} ${x + r} ${y}`,
      "Z",
    ].join(" ");
    return {
      path,
      cx: x + w / 2,
      cy: y + h / 2,
      bbox: { x, y, width: w, height: h },
    };
  });
}

export function createClassicJigsawPieces(settings, page) {
  const rows = clamp(Number(settings.rows) || 1, 1, 20);
  const cols = clamp(Number(settings.columns) || 1, 1, 20);
  const box = contentBox(page);
  const cellW = box.width / cols;
  const cellH = box.height / rows;
  const pieceSize = clamp(Number(settings.pieceSize) || 50, 10, 100);
  const tabSize =
    Math.min(cellW, cellH) * (0.12 + (pieceSize / 100) * 0.1);

  return buildPieces(rows, cols, box, (row, col) =>
    classicPiecePath(row, col, rows, cols, box, tabSize),
  );
}

/**
 * Generate puzzle pieces for a template.
 * Templates supply createPieces — core never switches on template id.
 */
export function generatePuzzle(template, settings, page) {
  if (!template?.createPieces) {
    throw new Error("เทมเพลตไม่รองรับการสร้างชิ้นส่วน");
  }
  return {
    page,
    settings,
    pieces: template.createPieces(settings, page),
  };
}
