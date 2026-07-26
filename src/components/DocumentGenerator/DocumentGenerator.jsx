"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { buildDocumentDraft } from "../../lib/documents/buildDocumentDraft";
import {
  clearSlotLayout,
  downloadSlotLayout,
  getDefaultSlotLayout,
  loadSlotLayout,
  resizeSlot,
  saveSlotLayout,
  scaleSlot,
} from "../../lib/documents/slots";
import {
  DOCUMENT_TEMPLATES,
  getDocumentTemplate,
} from "../../lib/documents/templates";
import { exportNodeToPng } from "../../lib/exporters/png";

import KnowledgeSheetPreview from "./KnowledgeSheetPreview";

export default function DocumentGenerator({ characters = [], drafts = {} }) {
  const previewRef = useRef(null);
  const [slug, setSlug] = useState(characters[0]?.slug || "");
  const [templateId, setTemplateId] = useState("knowledge-sheet");
  const [fields, setFields] = useState(() => {
    const first = characters[0]?.slug;
    if (first && drafts[first]?.fields) return drafts[first].fields;
    return buildDocumentDraft({
      slug: first,
      catalogEntry: characters[0],
    }).fields;
  });
  const [layout, setLayout] = useState(() => getDefaultSlotLayout(templateId));
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editOnPreview, setEditOnPreview] = useState(true);
  const [calibrate, setCalibrate] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState("");

  const template = useMemo(
    () => getDocumentTemplate(templateId),
    [templateId],
  );

  const selected = characters.find((item) => item.slug === slug);
  const selectedSlot = layout.slots.find((slot) => slot.id === selectedSlotId);

  useEffect(() => {
    setLayout(loadSlotLayout(templateId));
    setSelectedSlotId("");
  }, [templateId]);

  function loadCharacter(nextSlug) {
    setSlug(nextSlug);
    setError("");
    setMessage("");
    const draft =
      drafts[nextSlug] ||
      buildDocumentDraft({
        slug: nextSlug,
        catalogEntry: characters.find((item) => item.slug === nextSlug),
      });
    setFields(draft.fields);
  }

  function handleFieldChange(key, value) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function handleSlotChange(nextSlot) {
    setLayout((prev) => ({
      ...prev,
      slots: prev.slots.map((slot) =>
        slot.id === nextSlot.id ? { ...slot, ...nextSlot } : slot,
      ),
    }));
  }

  function handleSaveSlots() {
    saveSlotLayout(templateId, layout);
    setMessage("บันทึกตำแหน่งช่องในเบราว์เซอร์นี้แล้ว (localStorage)");
  }

  function handleDownloadSlots() {
    downloadSlotLayout(templateId, layout);
    setMessage(`ดาวน์โหลด slots-${templateId}.json แล้ว — เอามาแทนไฟล์ใน repo ได้`);
  }

  function handleResetSlots() {
    clearSlotLayout(templateId);
    setLayout(getDefaultSlotLayout(templateId));
    setSelectedSlotId("");
    setMessage("รีเซ็ตตำแหน่งช่องกลับค่าเริ่มต้นแล้ว");
  }

  async function handleExportPng() {
    const wasCalibrating = calibrate;
    setCalibrate(false);
    setExporting(true);
    setError("");
    setMessage("");
    try {
      // wait a tick so calibrate chrome disappears from DOM
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const fileSlug = slug || "document";
      await exportNodeToPng(previewRef.current, {
        fileName: `document-${fileSlug}.png`,
      });
      setMessage(`ส่งออก document-${fileSlug}.png แล้ว`);
    } catch (err) {
      setError(err.message || "ส่งออก PNG ไม่สำเร็จ");
    } finally {
      setExporting(false);
      setCalibrate(wasCalibrating);
    }
  }

  const fieldGroups = [
    {
      title: "หัวเรื่อง",
      keys: [
        ["mainTitle", "ชื่อ"],
        ["subtitle", "คำโปรย"],
        ["portraitLeft", "URL รูปซ้าย"],
        ["portraitRight", "URL รูปขวา"],
      ],
    },
    {
      title: "ส่วน 1",
      keys: [
        ["section1Title", "หัวข้อ"],
        ["section1Body", "เนื้อหา", true],
        ["section1Image", "URL รูปรอง"],
      ],
    },
    {
      title: "ส่วน 2 — คุณธรรม",
      keys: [
        ["section2Title", "หัวข้อ"],
        ["card1Title", "การ์ด 1 หัวข้อ"],
        ["card1Label", "การ์ด 1 ป้าย"],
        ["card1Body", "การ์ด 1 เนื้อหา", true],
        ["card2Title", "การ์ด 2 หัวข้อ"],
        ["card2Label", "การ์ด 2 ป้าย"],
        ["card2Body", "การ์ด 2 เนื้อหา", true],
        ["card3Title", "การ์ด 3 หัวข้อ"],
        ["card3Label", "การ์ด 3 ป้าย"],
        ["card3Body", "การ์ด 3 เนื้อหา", true],
        ["card4Title", "การ์ด 4 หัวข้อ"],
        ["card4Label", "การ์ด 4 ป้าย"],
        ["card4Body", "การ์ด 4 เนื้อหา", true],
      ],
    },
    {
      title: "ท้ายกระดาษ",
      keys: [
        ["footerLeftLabel", "ป้ายซ้าย"],
        ["footerLeftBody", "สรุป", true],
        ["footerRightLabel", "ป้ายขวา"],
        ["footerRightBody", "ข้อคิด", true],
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">ทดลองต้นแบบ</p>
          <h1 className="mt-1 text-3xl font-bold text-text">สร้างเอกสาร</h1>
          <p className="mt-2 max-w-xl text-sm text-text/65">
            เลือกบุคคล → แก้ข้อความ → จัดตำแหน่งช่องให้ตรงกรอบทอง → ส่งออก PNG
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin"
            className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-text shadow-soft"
          >
            ← Admin
          </Link>
          <button
            type="button"
            onClick={() => {
              setCalibrate((value) => !value);
              setMessage(
                !calibrate
                  ? "โหมดจัดตำแหน่ง: ลากกรอบย้าย · มุมล่างขวาย่อขยาย · แล้วกดบันทึก"
                  : "",
              );
            }}
            className={`rounded-2xl px-4 py-2 text-sm font-semibold ${
              calibrate
                ? "bg-rose-500 text-white"
                : "border border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {calibrate ? "ปิดจัดตำแหน่ง" : "จัดตำแหน่งช่อง"}
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            disabled={exporting || !slug}
            className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {exporting ? "กำลังส่งออก..." : "ส่งออก PNG"}
          </button>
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

      <div className="mt-6 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="space-y-4 rounded-3xl bg-white p-5 shadow-card">
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-text">บุคคล</span>
            <select
              value={slug}
              onChange={(event) => loadCharacter(event.target.value)}
              className="w-full rounded-2xl border border-black/10 bg-background px-3 py-2.5 text-sm"
            >
              {characters.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-text">เทมเพลต</span>
            <select
              value={templateId}
              onChange={(event) => setTemplateId(event.target.value)}
              className="w-full rounded-2xl border border-black/10 bg-background px-3 py-2.5 text-sm"
            >
              {DOCUMENT_TEMPLATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-text/50">{template.description}</p>
          </label>

          {calibrate ? (
            <div className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-3">
              <p className="text-sm font-semibold text-rose-800">
                โหมดจัดตำแหน่ง
              </p>
              <p className="text-xs text-rose-700/80">
                คลิกช่อง → ใช้ปุ่ม − / + ย่อขยาย · หรือลากมุมล่างขวา
              </p>
              {selectedSlot ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-rose-800">
                    {selectedSlot.label || selectedSlot.id}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleSlotChange(scaleSlot(selectedSlot, 0.9))
                      }
                      className="rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700"
                    >
                      − ย่อ
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSlotChange(scaleSlot(selectedSlot, 1.1))
                      }
                      className="rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700"
                    >
                      + ขยาย
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSlotChange(
                          resizeSlot(selectedSlot, { widthDelta: -1 }),
                        )
                      }
                      className="rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] text-rose-700"
                    >
                      กว้าง −
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSlotChange(
                          resizeSlot(selectedSlot, { widthDelta: 1 }),
                        )
                      }
                      className="rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] text-rose-700"
                    >
                      กว้าง +
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSlotChange(
                          resizeSlot(selectedSlot, { heightDelta: -1 }),
                        )
                      }
                      className="rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] text-rose-700"
                    >
                      สูง −
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSlotChange(
                          resizeSlot(selectedSlot, { heightDelta: 1 }),
                        )
                      }
                      className="rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] text-rose-700"
                    >
                      สูง +
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {["left", "top", "width", "height"].map((key) => (
                      <label key={key} className="space-y-0.5">
                        <span className="font-medium uppercase text-rose-700/70">
                          {key}
                        </span>
                        <input
                          type="number"
                          step="0.1"
                          value={Number(selectedSlot[key]).toFixed(1)}
                          onChange={(event) =>
                            handleSlotChange({
                              ...selectedSlot,
                              [key]: Number(event.target.value),
                            })
                          }
                          className="w-full rounded-lg border border-rose-200 bg-white px-2 py-1"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-rose-700/70">ยังไม่ได้เลือกช่อง</p>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveSlots}
                  className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  บันทึกตำแหน่ง
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSlots}
                  className="rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700"
                >
                  ดาวน์โหลด JSON
                </button>
                <button
                  type="button"
                  onClick={handleResetSlots}
                  className="rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-text/70"
                >
                  รีเซ็ต
                </button>
              </div>
            </div>
          ) : (
            <label className="flex items-center gap-2 text-sm text-text/80">
              <input
                type="checkbox"
                checked={editOnPreview}
                onChange={(event) => setEditOnPreview(event.target.checked)}
              />
              แก้ข้อความบนพรีวิวได้โดยตรง
            </label>
          )}

          <div className="max-h-[55vh] space-y-4 overflow-y-auto pr-1">
            {fieldGroups.map((group) => (
              <div key={group.title} className="space-y-2">
                <h2 className="text-sm font-bold text-text">{group.title}</h2>
                {group.keys.map(([key, label, multiline]) => (
                  <label key={key} className="block space-y-1">
                    <span className="text-xs font-medium text-text/60">
                      {label}
                    </span>
                    {multiline ? (
                      <textarea
                        rows={4}
                        value={fields[key] || ""}
                        onChange={(event) =>
                          handleFieldChange(key, event.target.value)
                        }
                        className="w-full rounded-xl border border-black/10 bg-background px-3 py-2 text-sm"
                      />
                    ) : (
                      <input
                        type="text"
                        value={fields[key] || ""}
                        onChange={(event) =>
                          handleFieldChange(key, event.target.value)
                        }
                        className="w-full rounded-xl border border-black/10 bg-background px-3 py-2 text-sm"
                      />
                    )}
                  </label>
                ))}
              </div>
            ))}
          </div>

          {selected ? (
            <p className="text-xs text-text/45">
              ดึงข้อมูลเริ่มต้นจาก Character: {selected.label}
            </p>
          ) : null}
        </aside>

        <section className="rounded-3xl bg-[#e8f0f8] p-4 shadow-card sm:p-6">
          <div className="mx-auto w-full max-w-[794px]">
            <KnowledgeSheetPreview
              fields={fields}
              background={template.background}
              layout={layout}
              editable={editOnPreview && !calibrate}
              calibrate={calibrate}
              selectedSlotId={selectedSlotId}
              onSelectSlot={setSelectedSlotId}
              onSlotChange={handleSlotChange}
              onFieldChange={handleFieldChange}
              previewRef={previewRef}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
