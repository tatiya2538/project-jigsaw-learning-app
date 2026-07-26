import DocumentGenerator from "../../../components/DocumentGenerator/DocumentGenerator";

import { listCharacterEntries } from "../../../lib/catalog";
import { SITE_NAME } from "../../../lib/config";
import { getCharacterContent } from "../../../lib/content";
import { buildDocumentDraft } from "../../../lib/documents/buildDocumentDraft";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `สร้างเอกสาร | Admin | ${SITE_NAME}`,
};

export default async function AdminDocumentsPage() {
  const characters = await listCharacterEntries();

  const drafts = {};
  await Promise.all(
    characters.map(async (entry) => {
      const content = await getCharacterContent(entry.slug);
      drafts[entry.slug] = buildDocumentDraft({
        slug: entry.slug,
        catalogEntry: entry,
        content,
      });
    }),
  );

  return (
    <main className="min-h-screen bg-background">
      <DocumentGenerator characters={characters} drafts={drafts} />
    </main>
  );
}
