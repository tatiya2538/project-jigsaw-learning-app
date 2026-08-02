"use client";

export default function ExportButton({
  disabled,
  exporting,
  exportingFormat,
  onExportDocx,
  onExportPng,
  onExportPieces,
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={onExportPieces}
        disabled={disabled || exporting}
        className="rounded-2xl border border-emerald-200 bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {exporting && exportingFormat === "zip"
          ? "กำลังแยกชิ้น..."
          : "แยกชิ้น (ZIP)"}
      </button>
      <button
        type="button"
        onClick={onExportPng}
        disabled={disabled || exporting}
        className="rounded-2xl border border-accent/30 bg-accent px-4 py-2 text-sm font-semibold text-white shadow-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {exporting && exportingFormat === "png"
          ? "กำลังส่งออก..."
          : "ส่งออก PNG"}
      </button>
      <button
        type="button"
        onClick={onExportDocx}
        disabled={disabled || exporting}
        className="rounded-2xl bg-gradient-to-r from-primary to-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {exporting && exportingFormat === "docx"
          ? "กำลังส่งออก..."
          : "ส่งออก DOCX"}
      </button>
    </div>
  );
}
