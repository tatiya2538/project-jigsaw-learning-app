/**
 * Export a DOM node (A4 preview) to PNG via html-to-image.
 * Target size ~2480×3508 (A4 @ 300 DPI) by scaling.
 */

const A4_PNG = { width: 2480, height: 3508 };

export async function exportNodeToPng(node, { fileName = "document.png" } = {}) {
  if (!node) throw new Error("ไม่พบองค์ประกอบสำหรับส่งออก");

  const { toPng } = await import("html-to-image");

  const width = node.offsetWidth || 794;
  const height = node.offsetHeight || 1123;
  const pixelRatio = Math.min(
    A4_PNG.width / width,
    A4_PNG.height / height,
    3,
  );

  const dataUrl = await toPng(node, {
    cacheBust: true,
    pixelRatio,
    backgroundColor: "#ffffff",
    skipFonts: true,
  });

  const link = document.createElement("a");
  link.download = fileName;
  link.href = dataUrl;
  link.click();

  return dataUrl;
}
