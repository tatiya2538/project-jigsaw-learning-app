"use client";

import { useRef } from "react";

import { scaleSlot } from "../../lib/documents/slots";

/**
 * Draggable / resizable frame for calibrating slot positions (% of page).
 */
export default function SlotCalibrator({
  slot,
  selected,
  onSelect,
  onChange,
  children,
}) {
  const dragRef = useRef(null);

  function beginDrag(event, mode) {
    event.preventDefault();
    event.stopPropagation();
    onSelect?.(slot.id);

    const page = event.currentTarget
      .closest("[data-doc-page]")
      ?.getBoundingClientRect();
    if (!page) return;

    dragRef.current = {
      mode,
      startX: event.clientX,
      startY: event.clientY,
      origin: {
        left: slot.left,
        top: slot.top,
        width: slot.width,
        height: slot.height,
      },
      page,
    };

    const onMove = (moveEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      moveEvent.preventDefault();
      const dx = ((moveEvent.clientX - drag.startX) / drag.page.width) * 100;
      const dy = ((moveEvent.clientY - drag.startY) / drag.page.height) * 100;

      if (drag.mode === "move") {
        onChange({
          ...slot,
          left: clamp(drag.origin.left + dx, 0, 100 - drag.origin.width),
          top: clamp(drag.origin.top + dy, 0, 100 - drag.origin.height),
        });
        return;
      }

      onChange({
        ...slot,
        width: clamp(drag.origin.width + dx, 3, 100 - drag.origin.left),
        height: clamp(drag.origin.height + dy, 2, 100 - drag.origin.top),
      });
    };

    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function bumpScale(event, factor) {
    event.preventDefault();
    event.stopPropagation();
    onSelect?.(slot.id);
    onChange(scaleSlot(slot, factor));
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onPointerDown={(event) => beginDrag(event, "move")}
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.(slot.id);
      }}
      className={`absolute z-20 cursor-move select-none ${
        selected
          ? "ring-2 ring-rose-500 ring-offset-1"
          : "ring-1 ring-sky-400/80 hover:ring-2 hover:ring-sky-500"
      }`}
      style={{
        left: `${slot.left}%`,
        top: `${slot.top}%`,
        width: `${slot.width}%`,
        height: `${slot.height}%`,
      }}
      title={`${slot.label || slot.id} — ลากย้าย · มุมล่างขวาย่อขยาย · ปุ่ม ± ขยาย/ย่อ`}
    >
      <div className="pointer-events-none absolute left-0 top-0 z-10 max-w-[70%] truncate bg-rose-500/90 px-1 text-[9px] font-semibold text-white">
        {slot.label || slot.id}
      </div>

      {selected ? (
        <div className="absolute right-0 top-0 z-30 flex overflow-hidden rounded-bl bg-white/95 shadow">
          <button
            type="button"
            aria-label="ย่อขนาด"
            title="ย่อ"
            onPointerDown={(event) => bumpScale(event, 0.9)}
            className="px-1.5 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
          >
            −
          </button>
          <button
            type="button"
            aria-label="ขยายขนาด"
            title="ขยาย"
            onPointerDown={(event) => bumpScale(event, 1.1)}
            className="border-l border-rose-200 px-1.5 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
          >
            +
          </button>
        </div>
      ) : null}

      <div className="pointer-events-none h-full w-full overflow-hidden opacity-90">
        {children}
      </div>
      <button
        type="button"
        aria-label="ลากย่อขยาย"
        onPointerDown={(event) => beginDrag(event, "resize")}
        className="absolute bottom-0 right-0 z-30 h-3.5 w-3.5 cursor-se-resize rounded-tl bg-rose-500"
      />
    </div>
  );
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
