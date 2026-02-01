import type { ReactNode } from "react";

// 매우 단순한 마크다운 렌더러(내부 컨텐츠용).
// 보안상 외부 입력/유저 입력에는 사용하지 않습니다.
function escapeHtml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderInline(text: string) {
  // **bold**
  const parts: ReactNode[] = [];
  const regex = /\*\*(.+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text))) {
    if (m.index > last) parts.push(escapeHtml(text.slice(last, m.index)));
    parts.push(<strong key={`${m.index}-${m[1]}`}>{m[1]}</strong>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(escapeHtml(text.slice(last)));

  return parts.map((p, idx) =>
    typeof p === "string" ? (
      <span key={idx} dangerouslySetInnerHTML={{ __html: p }} />
    ) : (
      p
    )
  );
}

export function Markdown({ source }: { source: string }) {
  const lines = source.split(/\r?\n/);

  const blocks: ReactNode[] = [];
  let i = 0;

  const flushParagraph = (buf: string[]) => {
    if (buf.length === 0) return;
    blocks.push(
      <p key={`p-${blocks.length}`} className="mt-4 leading-7">
        {renderInline(buf.join(" "))}
      </p>
    );
    buf.length = 0;
  };

  let paragraphBuf: string[] = [];
  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph(paragraphBuf);
      i += 1;
      continue;
    }

    // headings
    if (trimmed.startsWith("### ")) {
      flushParagraph(paragraphBuf);
      blocks.push(
        <h3 key={`h3-${blocks.length}`} className="mt-8 text-lg font-semibold">
          {trimmed.slice(4)}
        </h3>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      flushParagraph(paragraphBuf);
      blocks.push(
        <h2 key={`h2-${blocks.length}`} className="mt-10 text-xl font-semibold">
          {trimmed.slice(3)}
        </h2>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith("# ")) {
      flushParagraph(paragraphBuf);
      blocks.push(
        <h1 key={`h1-${blocks.length}`} className="mt-2 text-2xl font-semibold">
          {trimmed.slice(2)}
        </h1>
      );
      i += 1;
      continue;
    }

    // horizontal rule
    if (trimmed === "---") {
      flushParagraph(paragraphBuf);
      blocks.push(
        <hr key={`hr-${blocks.length}`} className="my-8 border-border" />
      );
      i += 1;
      continue;
    }

    // bullet list
    if (trimmed.startsWith("- ")) {
      flushParagraph(paragraphBuf);
      const items: ReactNode[] = [];
      while (i < lines.length) {
        const l = (lines[i] ?? "").trim();
        if (!l.startsWith("- ")) break;
        items.push(
          <li key={`li-${items.length}`} className="ml-5 list-disc">
            {renderInline(l.slice(2))}
          </li>
        );
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="mt-4 space-y-2">
          {items}
        </ul>
      );
      continue;
    }

    paragraphBuf.push(trimmed);
    i += 1;
  }

  flushParagraph(paragraphBuf);

  return <div className="content-prose">{blocks}</div>;
}

