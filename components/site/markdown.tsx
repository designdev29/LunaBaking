import Link from "next/link";
import type { ReactNode } from "react";

import { parseMarkdown, type Block, type Inline } from "@/lib/public/markdown";

/*
 * Renders journal Markdown as React elements in the Article.dc.html prose
 * style (.prose-luna). Text is always escaped by React; only the elements
 * below are produced, and links/images are limited to safe URLs by the
 * parser.
 */

function Inlines({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((node, index) => (
        <InlineNode key={index} node={node} />
      ))}
    </>
  );
}

function InlineNode({ node }: { node: Inline }): ReactNode {
  switch (node.type) {
    case "text":
      return node.text;
    case "strong":
      return (
        <strong className="font-semibold text-merlot">
          <Inlines nodes={node.children} />
        </strong>
      );
    case "em":
      return (
        <em>
          <Inlines nodes={node.children} />
        </em>
      );
    case "code":
      return <code className="rounded bg-petal px-1.5 py-0.5 text-[0.9em]">{node.text}</code>;
    case "break":
      return <br />;
    case "image":
      return (
        // eslint-disable-next-line @next/next/no-img-element -- size unknown, any host the author used
        <img src={node.src} alt={node.alt} loading="lazy" decoding="async" className="inline-block max-w-full rounded-xl align-middle" />
      );
    case "link": {
      const children = <Inlines nodes={node.children} />;
      if (node.href.startsWith("/") || node.href.startsWith("#")) {
        return <Link href={node.href}>{children}</Link>;
      }
      const web = /^https?:/i.test(node.href);
      return (
        <a href={node.href} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      );
    }
  }
}

function BlockNode({ block, lead }: { block: Block; lead: boolean }): ReactNode {
  switch (block.type) {
    case "heading": {
      const children = <Inlines nodes={block.children} />;
      if (block.level === 2) return <h2>{children}</h2>;
      if (block.level === 3) return <h3>{children}</h3>;
      return <h4 className="m-0 mt-2 text-[19px] font-semibold text-merlot">{children}</h4>;
    }
    case "paragraph":
      return lead ? (
        <p className="font-serif text-[22px] leading-normal text-rubi">
          <Inlines nodes={block.children} />
        </p>
      ) : (
        <p>
          <Inlines nodes={block.children} />
        </p>
      );
    case "list": {
      const items = block.items.map((item, index) => (
        <li key={index}>
          <Inlines nodes={item} />
        </li>
      ));
      return block.ordered ? <ol start={block.start === 1 ? undefined : block.start}>{items}</ol> : <ul>{items}</ul>;
    }
    case "quote":
      return (
        <blockquote className="mx-0 my-4 rounded-[6px] bg-flamingo px-8 py-7 font-serif text-[clamp(24px,3vw,30px)] leading-[1.2] text-rubi">
          <Inlines nodes={block.children} />
        </blockquote>
      );
    case "rule":
      return <hr className="my-2 w-full border-0 border-t-[1.5px] border-dashed border-rubi/35" />;
    case "image":
      return (
        <figure className="mx-0 my-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- size unknown, any host the author used */}
          <img src={block.src} alt={block.alt} loading="lazy" decoding="async" className="block h-auto w-full rounded-[20px]" />
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-2xl border-[1.5px] border-rubi">
          <table className="w-full min-w-[480px] border-collapse text-[15px]">
            <thead>
              <tr className="bg-rubi text-left text-crudo">
                {block.head.map((cell, index) => (
                  <th key={index} scope="col" className="px-4 py-3 font-semibold">
                    <Inlines nodes={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className={rowIndex % 2 ? "border-t border-rubi/20 bg-white" : "border-t border-rubi/20"}>
                  {row.map((cell, index) => (
                    <td key={index} className="px-4 py-3">
                      <Inlines nodes={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/** Article body; the opening paragraph uses the lead style from the design. */
export function Markdown({ source }: { source: string }) {
  const blocks = parseMarkdown(source);
  return (
    <>
      {blocks.map((block, index) => (
        <BlockNode key={index} block={block} lead={index === 0 && block.type === "paragraph"} />
      ))}
    </>
  );
}
