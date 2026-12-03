const MIN_DESCRIPTION_LENGTH = 150;
const MAX_DESCRIPTION_LENGTH = 160;

function normalize(value: string | undefined): string {
  return (value ?? "").replace(/\s+/gu, " ").trim();
}

export function articleMetaDescription(
  summary: string | undefined,
  paragraphs: string[],
): string | undefined {
  let description = normalize(summary);

  for (const paragraph of paragraphs) {
    if (Array.from(description).length >= MIN_DESCRIPTION_LENGTH) break;

    const text = normalize(paragraph);
    if (!text || description.includes(text)) continue;

    if (!description || text.startsWith(description)) {
      description = text;
    } else {
      const separator = /[.!?。！？]$/u.test(description) ? " " : " — ";
      description += separator + text;
    }
  }

  const characters = Array.from(description);
  if (characters.length <= MAX_DESCRIPTION_LENGTH) return description || undefined;

  const preview = characters.slice(0, MAX_DESCRIPTION_LENGTH).join("");
  const sentenceEnd = Math.max(
    preview.lastIndexOf("。"),
    preview.lastIndexOf("！"),
    preview.lastIndexOf("？"),
    ...Array.from(preview.matchAll(/[.!?](?=\s)/gu), (match) => match.index),
  );
  if (Array.from(preview.slice(0, sentenceEnd + 1)).length >= MIN_DESCRIPTION_LENGTH) {
    return preview.slice(0, sentenceEnd + 1);
  }

  const truncated = characters.slice(0, MAX_DESCRIPTION_LENGTH - 1).join("");
  const lastSpace = truncated.lastIndexOf(" ");
  const partialWord = /^[\p{Script=Latin}\p{N}'’-]+$/u.test(truncated.slice(lastSpace + 1));
  return (partialWord && lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated).trimEnd() + "…";
}
