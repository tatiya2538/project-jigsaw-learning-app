/** Pluggable document templates. Add new templates here without changing the generator. */

export const DOCUMENT_TEMPLATES = [
  {
    id: "knowledge-sheet",
    label: "ใบความรู้",
    description: "A4 แนวตั้ง — ประวัติ · คุณธรรม · สรุป/ข้อคิด",
    background: "/documents/templates/knowledge-sheet-blank.png",
    example: "/documents/templates/knowledge-sheet-example.png",
    imageWidth: 718,
    imageHeight: 1024,
  },
];

export function getDocumentTemplate(id) {
  return (
    DOCUMENT_TEMPLATES.find((item) => item.id === id) || DOCUMENT_TEMPLATES[0]
  );
}
