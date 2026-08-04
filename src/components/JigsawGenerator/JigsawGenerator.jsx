"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  exportPuzzlePiecesZip,
  exportPuzzleToDocx,
  exportPuzzleToPng,
} from "../../lib/jigsaw/exporter";
import { generatePuzzle } from "../../lib/jigsaw/generator";
import {
  buildPageSize,
  getPuzzleTemplate,
  listPuzzleTemplates,
} from "../../lib/jigsaw/templates";

import ExportButton from "./ExportButton";
import PuzzlePreview from "./PuzzlePreview";
import SettingsPanel from "./SettingsPanel";
import UploadPanel from "./UploadPanel";

export default function JigsawGenerator() {
  const previewRef = useRef(null);
  const templates = useMemo(() => listPuzzleTemplates(), []);
  const [templateId, setTemplateId] = useState("classic-jigsaw");
  const [settings, setSettings] = useState(
    () => getPuzzleTemplate("classic-jigsaw").defaults,
  );
  const [image, setImage] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [exportingFormat, setExportingFormat] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const template = useMemo(
    () => getPuzzleTemplate(templateId),
    [templateId],
  );

  const page = useMemo(
    () =>
      buildPageSize({
        pageAspect: settings.pageAspect || "image",
        imageWidth: image?.width,
        imageHeight: image?.height,
      }),
    [settings.pageAspect, image?.width, image?.height],
  );

  const puzzle = useMemo(
    () => generatePuzzle(template, settings, page),
    [template, settings, page],
  );

  useEffect(() => {
    return () => {
      if (image?.url) URL.revokeObjectURL(image.url);
    };
  }, [image?.url]);

  // ถ้าเลือกตามรูปแต่ยังไม่มีขนาด — อ่านจาก URL ให้เอง
  useEffect(() => {
    if (
      (settings.pageAspect || "image") !== "image" ||
      !image?.url ||
      (image.width && image.height)
    ) {
      return undefined;
    }

    let cancelled = false;
    const img = new window.Image();
    img.onload = () => {
      if (cancelled) return;
      setImage((prev) =>
        prev && prev.url === image.url
          ? {
              ...prev,
              width: img.naturalWidth,
              height: img.naturalHeight,
            }
          : prev,
      );
    };
    img.src = image.url;
    return () => {
      cancelled = true;
    };
  }, [settings.pageAspect, image?.url, image?.width, image?.height]);

  function handleTemplateChange(nextId) {
    const next = getPuzzleTemplate(nextId);
    setTemplateId(next.id);
    setSettings((prev) => ({
      ...next.defaults,
      pageAspect: prev.pageAspect || next.defaults.pageAspect || "image",
      imageFit: prev.imageFit || next.defaults.imageFit,
    }));
    setMessage("");
    setError("");
  }

  function handleSettingChange(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function handleImageChange(payload, err) {
    if (err) {
      setError(err);
      setMessage("");
      return;
    }
    if (image?.url) URL.revokeObjectURL(image.url);
    setImage(payload);
    setError("");
    setMessage(
      payload
        ? `อัปโหลด “${payload.name}” สำเร็จ${
            payload.width && payload.height
              ? ` (${payload.width}×${payload.height})`
              : ""
          }`
        : "",
    );
  }

  function handleClearImage() {
    if (image?.url) URL.revokeObjectURL(image.url);
    setImage(null);
    setMessage("");
  }

  function exportBaseName() {
    return (image?.name || "jigsaw").replace(/\.[^.]+$/, "") || "jigsaw";
  }

  async function runExport(format, exportFn, successNote) {
    if (!image?.url) {
      setError("กรุณาอัปโหลดรูปก่อนส่งออก");
      return;
    }

    if (
      (settings.pageAspect || "image") === "image" &&
      (!image.width || !image.height)
    ) {
      setError("ไม่พบขนาดรูป — ลองอัปโหลดใหม่เพื่อใช้โหมดตามรูป");
      return;
    }

    setExporting(true);
    setExportingFormat(format);
    setError("");
    setMessage("");

    try {
      const fileName = `jigsaw-${exportBaseName()}.${format}`;
      await exportFn({
        imageUrl: image.url,
        puzzle,
        settings,
        fileName,
      });
      setMessage(`ส่งออก ${fileName} แล้ว${successNote ? ` — ${successNote}` : ""}`);
    } catch (err) {
      console.error(`${format.toUpperCase()} export failed:`, err);
      setError(
        err?.message || String(err) || `ส่งออก ${format.toUpperCase()} ไม่สำเร็จ`,
      );
    } finally {
      setExporting(false);
      setExportingFormat("");
    }
  }

  const pageLabel =
    (settings.pageAspect || "image") === "image"
      ? "ตามอัตราส่วนรูป"
      : "A4";

  function handleExportDocx() {
    return runExport(
      "docx",
      exportPuzzleToDocx,
      `หน้า${pageLabel} พร้อมพิมพ์`,
    );
  }

  function handleExportPng() {
    return runExport(
      "png",
      exportPuzzleToPng,
      `ภาพ${pageLabel} ความละเอียดพิมพ์ (~300 DPI)`,
    );
  }

  function handleExportPieces() {
    return runExport(
      "zip",
      exportPuzzlePiecesZip,
      `${puzzle.pieces.length} ชิ้น + ภาพเต็ม ในโฟลเดอร์ pieces/`,
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">เครื่องมือครู</p>
          <h1 className="mt-1 text-3xl font-bold text-text">
            Jigsaw Generator
          </h1>
          <p className="mt-2 max-w-xl text-sm text-text/65">
            อัปโหลดรูป → เลือกเทมเพลต → ตั้งค่า → พรีวิว → ส่งออกทั้งแผ่น หรือแยกเป็นไฟล์ต่อชิ้น
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin"
            className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-text shadow-soft"
          >
            ← Admin
          </Link>
          <ExportButton
            disabled={!image}
            exporting={exporting}
            exportingFormat={exportingFormat}
            onExportDocx={handleExportDocx}
            onExportPng={handleExportPng}
            onExportPieces={handleExportPieces}
          />
        </div>
      </div>

      {message ? (
        <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="mt-4 rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-700">
          {error}
        </p>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="space-y-4">
          <UploadPanel
            imageUrl={image?.url}
            fileName={image?.name}
            onImageChange={handleImageChange}
            onClear={handleClearImage}
          />
          <SettingsPanel
            templates={templates}
            templateId={templateId}
            settings={settings}
            onTemplateChange={handleTemplateChange}
            onSettingChange={handleSettingChange}
          />
        </div>

        <PuzzlePreview
          ref={previewRef}
          imageUrl={image?.url}
          puzzle={puzzle}
          settings={settings}
          page={page}
        />
      </div>
    </div>
  );
}
