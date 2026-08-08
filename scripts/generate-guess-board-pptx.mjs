import { readFileSync } from "fs";
import { mkdir } from "fs/promises";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const PptxGenJS = require("pptxgenjs");
const QRCode = require("qrcode");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { guessBoardQuestions, CLUES_PER_QUESTION, POINTS_PER_CORRECT } =
  await import("../src/data/guessBoardData.js");
const { SITE_NAME } = await import("../src/lib/config.js");

/**
 * จำนวนข้อที่จะสร้าง (ค่าเริ่มต้น 7 = ครบ 1 รอบของบุคคลทั้งหมด)
 * ใช้ได้ผ่าน: node scripts/generate-guess-board-pptx.mjs --count=20
 */
const countArg = process.argv
  .find((arg) => arg.startsWith("--count="))
  ?.split("=")[1];
const QUESTION_COUNT = Math.max(
  1,
  Math.min(
    guessBoardQuestions.length,
    Number.parseInt(countArg ?? "7", 10) || 7,
  ),
);
const questions = guessBoardQuestions.slice(0, QUESTION_COUNT);

const SITE_ORIGIN =
  process.env.GUESS_BOARD_SITE_ORIGIN ||
  "https://project-jigsaw-learning-app.vercel.app";

const photosDir = path.join(__dirname, "../public/game/guess-board-photos");
const outputDir = path.join(__dirname, "../public/game");
const outputFile = path.join(outputDir, "guess-board-slide.pptx");

const FONT = "Sarabun";
const W = 13.333;
const H = 7.5;

const C = {
  cream: "FFFDF7",
  creamCard: "FDF3D7",
  gold: "F59E0B",
  yellow: "FDE68A",
  mint: "10B981",
  gray: "374151",
  muted: "9CA3AF",
  white: "FFFFFF",
};

/** hub + 5 การ์ดคุณสมบัติ + เฉลย */
const SLIDES_PER_QUESTION = 1 + CLUES_PER_QUESTION + 1;
const TITLE_SLIDE = 1;
const RULES_SLIDE = 2;

function hubSlide(questionIndex) {
  return RULES_SLIDE + 1 + questionIndex * SLIDES_PER_QUESTION;
}
function cardSlide(questionIndex, cardIndex) {
  return hubSlide(questionIndex) + 1 + cardIndex;
}
function revealSlide(questionIndex) {
  return hubSlide(questionIndex) + 1 + CLUES_PER_QUESTION;
}

function imageDataUri(slug) {
  const file = path.join(photosDir, `${slug}.jpg`);
  const buf = readFileSync(file);
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

async function qrDataUri(url) {
  const buf = await QRCode.toBuffer(url, {
    width: 320,
    margin: 1,
    color: { dark: "#111827", light: "#FFFFFFFF" },
  });
  return `data:image/png;base64,${buf.toString("base64")}`;
}

/** ปุ่มโค้งมนพร้อมลิงก์ไปสไลด์อื่น (ถ้ามี slideTo) — วางฟังก์ชันนี้ที่เดียว
 * เพื่อไม่ให้เกิดบัค "ปุ่มไม่มีลิงก์" ซ้ำอีก ทุกปุ่มที่เรียกผ่านนี้จะมี hyperlink แนบมาด้วยเสมอ
 * ถ้าผู้เรียกส่ง slideTo มา
 */
function addButton(
  slide,
  pptx,
  { x, y, w, h, label, fill, textColor, border, slideTo, tooltip, fontSize },
) {
  const link = slideTo
    ? { hyperlink: { slide: slideTo, tooltip: tooltip || label } }
    : {};
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    fill: { color: fill },
    line: border ? { color: border, width: 1 } : undefined,
    rectRadius: 0.1,
    ...link,
  });
  slide.addText(label, {
    x,
    y,
    w,
    h,
    fontSize: fontSize || 13,
    bold: true,
    color: textColor || C.gray,
    align: "center",
    valign: "middle",
    fontFace: FONT,
    ...link,
  });
}

function addBackground(slide) {
  slide.background = { color: C.cream };
}

async function buildPresentation() {
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "WIDE", width: W, height: H });
  pptx.layout = "WIDE";
  pptx.author = SITE_NAME;
  pptx.title = "เกมเปิดแผ่นป้ายทายคุณสมบัติ";

  const endingSlide = hubSlide(questions.length);

  // Pre-render QR codes (one fetch per unique slug, reused across repeated questions)
  const qrCache = new Map();
  async function getQr(question) {
    if (!qrCache.has(question.slug)) {
      const url = `${SITE_ORIGIN}/${question.slug}`;
      qrCache.set(question.slug, await qrDataUri(url));
    }
    return qrCache.get(question.slug);
  }
  const photoCache = new Map();
  function getPhoto(question) {
    if (!photoCache.has(question.slug)) {
      photoCache.set(question.slug, imageDataUri(question.slug));
    }
    return photoCache.get(question.slug);
  }

  // —— 1. Title ——
  {
    const slide = pptx.addSlide();
    addBackground(slide);
    slide.addText(SITE_NAME, {
      x: 0.6,
      y: 0.4,
      w: 12.1,
      h: 0.4,
      fontSize: 14,
      bold: true,
      color: C.mint,
      align: "center",
      fontFace: FONT,
    });
    slide.addText("เกมเปิดแผ่นป้ายทายคุณสมบัติ", {
      x: 0.6,
      y: 2.5,
      w: 12.1,
      h: 1.0,
      fontSize: 40,
      bold: true,
      color: C.gold,
      align: "center",
      fontFace: FONT,
    });
    slide.addText(
      "เปิดแผ่นป้ายทีละใบ… ทายบุคคลสำคัญทางพระพุทธศาสนา",
      {
        x: 0.6,
        y: 3.7,
        w: 12.1,
        h: 0.5,
        fontSize: 20,
        color: C.gray,
        align: "center",
        fontFace: FONT,
      },
    );
    slide.addText(
      "คลิกแผ่นป้ายเพื่อดูคุณสมบัติ  •  ใช้ปุ่มนำทางเพื่อเล่นต่อ",
      {
        x: 0.6,
        y: 4.3,
        w: 12.1,
        h: 0.4,
        fontSize: 13,
        italic: true,
        color: C.muted,
        align: "center",
        fontFace: FONT,
      },
    );
    addButton(slide, pptx, {
      x: 5.17,
      y: 5.1,
      w: 3.0,
      h: 0.55,
      label: "เริ่มเกม →",
      fill: C.gold,
      textColor: C.white,
      slideTo: RULES_SLIDE,
    });
  }

  // —— 2. Rules ——
  {
    const slide = pptx.addSlide();
    addBackground(slide);
    slide.addText("กติกาเกม", {
      x: 0.6,
      y: 0.5,
      w: 12.1,
      h: 0.6,
      fontSize: 28,
      bold: true,
      color: C.gold,
      fontFace: FONT,
    });
    const rules = [
      "▶  ครูเปิดแผ่นป้ายคุณสมบัติทีละใบ (มี 5 ใบต่อข้อ)",
      "▶  นักเรียนทายว่าเป็นบุคคลใด",
      `▶  ตอบถูกได้ ${POINTS_PER_CORRECT} คะแนน`,
      "▶  เปิดแผ่นหมายเลขใดก่อนก็ได้",
      "▶  เมื่อเฉลยแล้วไปข้อถัดไป",
    ];
    slide.addText(rules.join("\n"), {
      x: 1.2,
      y: 1.5,
      w: 10.9,
      h: 3.4,
      fontSize: 20,
      color: C.gray,
      fontFace: FONT,
      lineSpacingMultiple: 1.6,
    });
    addButton(slide, pptx, {
      x: 5.17,
      y: 5.9,
      w: 3.0,
      h: 0.55,
      label: "เริ่มเกม →",
      fill: C.gold,
      textColor: C.white,
      slideTo: hubSlide(0),
    });
  }

  for (let qi = 0; qi < questions.length; qi += 1) {
    const question = questions[qi];
    const qLabel = `ข้อที่ ${qi + 1} / ${questions.length}`;
    const isLast = qi === questions.length - 1;
    const nextSlide = isLast ? endingSlide : hubSlide(qi + 1);

    // —— Hub: all closed ——
    {
      const slide = pptx.addSlide();
      addBackground(slide);
      slide.addText(`ทายบุคคลจากคุณสมบัติ  (${qLabel})`, {
        x: 0.5,
        y: 0.35,
        w: 12.3,
        h: 0.5,
        fontSize: 22,
        bold: true,
        color: C.gray,
        align: "center",
        fontFace: FONT,
      });
      slide.addText("คลิกที่แผ่นป้ายเพื่อเปิดคุณสมบัติ (เปิดแผ่นใดก่อนก็ได้)", {
        x: 0.5,
        y: 0.9,
        w: 12.3,
        h: 0.4,
        fontSize: 13,
        color: C.muted,
        align: "center",
        fontFace: FONT,
      });

      const cardW = 2.1;
      const gap = 0.28;
      const totalW =
        CLUES_PER_QUESTION * cardW + (CLUES_PER_QUESTION - 1) * gap;
      const startX = (W - totalW) / 2;
      const y = 2.0;
      for (let c = 0; c < CLUES_PER_QUESTION; c += 1) {
        const x = startX + c * (cardW + gap);
        addButton(slide, pptx, {
          x,
          y,
          w: cardW,
          h: 3.2,
          label: `${c + 1}\n\nเปิดแผ่นป้าย`,
          fill: C.creamCard,
          textColor: C.gray,
          border: C.yellow,
          fontSize: 16,
          slideTo: cardSlide(qi, c),
        });
      }
    }

    // —— Single card open ——
    for (let c = 0; c < CLUES_PER_QUESTION; c += 1) {
      const slide = pptx.addSlide();
      addBackground(slide);
      slide.addText(`คุณสมบัติ  (${qLabel})`, {
        x: 0.5,
        y: 0.35,
        w: 12.3,
        h: 0.5,
        fontSize: 22,
        bold: true,
        color: C.gray,
        align: "center",
        fontFace: FONT,
      });
      slide.addText(`แผ่นป้ายที่ ${c + 1}`, {
        x: 1.5,
        y: 1.4,
        w: 10.3,
        h: 0.4,
        fontSize: 16,
        bold: true,
        color: C.mint,
        align: "center",
        fontFace: FONT,
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 1.8,
        y: 2.0,
        w: 9.7,
        h: 2.2,
        fill: { color: C.creamCard },
        line: { color: C.yellow, width: 1.5 },
        rectRadius: 0.15,
      });
      slide.addText(question.clues[c], {
        x: 2.1,
        y: 2.0,
        w: 9.1,
        h: 2.2,
        fontSize: 26,
        bold: true,
        color: C.gray,
        align: "center",
        valign: "middle",
        fontFace: FONT,
      });
      slide.addText("ลองทายบุคคลจากคุณสมบัตินี้", {
        x: 1.8,
        y: 4.35,
        w: 9.7,
        h: 0.4,
        fontSize: 13,
        italic: true,
        color: C.muted,
        align: "center",
        fontFace: FONT,
      });

      addButton(slide, pptx, {
        x: 2.5,
        y: 5.2,
        w: 3.6,
        h: 0.55,
        label: "← กลับไปแผ่นป้าย",
        fill: C.white,
        textColor: C.gray,
        border: C.yellow,
        slideTo: hubSlide(qi),
      });
      addButton(slide, pptx, {
        x: 7.2,
        y: 5.2,
        w: 3.6,
        h: 0.55,
        label: "ไปเฉลย →",
        fill: C.mint,
        textColor: C.white,
        slideTo: revealSlide(qi),
      });
    }

    // —— Reveal ——
    {
      const slide = pptx.addSlide();
      addBackground(slide);
      const photo = getPhoto(question);
      const qr = await getQr(question);

      slide.addText("เฉลย:", {
        x: 0.8,
        y: 0.7,
        w: 4.0,
        h: 0.4,
        fontSize: 18,
        bold: true,
        color: C.mint,
        fontFace: FONT,
      });
      slide.addImage({
        data: photo,
        x: 0.7,
        y: 1.15,
        w: 3.9,
        h: 5.5,
        sizing: { type: "cover", w: 3.9, h: 5.5 },
        rounding: true,
      });

      slide.addText(question.answer, {
        x: 4.9,
        y: 1.1,
        w: 7.7,
        h: 0.9,
        fontSize: 30,
        bold: true,
        color: C.gold,
        fontFace: FONT,
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 4.9,
        y: 2.15,
        w: 7.7,
        h: 2.9,
        fill: { color: C.white },
        line: { color: C.yellow, width: 1.5 },
        rectRadius: 0.1,
      });
      slide.addText(question.summary, {
        x: 5.2,
        y: 2.35,
        w: 7.1,
        h: 2.5,
        fontSize: 15,
        color: C.gray,
        valign: "top",
        fontFace: FONT,
      });

      slide.addImage({ data: qr, x: 4.9, y: 5.3, w: 1.1, h: 1.1 });
      slide.addText("สแกน QR Code\nเพื่อดูข้อมูลเพิ่มเติม", {
        x: 6.15,
        y: 5.4,
        w: 4.0,
        h: 0.9,
        fontSize: 13,
        color: C.muted,
        fontFace: FONT,
        hyperlink: {
          url: `${SITE_ORIGIN}/${question.slug}`,
          tooltip: `${SITE_ORIGIN}/${question.slug}`,
        },
      });

      // สำคัญ: ทุกข้อ (ไม่ใช่แค่ข้อสุดท้าย) ต้องมีปุ่มไปต่อที่ใช้งานได้จริง
      addButton(slide, pptx, {
        x: 9.4,
        y: 6.6,
        w: 3.2,
        h: 0.55,
        label: isLast ? "จบเกม →" : "ข้อถัดไป →",
        fill: C.white,
        textColor: C.mint,
        border: C.mint,
        slideTo: nextSlide,
      });
    }
  }

  // —— Ending ——
  {
    const slide = pptx.addSlide();
    addBackground(slide);
    slide.addText("จบเกม", {
      x: 0.6,
      y: 2.6,
      w: 12.1,
      h: 1.0,
      fontSize: 44,
      bold: true,
      color: C.gold,
      align: "center",
      fontFace: FONT,
    });
    slide.addText("ขอขอบคุณที่ร่วมสนุก", {
      x: 0.6,
      y: 3.9,
      w: 12.1,
      h: 0.5,
      fontSize: 22,
      color: C.gray,
      align: "center",
      fontFace: FONT,
    });
    slide.addText(SITE_NAME, {
      x: 0.6,
      y: 4.5,
      w: 12.1,
      h: 0.4,
      fontSize: 16,
      bold: true,
      color: C.mint,
      align: "center",
      fontFace: FONT,
    });
    addButton(slide, pptx, {
      x: 5.17,
      y: 5.4,
      w: 3.0,
      h: 0.55,
      label: "เล่นใหม่จากข้อ 1",
      fill: C.gold,
      textColor: C.white,
      slideTo: hubSlide(0),
    });
  }

  await mkdir(outputDir, { recursive: true });
  await pptx.writeFile({ fileName: outputFile });
  return { file: outputFile, slides: endingSlide, questions: questions.length };
}

try {
  const result = await buildPresentation();
  console.log(
    `Created: ${result.file} (${result.slides} slides, ${result.questions} questions)`,
  );
} catch (error) {
  console.error(error);
  process.exit(1);
}
