export type MarkdownFormat =
  | "heading"
  | "bold"
  | "italic"
  | "quote"
  | "code"
  | "link"
  | "bullets"
  | "numbers"
  | "tasks";

//--------format-marks----//
const inlineMarks: Partial<Record<MarkdownFormat, string>> = { bold: "**", italic: "_", code: "`" };

const linePrefixes: Partial<Record<MarkdownFormat, (index: number) => string>> = {
  heading: () => "## ",
  quote: () => "> ",
  bullets: () => "- ",
  numbers: (index) => `${index + 1}. `,
  tasks: () => "- [ ] ",
};
//-------end-format-marks----//

//--------replace-range----//
function replaceRange(textarea: HTMLTextAreaElement, start: number, end: number, text: string) {
  textarea.focus();
  textarea.setSelectionRange(start, end);
  // execCommand is the only way to edit a textarea and keep the browser's undo history.
  if (document.execCommand("insertText", false, text)) return;
  textarea.setRangeText(text, start, end, "end");
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
}
//-------end-replace-range----//

//--------apply-format----//
/** Adds Markdown marks around the selected text, or at the start of each selected line. */
export function applyMarkdownFormat(textarea: HTMLTextAreaElement, format: MarkdownFormat) {
  const { selectionStart: start, selectionEnd: end, value } = textarea;
  const selected = value.slice(start, end);

  if (format === "link") {
    replaceRange(textarea, start, end, `[${selected}](url)`);
    // Select what is still missing: the text when nothing was selected, otherwise the address.
    const urlStart = start + selected.length + 3;
    if (selected) textarea.setSelectionRange(urlStart, urlStart + 3);
    else textarea.setSelectionRange(start + 1, start + 1);
    return;
  }

  const mark = inlineMarks[format];
  if (mark) {
    replaceRange(textarea, start, end, `${mark}${selected}${mark}`);
    textarea.setSelectionRange(start + mark.length, end + mark.length);
    return;
  }

  const prefix = linePrefixes[format];
  if (!prefix) return;
  const lineStart = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
  const lines = value.slice(lineStart, end).split("\n");
  replaceRange(textarea, lineStart, end, lines.map((line, index) => `${prefix(index)}${line}`).join("\n"));
}
//-------end-apply-format----//
