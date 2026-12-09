import sanitizeHtml from "sanitize-html";

const allowedTags = [
  "p",
  "br",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "blockquote",
  "a",
  "hr",
];

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]!);
}

function asHtml(content: string | string[]) {
  if (Array.isArray(content)) {
    return content.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("");
  }
  if (!/<(p|h[1-6]|ul|ol|li|strong|em|b|i|u|s|blockquote|a|br)(?:\s|>)/i.test(content)) {
    return content
      .split(/\n\s*\n/)
      .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
      .join("");
  }
  return content;
}

export function RichText({
  content,
  className = "",
}: {
  content?: string | string[];
  className?: string;
}) {
  if (!content || (Array.isArray(content) && content.length === 0)) return null;
  const html = sanitizeHtml(asHtml(content), {
    allowedTags,
    allowedAttributes: { a: ["href"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
  });
  if (!html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim()) return null;

  return (
    <div
      className={`space-y-4 [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:border-clay [&_blockquote]:pl-4 [&_h2]:mt-7 [&_h2]:font-display [&_h2]:text-2xl [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-xl [&_hr]:border-line [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
