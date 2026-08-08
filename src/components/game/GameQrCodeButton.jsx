"use client";

import { useState } from "react";

function getPageUrl(path) {
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}

export default function GameQrCodeButton({
  path = "/game",
  title = "QR Code หน้าเกม",
  description = "สแกนเพื่อเปิดหน้าเล่นเกมบนมือถือหรืออุปกรณ์อื่น",
  downloadName = "qr-game",
  buttonLabel = "QR Code",
  buttonClassName = "rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft disabled:opacity-60",
}) {
  const [showQr, setShowQr] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleGenerateQr() {
    setShowQr(true);
    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const QRCode = (await import("qrcode")).default;
      const url = getPageUrl(path);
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
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyPageUrl() {
    try {
      await navigator.clipboard.writeText(pageUrl || getPageUrl(path));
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
    link.download = `${downloadName}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function handleClose() {
    setShowQr(false);
    setError("");
  }

  return (
    <>
      <button
        type="button"
        onClick={handleGenerateQr}
        disabled={loading}
        className={buttonClassName}
      >
        {loading ? "กำลังสร้าง QR..." : buttonLabel}
      </button>

      {showQr ? (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="game-qr-title"
            className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-card sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="game-qr-title" className="text-xl font-bold text-text">
                  {title}
                </h2>
                <p className="mt-1 text-sm text-text/60">{description}</p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-2xl bg-background px-3 py-1.5 text-sm font-semibold text-text/70"
              >
                ปิด
              </button>
            </div>

            {error ? (
              <p className="mt-4 text-sm text-red-600">{error}</p>
            ) : null}

            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              <div className="flex h-56 w-56 items-center justify-center rounded-2xl border border-secondary bg-background p-3">
                {loading || !qrDataUrl ? (
                  <p className="text-sm text-text/50">กำลังสร้าง...</p>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrDataUrl}
                    alt={title}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-text/55">ลิงก์หน้าเกม</p>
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
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
