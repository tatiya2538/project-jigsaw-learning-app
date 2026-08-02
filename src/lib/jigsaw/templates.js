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
  /** Printable content area with small margin (mm ≈ px at 96dpi) */
  margin: 24,
};

export const DEFAULT_SETTINGS = {
  rows: 3,
  columns: 3,
  pieceSize: 50,
  borderWidth: 1.5,
  borderColor: "#ffffff",
  /** contain = เต็มภาพไม่ตัดขอบ · cover = เต็มหน้า (อาจตัดขอบ) */
  imageFit: "contain",
  showCuttingLine: true,
  showPieceNumber: false,
  showOuterBorder: true,
};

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
