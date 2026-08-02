/**
 * Puzzle exporters.
 * DOCX renders via canvas (avoids html-to-image + Tailwind oklch failures).
 * PDF / PNG / SVG hooks remain for future formats.
 */

import { A4_PORTRAIT } from "./templates";

/** A4 in EMUs: 1 inch = 914400 EMUs; A4 = 210×297 mm */
const A4_EMU = {
  width: Math.round((210 / 25.4) * 914400),
  height: Math.round((297 / 25.4) * 914400),
};

/** A4 at 300 DPI for print-quality raster */
export const A4_PRINT_PX = {
  width: 2480,
  height: 3508,
};

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("โหลดรูปภาพสำหรับส่งออกไม่สำเร็จ"));
    img.src = src;
  });
}

/**
 * Draw image into a box.
 * contain = เต็มภาพไม่ตัดขอบ (อาจมีขอบขาว)
 * cover = เต็มกล่อง (อาจตัดขอบ)
 */
function drawImageFit(ctx, img, x, y, w, h, fit = "contain") {
  const scale =
    fit === "cover"
      ? Math.max(w / img.naturalWidth, h / img.naturalHeight)
      : Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

/**
 * Rasterize puzzle (image + vector cutting lines) to a PNG Blob at print DPI.
 */
export async function renderPuzzlePngBlob({
  imageUrl,
  puzzle,
  settings,
  width = A4_PRINT_PX.width,
  height = A4_PRINT_PX.height,
}) {
  if (!imageUrl) throw new Error("กรุณาอัปโหลดรูปก่อนส่งออก");
  if (!puzzle?.pieces?.length) throw new Error("ไม่พบชิ้นส่วนจิ๊กซอว์");

  const img = await loadImage(imageUrl);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("เบราว์เซอร์ไม่รองรับการวาด canvas");

  const pageW = puzzle.page?.width || A4_PORTRAIT.width;
  const pageH = puzzle.page?.height || A4_PORTRAIT.height;
  const scaleX = width / pageW;
  const scaleY = height / pageH;

  const {
    borderWidth = 1.5,
    borderColor = "#ffffff",
    imageFit = "contain",
    showCuttingLine = true,
    showPieceNumber = false,
    showOuterBorder = true,
  } = settings || {};

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  drawImageFit(ctx, img, 0, 0, width, height, imageFit);

  const margin = (puzzle.page?.margin ?? 24) * scaleX;
  const strokeW = Math.max(1, borderWidth * scaleX);

  ctx.save();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = strokeW;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (showOuterBorder) {
    ctx.strokeRect(
      margin,
      margin,
      width - margin * 2,
      height - margin * 2,
    );
  }

  if (showCuttingLine) {
    for (const piece of puzzle.pieces) {
      const path = new Path2D(piece.path);
      ctx.save();
      ctx.scale(scaleX, scaleY);
      ctx.lineWidth = borderWidth;
      ctx.stroke(path);
      ctx.restore();
    }
  }

  if (showPieceNumber) {
    const radius = Math.max(
      14,
      Math.min(width, height) / (puzzle.pieces.length + 8),
    );
    const fontSize = Math.max(
      16,
      Math.min(width, height) / (puzzle.pieces.length + 6),
    );
    ctx.font = `700 ${fontSize}px Sarabun, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const piece of puzzle.pieces) {
      const cx = piece.cx * scaleX;
      const cy = piece.cy * scaleY;
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(String(piece.index), cx, cy);
    }
  }

  ctx.restore();

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error("สร้างไฟล์ PNG ไม่สำเร็จ"));
      },
      "image/png",
      1,
    );
  });

  return blob;
}

async function blobToUint8Array(blob) {
  const buffer = await blob.arrayBuffer();
  return new Uint8Array(buffer);
}

/**
 * Export puzzle to a single-page A4 DOCX (print-ready).
 */
export async function exportPuzzleToDocx({
  imageUrl,
  puzzle,
  settings,
  fileName = "jigsaw.docx",
} = {}) {
  const { AlignmentType, Document, ImageRun, Packer, Paragraph } =
    await import("docx");

  const pngBlob = await renderPuzzlePngBlob({
    imageUrl,
    puzzle,
    settings,
  });
  const bytes = await blobToUint8Array(pngBlob);

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: A4_EMU.width,
              height: A4_EMU.height,
            },
            margin: {
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
            },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 0, line: 240 },
            children: [
              new ImageRun({
                data: bytes,
                transformation: {
                  width: 794,
                  height: 1123,
                },
                type: "png",
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, fileName);
  return blob;
}

/** Future: PDF export */
export async function exportPuzzleToPdf() {
  throw new Error("PDF export ยังไม่พร้อมใช้งาน");
}

/** Standalone PNG (canvas) */
export async function exportPuzzleToPng({
  imageUrl,
  puzzle,
  settings,
  fileName = "jigsaw.png",
} = {}) {
  const blob = await renderPuzzlePngBlob({ imageUrl, puzzle, settings });
  downloadBlob(blob, fileName);
  return blob;
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error("สร้างไฟล์ PNG ไม่สำเร็จ"));
      },
      "image/png",
      1,
    );
  });
}

/**
 * Render one piece as a transparent PNG (clipped to piece path).
 */
export async function renderPiecePngBlob({
  img,
  puzzle,
  settings,
  piece,
  pageWidth = A4_PRINT_PX.width,
  pageHeight = A4_PRINT_PX.height,
}) {
  const pageW = puzzle.page?.width || A4_PORTRAIT.width;
  const pageH = puzzle.page?.height || A4_PORTRAIT.height;
  const scaleX = pageWidth / pageW;
  const scaleY = pageHeight / pageH;

  const pad = 8;
  const bbox = piece.bbox || {
    x: piece.cx - 40,
    y: piece.cy - 40,
    width: 80,
    height: 80,
  };
  const bx = Math.floor(bbox.x * scaleX) - pad;
  const by = Math.floor(bbox.y * scaleY) - pad;
  const bw = Math.max(1, Math.ceil(bbox.width * scaleX) + pad * 2);
  const bh = Math.max(1, Math.ceil(bbox.height * scaleY) + pad * 2);

  const canvas = document.createElement("canvas");
  canvas.width = bw;
  canvas.height = bh;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("เบราว์เซอร์ไม่รองรับการวาด canvas");

  const {
    borderWidth = 1.5,
    borderColor = "#ffffff",
    imageFit = "contain",
    showCuttingLine = true,
    showPieceNumber = false,
  } = settings || {};

  const path = new Path2D(piece.path);

  ctx.save();
  ctx.translate(-bx, -by);
  ctx.scale(scaleX, scaleY);
  ctx.clip(path);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(-bx, -by);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, pageWidth, pageHeight);
  drawImageFit(ctx, img, 0, 0, pageWidth, pageHeight, imageFit);
  ctx.restore();

  if (showCuttingLine) {
    ctx.save();
    ctx.translate(-bx, -by);
    ctx.scale(scaleX, scaleY);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke(path);
    ctx.restore();
  }

  if (showPieceNumber) {
    const cx = piece.cx * scaleX - bx;
    const cy = piece.cy * scaleY - by;
    const radius = Math.max(12, Math.min(bw, bh) * 0.12);
    const fontSize = Math.max(14, radius * 1.1);
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${fontSize}px Sarabun, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(piece.index), cx, cy);
  }

  return canvasToPngBlob(canvas);
}

/**
 * Export every piece as its own PNG inside a ZIP download.
 * Files: piece-01.png, piece-02.png, ... (+ optional full preview)
 */
export async function exportPuzzlePiecesZip({
  imageUrl,
  puzzle,
  settings,
  fileName = "jigsaw-pieces.zip",
  includeFullPreview = true,
} = {}) {
  if (!imageUrl) throw new Error("กรุณาอัปโหลดรูปก่อนส่งออก");
  if (!puzzle?.pieces?.length) throw new Error("ไม่พบชิ้นส่วนจิ๊กซอว์");

  const JSZip = (await import("jszip")).default;
  const img = await loadImage(imageUrl);
  const zip = new JSZip();
  const folder = zip.folder("pieces");
  if (!folder) throw new Error("สร้างโฟลเดอร์ ZIP ไม่สำเร็จ");

  const pad = String(puzzle.pieces.length).length;

  for (const piece of puzzle.pieces) {
    const blob = await renderPiecePngBlob({
      img,
      puzzle,
      settings,
      piece,
    });
    const name = `piece-${String(piece.index).padStart(pad, "0")}.png`;
    folder.file(name, blob);
  }

  if (includeFullPreview) {
    const full = await renderPuzzlePngBlob({ imageUrl, puzzle, settings });
    zip.file("full-preview.png", full);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  downloadBlob(zipBlob, fileName);
  return zipBlob;
}

/** Future: SVG with vector cutting lines */
export async function exportPuzzleToSvg() {
  throw new Error("SVG export ยังไม่พร้อมใช้งาน");
}
