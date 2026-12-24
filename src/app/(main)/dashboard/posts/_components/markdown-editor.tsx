"use client";

import { type KeyboardEvent, useRef, useState } from "react";

import {
  BoldIcon,
  CodeIcon,
  HeadingIcon,
  ItalicIcon,
  LinkIcon,
  ListChecksIcon,
  ListIcon,
  ListOrderedIcon,
  type LucideIcon,
  TextQuoteIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/language-provider";

import { MarkdownContent } from "./markdown-content";
import { applyMarkdownFormat, type MarkdownFormat } from "./markdown-format";

//--------tools----//
const tools: ReadonlyArray<{ format: MarkdownFormat; label: string; icon: LucideIcon }> = [
  { format: "heading", label: "posts.formatHeading", icon: HeadingIcon },
  { format: "bold", label: "posts.formatBold", icon: BoldIcon },
  { format: "italic", label: "posts.formatItalic", icon: ItalicIcon },
  { format: "quote", label: "posts.formatQuote", icon: TextQuoteIcon },
  { format: "code", label: "posts.formatCode", icon: CodeIcon },
  { format: "link", label: "posts.formatLink", icon: LinkIcon },
  { format: "bullets", label: "posts.formatBullets", icon: ListIcon },
  { format: "numbers", label: "posts.formatNumbers", icon: ListOrderedIcon },
  { format: "tasks", label: "posts.formatTasks", icon: ListChecksIcon },
];

// Matched by physical key so the shortcuts also work with an Arabic keyboard layout.
const shortcuts: Record<string, MarkdownFormat> = { KeyB: "bold", KeyI: "italic", KeyK: "link" };
//-------end-tools----//

//--------markdown-editor----//
export function MarkdownEditor({
  id,
  value,
  onChange,
  invalid,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  disabled: boolean;
}) {
  const { t, direction } = useI18n();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [tab, setTab] = useState("write");

  function format(next: MarkdownFormat) {
    if (textareaRef.current) applyMarkdownFormat(textareaRef.current, next);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const next = shortcuts[event.code];
    if (!next || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
    event.preventDefault();
    format(next);
  }

  return (
    <Tabs value={tab} onValueChange={setTab} dir={direction}>
      {/* //--------editor-toolbar----// */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList>
          <TabsTrigger value="write" className="px-3">
            {t("posts.write")}
          </TabsTrigger>
          <TabsTrigger value="preview" className="px-3">
            {t("posts.preview")}
          </TabsTrigger>
        </TabsList>
        {tab === "write" ? (
          <div role="toolbar" aria-label={t("posts.formatting")} className="flex flex-wrap items-center">
            {tools.map(({ format: name, label, icon: Icon }) => (
              <Button
                key={name}
                type="button"
                variant="ghost"
                size="icon-sm"
                title={t(label)}
                aria-label={t(label)}
                disabled={disabled}
                onClick={() => format(name)}
              >
                <Icon />
              </Button>
            ))}
          </div>
        ) : null}
      </div>
      {/* //-------end-editor-toolbar----// */}

      {/* Kept mounted so the cursor and undo history survive a visit to the preview. */}
      <TabsContent value="write" forceMount className="data-[state=inactive]:hidden">
        <Textarea
          ref={textareaRef}
          id={id}
          dir="auto"
          value={value}
          disabled={disabled}
          aria-invalid={invalid}
          placeholder={t("posts.bodyPlaceholder")}
          className="h-[40dvh] resize-none overflow-y-auto"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
      </TabsContent>
      <TabsContent value="preview" className="h-[40dvh] flex-none overflow-y-auto rounded-lg border p-4">
        {value.trim() ? (
          <MarkdownContent>{value}</MarkdownContent>
        ) : (
          <p className="text-muted-foreground">{t("posts.previewEmpty")}</p>
        )}
      </TabsContent>
    </Tabs>
  );
}
//-------end-markdown-editor----//
