import React from 'react';
import { isSafeUrl } from './validation';

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches images ![alt](url), links [label](url), inline code `code`, bold **text**, italic *text*
  const tokenRegex = /(!\[([^\]]*)\]\(([^)]+)\)|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const alt = match[2];
      const src = match[3].trim();
      if (isSafeUrl(src)) {
        nodes.push(
          <img
            key={`${keyPrefix}-img-${idx++}`}
            src={src}
            alt={alt}
            loading="lazy"
            className="my-4 rounded-xl max-h-[420px] w-auto border border-slate-200 dark:border-slate-800"
          />,
        );
      }
    } else if (match[4] !== undefined && match[5] !== undefined) {
      const label = match[4];
      const href = match[5].trim();
      if (isSafeUrl(href)) {
        const external = href.startsWith('http');
        nodes.push(
          <a
            key={`${keyPrefix}-lnk-${idx++}`}
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="text-[#14B8A6] hover:underline underline-offset-4 font-medium"
          >
            {label}
          </a>,
        );
      } else {
        nodes.push(label);
      }
    } else if (match[6] !== undefined) {
      nodes.push(
        <code
          key={`${keyPrefix}-code-${idx++}`}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0F766E] dark:text-[#2DD4BF] text-[0.9em] font-mono"
        >
          {match[6]}
        </code>,
      );
    } else if (match[7] !== undefined) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-slate-900 dark:text-white">
          {match[7]}
        </strong>,
      );
    } else if (match[8] !== undefined) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx++}`} className="italic">
          {match[8]}
        </em>,
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function SafeMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(
        <div key={`codeblock-${i}`} className="my-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100">
          {lang && (
            <div className="px-4 py-1.5 text-xs font-mono text-slate-400 border-b border-slate-800 bg-slate-900/70">
              {lang}
            </div>
          )}
          <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed">
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>,
      );
      i++;
      continue;
    }

    // Standalone image line ![alt](url)
    const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch && isSafeUrl(imgMatch[2].trim())) {
      elements.push(
        <figure key={`fig-${i}`} className="my-6">
          <img
            src={imgMatch[2].trim()}
            alt={imgMatch[1]}
            loading="lazy"
            className="rounded-2xl max-h-[460px] w-full object-cover border border-slate-200 dark:border-slate-800"
          />
          {imgMatch[1] && (
            <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>,
      );
      i++;
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={`h3-${i}`} className="text-xl font-semibold text-slate-900 dark:text-white mt-7 mb-3">
          {renderInline(line.slice(4), `h3-${i}`)}
        </h3>,
      );
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={`h2-${i}`} className="text-2xl font-semibold text-slate-900 dark:text-white mt-8 mb-3">
          {renderInline(line.slice(3), `h2-${i}`)}
        </h2>,
      );
      i++;
      continue;
    }
    if (line.startsWith('# ')) {
      elements.push(
        <h1 key={`h1-${i}`} className="text-3xl font-bold text-slate-900 dark:text-white mt-8 mb-4">
          {renderInline(line.slice(2), `h1-${i}`)}
        </h1>,
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={`bq-${i}`}
          className="my-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111C2E]/70 px-5 py-4 text-slate-700 dark:text-slate-300 italic"
        >
          {renderInline(quoteLines.join(' '), `bq-${i}`)}
        </blockquote>,
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-4 list-disc pl-6 space-y-2 text-slate-700 dark:text-slate-300">
          {items.map((item, idx) => (
            <li key={`li-${i}-${idx}`} className="leading-relaxed">
              {renderInline(item, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-4 list-decimal pl-6 space-y-2 text-slate-700 dark:text-slate-300">
          {items.map((item, idx) => (
            <li key={`oli-${i}-${idx}`} className="leading-relaxed">
              {renderInline(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      elements.push(<hr key={`hr-${i}`} className="my-6 border-slate-200 dark:border-slate-800" />);
      i++;
      continue;
    }

    // Empty line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith('#') &&
      !lines[i].startsWith('> ') &&
      !lines[i].trim().startsWith('```') &&
      !/^!\[([^\]]*)\]\(([^)]+)\)$/.test(lines[i].trim()) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    elements.push(
      <p key={`p-${i}`} className="my-4 leading-relaxed text-slate-700 dark:text-slate-300">
        {renderInline(paraLines.join(' '), `p-${i}`)}
      </p>,
    );
  }

  return <div className="prose-content text-[15.5px] leading-relaxed">{elements}</div>;
}
