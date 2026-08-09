import { notFound } from "next/navigation";

import GuessBoardSlide from "../../components/GuessBoardSlide/GuessBoardSlide";

import { getGameEntry } from "../../lib/catalog";
import { SITE_NAME } from "../../lib/config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `เกมเปิดแผ่นป้ายทายคุณสมบัติ (สไลด์ง่าย) | ${SITE_NAME}`,
  description:
    "สไลด์เกมเปิดแผ่นป้ายทายคุณสมบัติแบบง่าย เปิดแผ่นป้ายทีละใบ ทายบุคคลสำคัญทางพระพุทธศาสนา สำหรับฉายโปรเจกเตอร์",
};

export default async function GuessBoardSlidePage() {
  const game = await getGameEntry("guess-board-slide", { activeOnly: true });
  if (!game) notFound();

  return <GuessBoardSlide />;
}
