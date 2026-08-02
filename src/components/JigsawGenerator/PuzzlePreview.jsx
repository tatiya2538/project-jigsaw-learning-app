"use client";

import { forwardRef, useEffect, useRef, useState } from "react";

import { A4_PORTRAIT } from "../../lib/jigsaw/templates";

import PuzzleCanvas from "./PuzzleCanvas";

const PuzzlePreview = forwardRef(function PuzzlePreview(
  { imageUrl, puzzle, settings },
  ref,
) {
  const { width, height } = A4_PORTRAIT;
  const shellRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell || typeof ResizeObserver === "undefined") return undefined;

    const update = () => {
      const available = shell.clientWidth;
      setScale(available > 0 ? Math.min(1, available / width) : 1);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(shell);
    return () => observer.disconnect();
  }, [width]);

  return (
    <section className="rounded-3xl bg-white p-5 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-text">พรีวิว A4</h2>
          <p className="mt-0.5 text-xs text-text/55">
            แนวตั้ง · อัปเดตทันทีเมื่อเปลี่ยนการตั้งค่า
          </p>
        </div>
        <span className="rounded-full bg-secondary/60 px-3 py-1 text-[11px] font-semibold text-text/70">
          210 × 297 mm
        </span>
      </div>

      <div
        ref={shellRef}
        className="mt-4 flex justify-center overflow-hidden rounded-2xl bg-neutral-200/70 p-4"
      >
        <div
          style={{
            width: width * scale,
            height: height * scale,
          }}
        >
          <div
            ref={ref}
            className="relative overflow-hidden bg-white shadow-lg origin-top-left"
            style={{
              width,
              height,
              transform: `scale(${scale})`,
            }}
          >
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt="Puzzle preview"
                className={`absolute inset-0 h-full w-full ${
                  settings?.imageFit === "cover"
                    ? "object-cover"
                    : "object-contain"
                }`}
                draggable={false}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-secondary/30 to-background">
                <p className="max-w-[14rem] text-center text-sm text-text/50">
                  อัปโหลดรูปเพื่อดูพรีวิวจิ๊กซอว์บนหน้า A4
                </p>
              </div>
            )}

            {imageUrl && puzzle ? (
              <PuzzleCanvas
                puzzle={puzzle}
                settings={settings}
                width={width}
                height={height}
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
});

export default PuzzlePreview;
