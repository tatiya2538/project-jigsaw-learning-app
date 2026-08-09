"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { getGuessBoardSlideItems } from "../../data/guessBoardData";

import GameQrCodeButton from "../game/GameQrCodeButton";
import { BLOB_BASE } from "../../lib/config";

import styles from "./GuessBoardSlide.module.css";

const SLIDE_TYPE = {
  COVER: "cover",
  RULES: "rules",
  HUB: "hub",
  REVEAL: "reveal",
  CLOSING: "closing",
};

function buildSlides(items) {
  const slides = [{ type: SLIDE_TYPE.COVER }, { type: SLIDE_TYPE.RULES }];

  items.forEach((item, index) => {
    slides.push({ type: SLIDE_TYPE.HUB, item, questionNumber: index + 1 });
    slides.push({ type: SLIDE_TYPE.REVEAL, item });
  });

  slides.push({ type: SLIDE_TYPE.CLOSING });
  return slides;
}

function CoverSlide() {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <h3 className="mb-2 text-[clamp(0.85rem,2vw,1.5rem)] font-semibold tracking-wide text-[#10B981]">
        ศูนย์สื่อการเรียนรู้ดิจิทัลพระพุทธศาสนา
      </h3>
      <h1
        className={`mb-4 text-[clamp(1.75rem,6vw,4.5rem)] font-bold leading-tight ${styles.titleGold}`}
      >
        เกมเปิดแผ่นป้ายทายคุณสมบัติ
      </h1>
      <div className="mb-6 h-[0.3vw] w-[15vw] rounded-full bg-[#F59E0B]" />
      <p className="text-[clamp(1rem,2.5vw,1.75rem)] font-medium text-[#374151]">
        เปิดแผ่นป้ายทีละใบ… ทายบุคคลสำคัญทางพระพุทธศาสนา
      </p>
      <div className="mt-[5vw] text-[clamp(0.75rem,1.5vw,1.125rem)] text-gray-400">
        กดปุ่ม &quot;ถัดไป&quot; หรือลูกศรขวาเพื่อเริ่มเกม
      </div>
    </div>
  );
}

function RulesSlide() {
  const rules = [
    "ครูเปิดแผ่นป้ายคุณสมบัติทีละใบ (มี 5 ใบต่อข้อ)",
    "นักเรียนทายว่าเป็นบุคคลใด",
    "ตอบถูกได้ 1 คะแนน",
    "เปิดแผ่นหมายเลขใดก่อนก็ได้",
    "เมื่อเฉลยแล้วไปข้อถัดไป",
  ];

  return (
    <div className="flex flex-col items-center justify-center">
      <h2
        className={`mb-[3vw] text-[clamp(1.5rem,4.5vw,3.25rem)] font-bold ${styles.titleGold}`}
      >
        กติกาเกม
      </h2>
      <div className="w-[92%] rounded-[2vw] border-l-[0.8vw] border-[#10B981] bg-white p-[clamp(1rem,3vw,2.5rem)] shadow-lg sm:w-[70%]">
        <ul className="list-none space-y-[1.5vw] text-[clamp(0.9rem,2.2vw,1.5rem)] text-[#374151]">
          {rules.map((rule) => (
            <li key={rule} className="flex items-center gap-[1vw]">
              <span className="text-[#F59E0B]">▶</span> {rule}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function HubSlide({ item, questionNumber, openedSet, onToggleClue }) {
  return (
    <div className="flex h-full w-full flex-col overflow-y-auto pt-[4vw]">
      <div className="mb-[3vw] shrink-0 text-center">
        <h2 className="text-[clamp(1.25rem,3.5vw,2.5rem)] font-bold text-[#374151]">
          ทายบุคคลจากคุณสมบัติ{" "}
          <span className="text-[#F59E0B]">(ข้อ {questionNumber})</span>
        </h2>
        <p className="mt-1 text-[clamp(0.7rem,1.5vw,1.125rem)] text-gray-500">
          คลิกที่แผ่นป้ายเพื่อเปิดคุณสมบัติ (เปิดแผ่นใดก่อนก็ได้)
        </p>
      </div>

      <div className="grid w-full grow grid-cols-3 content-center gap-[clamp(0.5rem,1.5vw,1.25rem)] px-[clamp(1rem,5vw,3rem)] sm:grid-cols-5">
        {item.clues.map((clue, clueIndex) => {
          const flipped = openedSet?.has(clueIndex);
          return (
            <div
              key={`${item.id}-${clueIndex}`}
              className={`${styles.flipCardContainer} ${flipped ? styles.flipped : ""}`}
              onClick={() => onToggleClue(item.id, clueIndex)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onToggleClue(item.id, clueIndex);
                }
              }}
            >
              <div className={styles.flipCardInner}>
                <div className={styles.flipCardFront}>
                  <span>{clueIndex + 1}</span>
                </div>
                <div className={styles.flipCardBack}>
                  <p>{clue}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RevealSlide({ item, qrDataUrl }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[clamp(0.75rem,5vw,3rem)] overflow-y-auto px-[clamp(1rem,8vw,4rem)] py-[3vw] sm:flex-row">
      <div className="flex w-full shrink-0 justify-center sm:w-[35%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.name}
          className={`h-auto max-h-[28vh] w-auto max-w-full sm:max-h-[70vh] ${styles.imgFrame}`}
          onError={(event) => {
            event.currentTarget.src =
              "https://placehold.co/400x600/FFFDF7/F59E0B?text=ไม่มีรูปภาพ";
          }}
        />
      </div>
      <div className="flex w-full flex-col justify-center sm:w-[65%]">
        <h4 className="mb-2 text-[clamp(0.85rem,2vw,1.5rem)] font-bold text-[#10B981]">
          เฉลย:
        </h4>
        <h2
          className={`mb-[2vw] text-[clamp(1.5rem,4.5vw,3.25rem)] font-bold leading-tight ${styles.titleGold}`}
        >
          {item.name}
        </h2>
        <div className="rounded-[1.5vw] border border-[#FDE68A] bg-white p-[clamp(0.9rem,2.5vw,2rem)] shadow-md">
          <p className="text-[clamp(0.85rem,2.2vw,1.5rem)] leading-relaxed text-[#374151]">
            {item.summary}
          </p>
        </div>
        <Link
          href={`/${item.slug}`}
          target="_blank"
          rel="noopener"
          className="mt-[1.5vw] flex items-center gap-[1.2vw] no-underline"
        >
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`QR Code - ${item.name}`}
              className="h-[clamp(2.75rem,6vw,4.5rem)] w-[clamp(2.75rem,6vw,4.5rem)] rounded-[0.6vw] border-2 border-[#FDE68A] bg-white p-[0.3vw] shadow-sm"
            />
          ) : (
            <div className="h-[clamp(2.75rem,6vw,4.5rem)] w-[clamp(2.75rem,6vw,4.5rem)] rounded-[0.6vw] border-2 border-[#FDE68A] bg-white" />
          )}
          <span className="text-[clamp(0.7rem,1.4vw,1.05rem)] leading-snug text-gray-500">
            สแกน QR Code
            <br />
            เพื่อดูข้อมูลเพิ่มเติม
          </span>
        </Link>
      </div>
    </div>
  );
}

function ClosingSlide() {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <h1
        className={`mb-[2vw] text-[clamp(1.75rem,6vw,4.5rem)] font-bold ${styles.titleGold}`}
      >
        จบเกม
      </h1>
      <p className="mb-[4vw] text-[clamp(1.1rem,3vw,2rem)] font-medium text-[#374151]">
        ขอขอบคุณที่ร่วมสนุก
      </p>
      <div className="mb-[3vw] h-[0.3vw] w-[10vw] rounded-full bg-[#10B981]" />
      <h3 className="text-[clamp(0.95rem,2.5vw,1.75rem)] font-semibold text-[#10B981]">
        ศูนย์สื่อการเรียนรู้ดิจิทัลพระพุทธศาสนา
      </h3>
    </div>
  );
}

const BACKGROUND_IMAGE_URL = `${BLOB_BASE}/game/background-game.jpg`;

function getFullscreenElement() {
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement ||
    null
  );
}

export default function GuessBoardSlide() {
  const items = useMemo(() => getGuessBoardSlideItems(), []);
  const slides = useMemo(() => buildSlides(items), [items]);

  const pageRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [openedMap, setOpenedMap] = useState({});
  const [qrMap, setQrMap] = useState({});
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(getFullscreenElement()));
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange,
      );
      document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
    };
  }, []);

  async function toggleFullscreen() {
    const node = pageRef.current;
    if (!node) return;

    try {
      if (!getFullscreenElement()) {
        const request =
          node.requestFullscreen ||
          node.webkitRequestFullscreen ||
          node.msRequestFullscreen;
        await request?.call(node);
      } else {
        const exit =
          document.exitFullscreen ||
          document.webkitExitFullscreen ||
          document.msExitFullscreen;
        await exit?.call(document);
      }
    } catch {
      // เบราว์เซอร์บางตัว/บางอุปกรณ์ไม่รองรับ Fullscreen API — ปล่อยผ่านเงียบๆ
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function generateQrCodes() {
      try {
        const QRCode = (await import("qrcode")).default;
        const origin =
          typeof window !== "undefined" ? window.location.origin : "";

        const entries = await Promise.all(
          items.map(async (item) => {
            const dataUrl = await QRCode.toDataURL(`${origin}/${item.slug}`, {
              width: 256,
              margin: 1,
              errorCorrectionLevel: "M",
              color: { dark: "#374151", light: "#ffffff" },
            });
            return [item.slug, dataUrl];
          }),
        );

        if (!cancelled) {
          setQrMap(Object.fromEntries(entries));
        }
      } catch {
        // ไม่บล็อกเกมถ้าสร้าง QR ไม่สำเร็จ — ยังกดลิงก์ไปหน้าเนื้อหาได้ตามปกติ
      }
    }

    generateQrCodes();

    return () => {
      cancelled = true;
    };
  }, [items]);

  const activeSlide = slides[currentSlide];
  const isHubSlide = activeSlide?.type === SLIDE_TYPE.HUB;
  const hubOpenedSet = isHubSlide
    ? openedMap[activeSlide.item.id] || new Set()
    : null;
  const hubAllOpened = isHubSlide
    ? hubOpenedSet.size >= activeSlide.item.clues.length
    : false;

  /** ปุ่ม/คีย์ "ถัดไป" — ถ้ายังเปิดป้ายไม่ครบ ให้เปิดใบถัดไปตามลำดับก่อน แล้วค่อยไปสไลด์ถัดไป */
  function goNext() {
    if (isHubSlide && !hubAllOpened) {
      const totalClues = activeSlide.item.clues.length;
      let nextIndex = 0;
      while (hubOpenedSet.has(nextIndex) && nextIndex < totalClues) {
        nextIndex += 1;
      }
      openClue(activeSlide.item.id, nextIndex);
      return;
    }

    setCurrentSlide((prev) => Math.min(prev + 1, slides.length - 1));
  }

  function goPrev() {
    setCurrentSlide((prev) => Math.max(prev - 1, 0));
  }

  function openClue(itemId, clueIndex) {
    setOpenedMap((prev) => {
      const nextSet = new Set(prev[itemId] || []);
      nextSet.add(clueIndex);
      return { ...prev, [itemId]: nextSet };
    });
  }

  function openAllClues() {
    if (!isHubSlide) return;
    const totalClues = activeSlide.item.clues.length;
    setOpenedMap((prev) => ({
      ...prev,
      [activeSlide.item.id]: new Set(
        Array.from({ length: totalClues }, (_, index) => index),
      ),
    }));
  }

  /** ข้ามไปสไลด์เฉลยของข้อนี้ทันที ไม่ต้องรอเปิดป้ายครบ */
  function revealAnswer() {
    if (!isHubSlide) return;
    setCurrentSlide((prev) => Math.min(prev + 1, slides.length - 1));
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        goPrev();
      } else if (event.key === "f" || event.key === "F") {
        toggleFullscreen();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // goNext/goPrev/toggleFullscreen are re-created every render (not memoized),
    // so listing them here re-subscribes each render — needed so the handler
    // always sees the latest currentSlide/openedMap instead of a stale closure.
  }, [goNext, goPrev, toggleFullscreen]);

  function toggleClue(itemId, clueIndex) {
    setOpenedMap((prev) => {
      const nextSet = new Set(prev[itemId] || []);
      if (nextSet.has(clueIndex)) {
        nextSet.delete(clueIndex);
      } else {
        nextSet.add(clueIndex);
      }
      return { ...prev, [itemId]: nextSet };
    });
  }

  return (
    <div ref={pageRef} className={styles.page}>
      <div className={styles.topBar}>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            className="rounded-2xl bg-white/90 px-4 py-2 text-sm font-semibold text-text shadow-soft backdrop-blur-md"
          >
            ← หน้าแรก
          </Link>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="rounded-2xl bg-white/90 px-4 py-2 text-sm font-semibold text-amber-700 shadow-soft backdrop-blur-md"
          >
            {isFullscreen ? "ออกจากเต็มจอ ✕" : "เต็มจอ ⛶"}
          </button>
        </div>
        <GameQrCodeButton
          path="/guess-board-slide"
          title="QR Code เกมเปิดแผ่นป้ายทายคุณสมบัติ"
          description="ให้นักเรียนสแกนเพื่อเปิดหน้าเกมบนมือถือ"
          downloadName="qr-guess-board-slide"
          buttonClassName="rounded-2xl bg-white/90 px-4 py-2 text-sm font-semibold text-amber-700 shadow-soft backdrop-blur-md disabled:opacity-60"
        />
      </div>

      <div
        className={styles.presentationContainer}
        style={{ backgroundImage: `url(${BACKGROUND_IMAGE_URL})` }}
      >
        <div
          className={styles.bgOrnament}
          style={{ width: "120vw", height: "120vw", top: "-60vw", left: "-10vw" }}
        />
        <div
          className={styles.bgOrnament}
          style={{ width: "80vw", height: "80vw", bottom: "-40vw", right: "-20vw" }}
        />

        <div className={styles.slidesContainer}>
          {slides.map((slide, index) => {
            const isActive = index === currentSlide;
            const slideClassName = `${styles.slide} ${isActive ? styles.slideActive : ""}`;

            switch (slide.type) {
              case SLIDE_TYPE.COVER:
                return (
                  <div key="cover" className={slideClassName}>
                    <CoverSlide />
                  </div>
                );
              case SLIDE_TYPE.RULES:
                return (
                  <div key="rules" className={slideClassName}>
                    <RulesSlide />
                  </div>
                );
              case SLIDE_TYPE.HUB:
                return (
                  <div key={`hub-${slide.item.id}`} className={slideClassName}>
                    <HubSlide
                      item={slide.item}
                      questionNumber={slide.questionNumber}
                      openedSet={openedMap[slide.item.id]}
                      onToggleClue={toggleClue}
                    />
                  </div>
                );
              case SLIDE_TYPE.REVEAL:
                return (
                  <div key={`reveal-${slide.item.id}`} className={slideClassName}>
                    <RevealSlide
                      item={slide.item}
                      qrDataUrl={qrMap[slide.item.slug]}
                    />
                  </div>
                );
              case SLIDE_TYPE.CLOSING:
                return (
                  <div key="closing" className={slideClassName}>
                    <ClosingSlide />
                  </div>
                );
              default:
                return null;
            }
          })}
        </div>

        <div className={styles.controls}>
          {isHubSlide ? (
            <>
              <button
                type="button"
                className={styles.actionBtn}
                onClick={openAllClues}
                disabled={hubAllOpened}
              >
                🗂️ เปิดทุกแผ่น
              </button>
              <button
                type="button"
                className={styles.actionBtn}
                onClick={revealAnswer}
              >
                ✅ เฉลย
              </button>
            </>
          ) : null}
          <button
            type="button"
            className={styles.navBtn}
            onClick={goPrev}
            disabled={currentSlide === 0}
          >
            ← ก่อนหน้า
          </button>
          <button
            type="button"
            className={styles.navBtn}
            onClick={goNext}
            disabled={currentSlide === slides.length - 1}
          >
            {isHubSlide && !hubAllOpened ? "เปิดใบถัดไป →" : "ถัดไป →"}
          </button>
        </div>
      </div>
    </div>
  );
}
