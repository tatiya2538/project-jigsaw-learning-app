"use client";

import { slotStyle } from "../../lib/documents/slots";

import SlotCalibrator from "./SlotCalibrator";

const baseTextClass =
  "h-full w-full overflow-hidden bg-transparent text-[10px] leading-snug text-[#3b2a14] outline-none focus:ring-2 focus:ring-amber-400/70 sm:text-[11px]";

export default function KnowledgeSheetPreview({
  fields,
  background,
  layout,
  editable = false,
  calibrate = false,
  selectedSlotId = "",
  onSelectSlot,
  onSlotChange,
  onFieldChange,
  previewRef,
}) {
  const aspectRatio = `${layout?.imageWidth || 718} / ${layout?.imageHeight || 1024}`;
  const slots = layout?.slots || [];

  function setField(key, value) {
    onFieldChange?.(key, value);
  }

  function renderTextContent(slot) {
    const value = fields?.[slot.id] ?? "";
    const alignClass =
      slot.align === "center"
        ? "text-center"
        : slot.align === "right"
          ? "text-right"
          : "text-left";
    const className = `${baseTextClass} ${alignClass} ${slot.className || ""}`;

    if (calibrate || !editable) {
      return (
        <div className={`${className} whitespace-pre-wrap`}>{value}</div>
      );
    }

    if (slot.multiline) {
      return (
        <textarea
          value={value}
          placeholder={slot.label || ""}
          onChange={(event) => setField(slot.id, event.target.value)}
          className={`${className} resize-none`}
        />
      );
    }

    return (
      <input
        type="text"
        value={value}
        placeholder={slot.label || ""}
        onChange={(event) => setField(slot.id, event.target.value)}
        className={className}
      />
    );
  }

  function renderImageContent(slot) {
    const src = fields?.[slot.id];
    const round = slot.round;

    if (!src && !calibrate && !editable) {
      return null;
    }

    return (
      <div
        className={`h-full w-full overflow-hidden ${
          round ? "rounded-full" : "rounded-md"
        } ${src ? "" : "bg-white/30"}`}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[9px] text-text/35">
            {calibrate ? "รูป" : ""}
          </div>
        )}
      </div>
    );
  }

  function renderSlotInner(slot) {
    if (slot.type === "image") return renderImageContent(slot);
    return renderTextContent(slot);
  }

  return (
    <div
      ref={previewRef}
      data-doc-page
      className="relative w-full overflow-hidden bg-white shadow-card"
      style={{ aspectRatio }}
      onClick={() => {
        if (calibrate) onSelectSlot?.("");
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={background}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-fill"
        draggable={false}
      />

      {slots.map((slot) => {
        if (calibrate) {
          return (
            <SlotCalibrator
              key={slot.id}
              slot={slot}
              selected={selectedSlotId === slot.id}
              onSelect={onSelectSlot}
              onChange={onSlotChange}
            >
              {renderSlotInner(slot)}
            </SlotCalibrator>
          );
        }

        if (slot.type === "image" && !fields?.[slot.id] && !editable) {
          return null;
        }

        return (
          <div
            key={slot.id}
            className="absolute overflow-hidden"
            style={slotStyle(slot)}
          >
            {renderSlotInner(slot)}
          </div>
        );
      })}
    </div>
  );
}
