"use client";

import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

//--------auto-direction----//
interface MarkdownNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: MarkdownNode[];
}

/** Gives every top-level block its own direction, so Arabic and English paragraphs can share one post. */
function rehypeAutoDirection() {
  return (tree: MarkdownNode) => {
    for (const node of tree.children ?? []) {
      if (node.type !== "element") continue;
      node.properties = { ...node.properties, dir: node.tagName === "pre" ? "ltr" : "auto" };
    }
  };
}
//-------end-auto-direction----//

//--------elements----//
const components: Components = {
  a: ({ node: _node, children, ...props }) => (
    <a {...props} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

const contentClass = cn(
  "flex flex-col gap-4 break-words text-sm leading-relaxed",
  "[&_h1]:border-b [&_h1]:pb-2 [&_h1]:font-semibold [&_h1]:text-2xl",
  "[&_h2]:border-b [&_h2]:pb-2 [&_h2]:font-semibold [&_h2]:text-xl",
  "[&_h3]:font-semibold [&_h3]:text-lg [&_h4]:font-semibold [&_h4]:text-base [&_h5]:font-semibold [&_h6]:font-semibold",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4",
  "[&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:list-disc [&_ul]:ps-6 [&_li]:my-1",
  "[&_.task-list-item]:list-none [&_.task-list-item_input]:-ms-5 [&_.task-list-item_input]:me-2 [&_.task-list-item_input]:align-middle",
  "[&_blockquote]:border-s-4 [&_blockquote]:ps-4 [&_blockquote]:text-muted-foreground",
  "[&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_table]:block [&_table]:w-max [&_table]:max-w-full [&_table]:overflow-x-auto",
  "[&_td]:border [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_th]:bg-muted [&_th]:px-3 [&_th]:py-1.5",
  "[&_img]:inline-block [&_img]:max-w-full [&_img]:rounded-lg",
);
//-------end-elements----//

//--------markdown-content----//
/** GitHub Flavored Markdown. Raw HTML inside the text is never rendered as HTML, which keeps posts safe to preview. */
export function MarkdownContent({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn(contentClass, className)}>
      <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeAutoDirection]} components={components}>
        {children}
      </Markdown>
    </div>
  );
}
//-------end-markdown-content----//
