"use client";

import Link from "next/link";
import { useState } from "react";

import { SECTION_LABELS, normalizeSections } from "../../lib/sections";
import { buildTtsMeta, isTtsUpToDate } from "../../lib/tts-shared";

function Section({ title, children }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
      <h2 className="text-xl font-bold text-text">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <label className="block text-sm font-medium text-text">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  );
}

const inputClass =
  "w-full rounded-2xl border border-secondary bg-background px-4 py-3 text-base text-text outline-none focus:ring-2 focus:ring-primary/40";

function getCharacterPageUrl(slug) {
  if (typeof window === "undefined") return `/${slug}`;
  return `${window.location.origin}/${slug}`;
}

export default function AdminEditor({ slug, initialData }) {
  const [data, setData] = useState({
    ...initialData,
    sections: normalizeSections(initialData.sections),
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [generatingTts, setGeneratingTts] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pageUrl, setPageUrl] = useState(`/${slug}`);

  const ttsReady = isTtsUpToDate(
    data.biography?.paragraphs || [],
    data.audio?.tts,
  );

  function updateField(path, value) {
    setData((prev) => {
      const next = structuredClone(prev);
      const keys = path.split(".");
      let cursor = next;

      for (let i = 0; i < keys.length - 1; i += 1) {
        cursor = cursor[keys[i]];
      }

      cursor[keys[keys.length - 1]] = value;
      return next;
    });
  }

  function toggleSection(key) {
    setData((prev) => ({
      ...prev,
      sections: {
        ...normalizeSections(prev.sections),
        [key]: !normalizeSections(prev.sections)[key],
      },
    }));
  }

  async function saveContent(payload) {
    const response = await fetch(`/api/admin/content/${slug}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.error || "บันทึกไม่สำเร็จ");
    }

    return result;
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await saveContent(data);
      setMessage("บันทึกสำเร็จแล้ว — ลองรีเฟรชหน้าบัตรได้เลย");
    } catch (err) {
      setError(err.message || "เกิดข้อผิดพลาดขณะบันทึก");
    } finally {
      setSaving(false);
    }
  }

  async function handleGenerateTts() {
    setGeneratingTts(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paragraphs: data.biography?.paragraphs || [],
        }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "สร้างเสียงไม่สำเร็จ");
      }

      const ttsMeta = buildTtsMeta(result, data.biography?.paragraphs || []);
      const nextData = structuredClone(data);
      nextData.audio = {
        ...(nextData.audio || {}),
        tts: ttsMeta,
      };

      setData(nextData);
      await saveContent(nextData);

      setMessage(
        result.cached
          ? "ใช้เสียงจาก cache แล้ว และบันทึกลงเนื้อหาแล้ว"
          : "สร้างเสียงใหม่สำเร็จ และบันทึกลงเนื้อหาแล้ว",
      );
    } catch (err) {
      setError(err.message || "สร้างเสียงไม่สำเร็จ");
    } finally {
      setGeneratingTts(false);
    }
  }

  async function handleGenerateQr() {
    setShowQr(true);
    setQrLoading(true);
    setError("");
    setCopied(false);

    try {
      const QRCode = (await import("qrcode")).default;
      const url = getCharacterPageUrl(slug);
      setPageUrl(url);
      const dataUrl = await QRCode.toDataURL(url, {
        width: 512,
        margin: 2,
        errorCorrectionLevel: "M",
        color: {
          dark: "#374151",
          light: "#ffffff",
        },
      });
      setQrDataUrl(dataUrl);
    } catch (err) {
      setError(err.message || "สร้าง QR Code ไม่สำเร็จ");
      setShowQr(false);
    } finally {
      setQrLoading(false);
    }
  }

  async function handleCopyPageUrl() {
    try {
      await navigator.clipboard.writeText(getCharacterPageUrl(slug));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("คัดลอกลิงก์ไม่สำเร็จ");
    }
  }

  function handleDownloadQr() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `qr-${slug}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-3xl space-y-5 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin" className="text-sm font-semibold text-accent">
            ← กลับรายการ
          </Link>
          <Link
            href="/"
            className="ml-3 text-sm font-semibold text-text/60 hover:text-text"
          >
            หน้าแรก
          </Link>
          <Link
            href={`/${slug}`}
            target="_blank"
            rel="noreferrer"
            className="ml-3 text-sm font-semibold text-text/60 hover:text-text"
          >
            ดูหน้าบัตร
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-text">แก้ไข: {slug}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleGenerateQr}
            disabled={qrLoading}
            className="rounded-2xl border border-accent/30 bg-accent px-5 py-3 text-sm font-bold text-white shadow-soft disabled:opacity-60"
          >
            {qrLoading ? "กำลังสร้าง QR..." : "สร้าง QR Code"}
          </button>
          <button
            type="submit"
            disabled={saving || generatingTts}
            className="rounded-2xl bg-gradient-to-r from-primary to-amber-500 px-5 py-3 text-sm font-bold text-white shadow-soft disabled:opacity-60"
          >
            {saving ? "กำลังบันทึก..." : "บันทึกเนื้อหา"}
          </button>
        </div>
      </div>

      {showQr ? (
        <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-text">QR Code หน้าบุคคล</h2>
              <p className="mt-1 text-sm text-text/60">
                สแกนเพื่อเปิดหน้า <span className="font-semibold">/{slug}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowQr(false)}
              className="rounded-2xl bg-background px-3 py-1.5 text-sm font-semibold text-text/70"
            >
              ปิด
            </button>
          </div>

          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="flex h-56 w-56 items-center justify-center rounded-2xl border border-secondary bg-background p-3">
              {qrLoading || !qrDataUrl ? (
                <p className="text-sm text-text/50">กำลังสร้าง...</p>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`QR Code สำหรับ ${slug}`}
                  className="h-full w-full object-contain"
                />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              <div>
                <p className="text-xs font-semibold text-text/55">ลิงก์หน้าบุคคล</p>
                <p className="mt-1 break-all rounded-2xl bg-background px-3 py-2 text-sm text-text">
                  {pageUrl}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyPageUrl}
                  className="rounded-2xl border border-secondary bg-background px-4 py-2 text-sm font-semibold text-text"
                >
                  {copied ? "คัดลอกแล้ว" : "คัดลอกลิงก์"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  disabled={!qrDataUrl}
                  className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  ดาวน์โหลด PNG
                </button>
                <Link
                  href={`/${slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent"
                >
                  เปิดหน้า
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {message ? (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-700">
          {error}
        </p>
      ) : null}

      <Section title="แสดง / ซ่อนส่วนต่าง ๆ">
        <div className="grid gap-3 sm:grid-cols-2">
          {SECTION_LABELS.map((item) => {
            const enabled = data.sections?.[item.key] !== false;

            return (
              <label
                key={item.key}
                className={`flex cursor-pointer items-center justify-between rounded-2xl border-2 px-4 py-3 transition ${
                  enabled
                    ? "border-accent/40 bg-emerald-50"
                    : "border-transparent bg-background"
                }`}
              >
                <span className="text-sm font-medium text-text">{item.label}</span>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => toggleSection(item.key)}
                  className="h-5 w-5 accent-primary"
                />
              </label>
            );
          })}
        </div>
        <p className="text-xs text-text/55">
          ปิดส่วนใดส่วนหนึ่งแล้ว ส่วนนั้นจะไม่แสดงในหน้าบัตรของนักเรียน
        </p>
      </Section>

      <Section title="ข้อมูลหลัก">
        <Field label="ชื่อ">
          <input
            className={inputClass}
            value={data.name}
            onChange={(e) => updateField("name", e.target.value)}
          />
        </Field>
        <Field label="คำโปรยสั้น">
          <input
            className={inputClass}
            value={data.shortTitle}
            onChange={(e) => updateField("shortTitle", e.target.value)}
          />
        </Field>
        <Field label="บทนำ Hero">
          <textarea
            className={inputClass}
            rows={3}
            value={data.heroIntro}
            onChange={(e) => updateField("heroIntro", e.target.value)}
          />
        </Field>
      </Section>

      <Section title="ชีวประวัติ (ย่อหน้า)">
        {data.biography.paragraphs.map((paragraph, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-text">
                ย่อหน้า {index + 1}
              </p>
              {data.biography.paragraphs.length > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    const paragraphs = data.biography.paragraphs.filter(
                      (_, i) => i !== index,
                    );
                    updateField("biography.paragraphs", paragraphs);
                  }}
                  className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700"
                >
                  ลบ
                </button>
              ) : null}
            </div>
            <textarea
              className={inputClass}
              rows={3}
              value={paragraph}
              onChange={(e) => {
                const paragraphs = [...data.biography.paragraphs];
                paragraphs[index] = e.target.value;
                updateField("biography.paragraphs", paragraphs);
              }}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => {
            updateField("biography.paragraphs", [
              ...data.biography.paragraphs,
              "",
            ]);
          }}
          className="rounded-2xl border border-dashed border-primary/40 bg-primary/5 px-4 py-3 text-sm font-semibold text-primary"
        >
          + เพิ่มย่อหน้า
        </button>
      </Section>

      <Section title="เสียง TTS จากชีวประวัติ">
        <p className="text-sm text-text/70">
          ใช้กับตัวละครที่ยังไม่มีไฟล์เสียง (.wav) — แอดมินกดสร้างครั้งเดียว
          นักเรียนจะได้กดฟังอย่างเดียว
        </p>
        <div
          className={`rounded-2xl px-4 py-3 text-sm ${
            ttsReady
              ? "bg-emerald-50 text-emerald-800"
              : "bg-amber-50 text-amber-900"
          }`}
        >
          {ttsReady
            ? "เสียงตรงกับชีวประวัติปัจจุบันแล้ว"
            : data.audio?.tts?.url
              ? "ชีวประวัติเปลี่ยนแล้ว — ควรสร้างเสียงใหม่"
              : "ยังไม่มีไฟล์เสียง TTS"}
        </div>
        {data.audio?.tts?.url ? (
          <div className="space-y-2 text-xs text-text/55">
            <p>เสียง: {data.audio.tts.voiceLabel || "Premwadee"}</p>
            <p>
              สร้างเมื่อ:{" "}
              {data.audio.tts.generatedAt
                ? new Date(data.audio.tts.generatedAt).toLocaleString("th-TH")
                : "-"}
            </p>
            <a
              href={data.audio.tts.url}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-accent underline"
            >
              เปิดไฟล์เสียง
            </a>
            {ttsReady ? (
              <audio controls className="mt-2 w-full" src={data.audio.tts.url}>
                <track kind="captions" />
              </audio>
            ) : null}
          </div>
        ) : null}
        <button
          type="button"
          onClick={handleGenerateTts}
          disabled={generatingTts || saving}
          className="rounded-2xl bg-gradient-to-r from-accent to-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-soft disabled:opacity-60"
        >
          {generatingTts
            ? "กำลังสร้างเสียง... (อาจใช้เวลา 10–30 วินาที)"
            : ttsReady
              ? "สร้างเสียงอีกครั้ง"
              : "สร้างเสียงจากชีวประวัติ"}
        </button>
      </Section>

      <Section title="เหตุการณ์สำคัญ">
        {data.timeline.map((event, index) => (
          <div key={event.id || index} className="rounded-2xl bg-background p-4">
            <p className="mb-3 text-sm font-semibold text-primary">
              เหตุการณ์ {index + 1}
            </p>
            <Field label="หัวข้อเหตุการณ์">
              <input
                className={inputClass}
                value={event.title}
                onChange={(e) => {
                  const timeline = structuredClone(data.timeline);
                  timeline[index].title = e.target.value;
                  updateField("timeline", timeline);
                }}
              />
            </Field>
            <div className="mt-3">
              <Field label="รายละเอียด">
                <textarea
                  className={inputClass}
                  rows={3}
                  value={event.description}
                  onChange={(e) => {
                    const timeline = structuredClone(data.timeline);
                    timeline[index].description = e.target.value;
                    updateField("timeline", timeline);
                  }}
                />
              </Field>
            </div>
          </div>
        ))}
      </Section>

      <Section title="คุณธรรม">
        {data.virtues.map((virtue, index) => (
          <div key={virtue.id || index} className="rounded-2xl bg-background p-4">
            <p className="mb-3 text-sm font-semibold text-primary">
              คุณธรรม {index + 1}
            </p>
            <div className="grid gap-3 sm:grid-cols-[100px_1fr]">
              <Field label="อีโมจิ">
                <input
                  className={inputClass}
                  value={virtue.emoji}
                  onChange={(e) => {
                    const virtues = structuredClone(data.virtues);
                    virtues[index].emoji = e.target.value;
                    updateField("virtues", virtues);
                  }}
                />
              </Field>
              <Field label="ชื่อคุณธรรม">
                <input
                  className={inputClass}
                  value={virtue.title}
                  onChange={(e) => {
                    const virtues = structuredClone(data.virtues);
                    virtues[index].title = e.target.value;
                    updateField("virtues", virtues);
                  }}
                />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="คำอธิบาย">
                <textarea
                  className={inputClass}
                  rows={2}
                  value={virtue.description}
                  onChange={(e) => {
                    const virtues = structuredClone(data.virtues);
                    virtues[index].description = e.target.value;
                    updateField("virtues", virtues);
                  }}
                />
              </Field>
            </div>
          </div>
        ))}
      </Section>

      <Section title="ข้อคิดในชีวิตประจำวัน">
        <Field label="คำคม">
          <textarea
            className={inputClass}
            rows={3}
            value={data.lifeLesson.quote}
            onChange={(e) => updateField("lifeLesson.quote", e.target.value)}
          />
        </Field>
        <Field label="คำอธิบายเพิ่ม">
          <textarea
            className={inputClass}
            rows={3}
            value={data.lifeLesson.note}
            onChange={(e) => updateField("lifeLesson.note", e.target.value)}
          />
        </Field>
      </Section>

      <Section title="คำถามชวนคิด">
        {data.discussions.map((item, index) => (
          <Field key={item.id || index} label={`คำถาม ${index + 1}`}>
            <textarea
              className={inputClass}
              rows={3}
              value={item.question}
              onChange={(e) => {
                const discussions = structuredClone(data.discussions);
                discussions[index].question = e.target.value;
                updateField("discussions", discussions);
              }}
            />
          </Field>
        ))}
      </Section>

      <Section title="ข้อมูลเสียง (ข้อความ)">
        <Field label="ชื่อเรื่องเสียง">
          <input
            className={inputClass}
            value={data.audio.title}
            onChange={(e) => updateField("audio.title", e.target.value)}
          />
        </Field>
        <Field label="คำบรรยายเสียง">
          <input
            className={inputClass}
            value={data.audio.subtitle}
            onChange={(e) => updateField("audio.subtitle", e.target.value)}
          />
        </Field>
        <Field label="ระยะเวลา (เช่น 01:33)">
          <input
            className={inputClass}
            value={data.audio.duration}
            onChange={(e) => updateField("audio.duration", e.target.value)}
          />
        </Field>
      </Section>

      <Section title="แบบทดสอบ">
        {data.quiz.map((quiz, index) => (
          <div key={quiz.id || index} className="rounded-2xl bg-background p-4">
            <p className="mb-3 text-sm font-semibold text-primary">
              ข้อ {index + 1}
            </p>
            <Field label="คำถาม">
              <textarea
                className={inputClass}
                rows={2}
                value={quiz.question}
                onChange={(e) => {
                  const nextQuiz = structuredClone(data.quiz);
                  nextQuiz[index].question = e.target.value;
                  updateField("quiz", nextQuiz);
                }}
              />
            </Field>
            <div className="mt-3 space-y-2">
              {quiz.options.map((option, optionIndex) => (
                <Field key={optionIndex} label={`ตัวเลือก ${optionIndex + 1}`}>
                  <input
                    className={inputClass}
                    value={option}
                    onChange={(e) => {
                      const nextQuiz = structuredClone(data.quiz);
                      nextQuiz[index].options[optionIndex] = e.target.value;
                      updateField("quiz", nextQuiz);
                    }}
                  />
                </Field>
              ))}
            </div>
            <div className="mt-3">
              <Field label="คำตอบที่ถูก (เลขลำดับ 0-3)">
                <input
                  type="number"
                  min="0"
                  max="3"
                  className={inputClass}
                  value={quiz.correctIndex}
                  onChange={(e) => {
                    const nextQuiz = structuredClone(data.quiz);
                    nextQuiz[index].correctIndex = Number(e.target.value);
                    updateField("quiz", nextQuiz);
                  }}
                />
              </Field>
            </div>
          </div>
        ))}
      </Section>

      <button
        type="submit"
        disabled={saving || generatingTts}
        className="w-full rounded-2xl bg-gradient-to-r from-primary to-amber-500 px-5 py-3 text-base font-bold text-white shadow-soft disabled:opacity-60"
      >
        {saving ? "กำลังบันทึก..." : "บันทึกเนื้อหา"}
      </button>
    </form>
  );
}
