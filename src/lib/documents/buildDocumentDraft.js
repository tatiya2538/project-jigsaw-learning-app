/**
 * Map Character content → editable document fields for Knowledge Sheet slots.
 * Teachers can override every field freely in the editor.
 */

function joinParagraphs(paragraphs = []) {
  return paragraphs.filter(Boolean).join("\n\n");
}

function numberedLines(items = [], limit = 12) {
  return items
    .slice(0, limit)
    .map((item, index) => {
      if (typeof item === "string") return `${index + 1}. ${item}`;
      const title = item.title || "";
      const description = item.description || "";
      const line = description ? `${title} — ${description}` : title;
      return `${index + 1}. ${line}`;
    })
    .join("\n");
}

function virtueAt(virtues, index) {
  const virtue = virtues?.[index];
  if (!virtue) {
    return { title: "", label: "", body: "" };
  }
  return {
    title: virtue.title || "",
    label: virtue.emoji || `ข้อ ${index + 1}`,
    body: virtue.description || "",
  };
}

export function buildDocumentDraft({
  slug,
  catalogEntry,
  content,
  templateId = "knowledge-sheet",
} = {}) {
  const virtues = content?.virtues || [];
  const historySource =
    content?.worksheet?.history ||
    joinParagraphs(content?.biography?.paragraphs) ||
    numberedLines(content?.timeline || [], 10);

  const historyTitle =
    content?.worksheet?.historyTitle ||
    content?.biography?.title ||
    "พระราชประวัติ / ประวัติ";

  const summary =
    content?.worksheet?.summary ||
    content?.heroIntro ||
    content?.lifeLesson?.note ||
    "";

  const quote =
    content?.worksheet?.quote || content?.lifeLesson?.quote || "";

  const worksheetVirtues = content?.worksheet?.virtues;
  const cards = [0, 1, 2, 3].map((index) => {
    if (worksheetVirtues?.[index]) {
      return {
        title: worksheetVirtues[index].title || "",
        label: `ข้อ ${index + 1}`,
        body: worksheetVirtues[index].description || "",
      };
    }
    return virtueAt(virtues, index);
  });

  return {
    templateId,
    slug: slug || catalogEntry?.slug || "",
    fields: {
      documentLabel: "ใบความรู้",
      mainTitle: content?.name || catalogEntry?.label || "",
      subtitle: content?.shortTitle || "",
      portraitLeft: catalogEntry?.image || "",
      portraitRight: "",
      section1Title: historyTitle,
      section1Body: historySource,
      section1Image: catalogEntry?.image || "",
      section2Title: "คุณธรรมที่ควรถือเป็นแบบอย่าง",
      card1Title: cards[0].title,
      card1Label: cards[0].label,
      card1Body: cards[0].body,
      card2Title: cards[1].title,
      card2Label: cards[1].label,
      card2Body: cards[1].body,
      card3Title: cards[2].title,
      card3Label: cards[2].label,
      card3Body: cards[2].body,
      card4Title: cards[3].title,
      card4Label: cards[3].label,
      card4Body: cards[3].body,
      footerLeftLabel: "สรุป",
      footerLeftBody: summary,
      footerRightLabel: "ข้อคิด",
      footerRightBody: quote,
    },
  };
}
