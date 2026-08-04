"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";

const ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

const MAX_BYTES = 20 * 1024 * 1024;

function readImageSize(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () =>
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error("อ่านขนาดรูปไม่สำเร็จ"));
    img.src = url;
  });
}

export default function UploadPanel({ imageUrl, fileName, onImageChange, onClear }) {
  const onDrop = useCallback(
    async (accepted, rejected) => {
      if (rejected?.length) {
        const code = rejected[0]?.errors?.[0]?.code;
        if (code === "file-too-large") {
          onImageChange(null, "ไฟล์ใหญ่เกิน 20MB");
          return;
        }
        if (code === "file-invalid-type") {
          onImageChange(null, "รองรับเฉพาะ JPG, PNG, WEBP");
          return;
        }
        onImageChange(null, "อัปโหลดไม่สำเร็จ");
        return;
      }

      const file = accepted[0];
      if (!file) return;

      const url = URL.createObjectURL(file);
      try {
        const size = await readImageSize(url);
        onImageChange(
          {
            url,
            file,
            name: file.name,
            width: size.width,
            height: size.height,
          },
          null,
        );
      } catch {
        URL.revokeObjectURL(url);
        onImageChange(null, "อ่านขนาดรูปไม่สำเร็จ");
      }
    },
    [onImageChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxSize: MAX_BYTES,
    multiple: false,
  });

  return (
    <section className="rounded-3xl bg-white p-5 shadow-card">
      <h2 className="text-base font-bold text-text">1. อัปโหลดรูปภาพ</h2>
      <p className="mt-1 text-xs text-text/55">
        JPG · PNG · WEBP · สูงสุด 20MB · เลือกอัตราส่วน A4 หรือตามรูปได้
      </p>

      {imageUrl ? (
        <div className="mt-4 space-y-3">
          <div className="overflow-hidden rounded-2xl border border-secondary bg-background">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Uploaded puzzle source"
              className="mx-auto max-h-40 object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs text-text/60" title={fileName}>
              {fileName || "รูปที่อัปโหลด"}
            </p>
            <button
              type="button"
              onClick={onClear}
              className="shrink-0 rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700"
            >
              ลบรูป
            </button>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`mt-4 cursor-pointer rounded-2xl border-2 border-dashed px-4 py-10 text-center transition ${
            isDragActive
              ? "border-primary bg-secondary/40"
              : "border-secondary bg-background hover:border-primary/60"
          }`}
        >
          <input {...getInputProps()} />
          <p className="text-sm font-semibold text-text">
            {isDragActive ? "วางไฟล์ที่นี่" : "ลากวางรูป หรือคลิกเพื่อเลือก"}
          </p>
          <p className="mt-1 text-xs text-text/50">
            จากนั้นเลือกอัตราส่วนหน้าในตั้งค่า
          </p>
        </div>
      )}
    </section>
  );
}
