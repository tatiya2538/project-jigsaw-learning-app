/**
 * Pluggable puzzle templates.
 * Add a new template object here — generator.js only calls the shared createPieces API.
 */

import {
  createClassicJigsawPieces,
  createRectanglePieces,
  createRoundedRectanglePieces,
} from "./generator";

/** A4 portrait at 96 DPI (CSS px) — print export scales to 300 DPI. */
export const A4_PORTRAIT = {
  width: 794,
  height: 1123,
  /** 0 = ชิดขอบ ไม่เหลือขอบขาว */
  margin: 0,
  aspect: "a4",
};

/** Long edge of A4 @ 300 DPI — used when scaling any page ratio for print. */
export const PRINT_LONG_EDGE = 3508;

export const DEFAULT_SETTINGS = {
  rows: 3,
  columns: 3,
  pieceSize: 50,
  borderWidth: 1.5,
  borderColor: "#ffffff",
  /** a4 = พิมพ์ลง A4 · image = ตามสัดส่วนรูป (ไม่ฟิก A4) */
  pageAspect: "image",
  /** contain = เต็มภาพไม่ตัดขอบ · cover = เต็มหน้า (อาจตัดขอบ) — ใช้เมื่อ pageAspect = a4 */
  imageFit: "cover",
  showCuttingLine: true,
  showPieceNumber: false,
  showOuterBorder: false,
};

/**
 * Build page size for preview / puzzle geometry.
 * - a4: fixed A4 portrait
 * - image: keep uploaded image ratio (longest side ≈ A4 long edge)
 * margin เสมอเป็น 0 เพื่อไม่เหลือขอบขาว
 */
export function buildPageSize({
  pageAspect = "image",
  imageWidth = 0,
  imageHeight = 0,
  margin = 0,
} = {}) {
  if (
    pageAspect === "image" &&
    Number(imageWidth) > 0 &&
    Number(imageHeight) > 0
  ) {
    const maxSide = Math.max(A4_PORTRAIT.width, A4_PORTRAIT.height);
    const scale = maxSide / Math.max(imageWidth, imageHeight);
    return {
      width: Math.max(1, Math.round(imageWidth * scale)),
      height: Math.max(1, Math.round(imageHeight * scale)),
      margin: 0,
      aspect: "image",
      imageWidth,
      imageHeight,
    };
  }

  return { ...A4_PORTRAIT, margin: 0, aspect: "a4" };
}

/** Print raster size (~300 DPI) preserving page aspect ratio. */
export function getPrintSize(page = A4_PORTRAIT) {
  const w = page.width || A4_PORTRAIT.width;
  const h = page.height || A4_PORTRAIT.height;
  const scale = PRINT_LONG_EDGE / Math.max(w, h);
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  };
}

export const PUZZLE_TEMPLATES = [
  {
    id: "rectangle-grid",
    label: "Rectangle Grid",
    description: "เส้นตรงแบ่งเป็นตารางสี่เหลี่ยม",
    defaults: {
      ...DEFAULT_SETTINGS,
      rows: 4,
      columns: 3,
      pieceSize: 40,
    },
    createPieces: createRectanglePieces,
  },
  {
    id: "rounded-rectangle",
    label: "Rounded Rectangle",
    description: "ชิ้นส่วนมุมโค้ง ตัดง่ายสำหรับเด็กโต",
    defaults: {
      ...DEFAULT_SETTINGS,
      rows: 3,
      columns: 3,
      pieceSize: 55,
    },
    createPieces: createRoundedRectanglePieces,
  },
  {
    id: "classic-jigsaw",
    label: "Classic Jigsaw",
    description: "จิ๊กซอว์แบบมาตรฐาน มีเดือยล็อก",
    defaults: {
      ...DEFAULT_SETTINGS,
      rows: 4,
      columns: 3,
      pieceSize: 50,
    },
    createPieces: createClassicJigsawPieces,
  },
  {
    id: "kids-puzzle",
    label: "Kids Puzzle",
    description: "ชิ้นน้อย เส้นหนา เหมาะกับเด็กเล็ก",
    defaults: {
      ...DEFAULT_SETTINGS,
      rows: 2,
      columns: 2,
      pieceSize: 70,
      borderWidth: 2.5,
      showPieceNumber: true,
    },
    createPieces: createClassicJigsawPieces,
  },
  {
    id: "large-pieces",
    label: "Large Pieces",
    description: "ชิ้นใหญ่พิเศษ สำหรับมือใหม่",
    defaults: {
      ...DEFAULT_SETTINGS,
      rows: 2,
      columns: 3,
      pieceSize: 65,
      borderWidth: 2,
    },
    createPieces: createClassicJigsawPieces,
  },
];

export function getPuzzleTemplate(id) {
  return (
    PUZZLE_TEMPLATES.find((item) => item.id === id) || PUZZLE_TEMPLATES[0]
  );
}

export function listPuzzleTemplates() {
  return PUZZLE_TEMPLATES.map(({ id, label, description, defaults }) => ({
    id,
    label,
    description,
    defaults,
  }));
}
