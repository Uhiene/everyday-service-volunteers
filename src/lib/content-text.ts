export function slugifyTitle(title: string, fallback = "blog") {
  const slug = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || fallback;
}

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (entity, value: string) => {
      const codePoint = Number(value);
      return codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : entity;
    })
    .replace(/&#x([\da-f]+);/gi, (entity, value: string) => {
      const codePoint = Number.parseInt(value, 16);
      return codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : entity;
    })
    .replace(/&[a-z][a-z\d]+;/gi, " ");
}

function stripMarkup(value: string) {
  return decodeHtmlEntities(value)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/```[^\n]*\n?([\s\S]*?)```/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(
      /<\/?(?:address|article|aside|blockquote|br|dd|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|table|tr|ul)\b[^>]*>/gi,
      " ",
    )
    .replace(/<[^>]*>/g, "")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*(?:[-+*]|\d+[.)])\s+/gm, "")
    .replace(/[*_~]/g, "")
    .replace(/[\[\]{}|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function generateExcerpt(content: string) {
  const plainText = stripMarkup(content);

  if (!plainText) {
    return "";
  }

  const sentences =
    plainText.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)?.map((sentence) =>
      sentence.trim(),
    ) ?? [];
  const firstTwoSentences = sentences.slice(0, 2).join(" ");
  const words = firstTwoSentences.split(/\s+/).filter(Boolean);
  const truncated = sentences.length > 2 || words.length > 40;
  const excerpt = words.slice(0, 40).join(" ");

  return truncated ? `${excerpt.replace(/[.!?…\s]+$/g, "")}...` : excerpt;
}
