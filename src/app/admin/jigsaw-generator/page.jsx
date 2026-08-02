import JigsawGenerator from "../../../components/JigsawGenerator/JigsawGenerator";

import { SITE_NAME } from "../../../lib/config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `Jigsaw Generator | Admin | ${SITE_NAME}`,
};

export default function AdminJigsawGeneratorPage() {
  return (
    <main className="min-h-screen bg-background">
      <JigsawGenerator />
    </main>
  );
}
