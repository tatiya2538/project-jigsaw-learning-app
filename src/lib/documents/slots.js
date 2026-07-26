import knowledgeSheetSlots from "../../data/documentSlots/knowledge-sheet.json";

const SLOT_STORAGE_PREFIX = "document-slots:";

const DEFAULT_LAYOUTS = {
  "knowledge-sheet": knowledgeSheetSlots,
};

export function getDefaultSlotLayout(templateId) {
  const layout = DEFAULT_LAYOUTS[templateId] || knowledgeSheetSlots;
  return structuredClone(layout);
}

export function loadSlotLayout(templateId) {
  const fallback = getDefaultSlotLayout(templateId);
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(`${SLOT_STORAGE_PREFIX}${templateId}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.slots) || !parsed.slots.length) return fallback;
    return {
      ...fallback,
      ...parsed,
      templateId,
      slots: mergeSlots(fallback.slots, parsed.slots),
    };
  } catch {
    return fallback;
  }
}

export function saveSlotLayout(templateId, layout) {
  if (typeof window === "undefined") return;
  const payload = {
    templateId,
    imageWidth: layout.imageWidth,
    imageHeight: layout.imageHeight,
    slots: layout.slots.map((slot) => ({
      id: slot.id,
      type: slot.type,
      label: slot.label,
      round: slot.round,
      align: slot.align,
      multiline: slot.multiline,
      className: slot.className,
      left: round1(slot.left),
      top: round1(slot.top),
      width: round1(slot.width),
      height: round1(slot.height),
    })),
  };
  window.localStorage.setItem(
    `${SLOT_STORAGE_PREFIX}${templateId}`,
    JSON.stringify(payload),
  );
  return payload;
}

export function clearSlotLayout(templateId) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(`${SLOT_STORAGE_PREFIX}${templateId}`);
}

export function downloadSlotLayout(templateId, layout) {
  const payload = saveSlotLayout(templateId, layout) || layout;
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `slots-${templateId}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function mergeSlots(defaults, overrides) {
  const byId = new Map(overrides.map((slot) => [slot.id, slot]));
  return defaults.map((slot) => {
    const next = byId.get(slot.id);
    if (!next) return { ...slot };
    return {
      ...slot,
      ...next,
      id: slot.id,
      type: slot.type,
      left: Number(next.left ?? slot.left),
      top: Number(next.top ?? slot.top),
      width: Number(next.width ?? slot.width),
      height: Number(next.height ?? slot.height),
    };
  });
}

function round1(value) {
  return Math.round(Number(value) * 10) / 10;
}

export function slotStyle(slot) {
  return {
    left: `${slot.left}%`,
    top: `${slot.top}%`,
    width: `${slot.width}%`,
    height: `${slot.height}%`,
  };
}

/** Scale slot box from center. factor > 1 enlarges, < 1 shrinks. */
export function scaleSlot(slot, factor, { minW = 3, minH = 2 } = {}) {
  const width = clamp(slot.width * factor, minW, 100);
  const height = clamp(slot.height * factor, minH, 100);
  const centerX = slot.left + slot.width / 2;
  const centerY = slot.top + slot.height / 2;
  const left = clamp(centerX - width / 2, 0, 100 - width);
  const top = clamp(centerY - height / 2, 0, 100 - height);
  return { ...slot, left: round1(left), top: round1(top), width: round1(width), height: round1(height) };
}

/** Nudge width or height; keep top-left fixed. */
export function resizeSlot(slot, { widthDelta = 0, heightDelta = 0 } = {}) {
  const width = clamp(slot.width + widthDelta, 3, 100 - slot.left);
  const height = clamp(slot.height + heightDelta, 2, 100 - slot.top);
  return {
    ...slot,
    width: round1(width),
    height: round1(height),
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
