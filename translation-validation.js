"use strict";

const decodeHtmlText = (value) => value
  .replace(/&nbsp;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
  .replace(/&#x([\da-f]+);/gi, (_match, code) => String.fromCodePoint(parseInt(code, 16)));

const ignoredTextTags = new Set(["script", "style", "select", "option", "svg", "pre", "code", "noscript"]);
const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const extractComparableTextNodes = (html, excludeLanguageBlocks = false) => {
  const nodes = [];
  const stack = [];
  const tokens = html.match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g) || [];
  for (const token of tokens) {
    if (token.startsWith("<!--")) continue;
    if (!token.startsWith("<")) {
      if (stack.some((item) => item.skip)) continue;
      const text = decodeHtmlText(token).replace(/\s+/g, " ").trim();
      const words = text.match(/[\p{L}\p{N}]+/gu) || [];
      if (text.length >= 36 && words.length >= 6) nodes.push(text);
      continue;
    }

    const closing = token.match(/^<\s*\/\s*([a-z0-9:-]+)/i);
    if (closing) {
      const tag = closing[1].toLowerCase();
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        const item = stack.pop();
        if (item.tag === tag) break;
      }
      continue;
    }
    const opening = token.match(/^<\s*([a-z0-9:-]+)/i);
    if (!opening) continue;
    const tag = opening[1].toLowerCase();
    if (voidTags.has(tag) || /\/\s*>$/.test(token)) continue;
    const parentSkipped = stack.some((item) => item.skip);
    const noTranslate = /\bdata-no-translate(?:\s|=|>)/i.test(token);
    const brand = /\bclass\s*=\s*["'][^"']*\bbrand\b/i.test(token);
    const languageBlock = excludeLanguageBlocks && /\bdata-(?:swedish|czech)-content(?:\s|=|>)/i.test(token);
    stack.push({ tag, skip: parentSkipped || ignoredTextTags.has(tag) || noTranslate || brand || languageBlock });
  }
  return nodes;
};

const findEnglishTextLeaks = (englishHtml, localizedHtml) => {
  const localizedNodes = new Set(extractComparableTextNodes(localizedHtml));
  return extractComparableTextNodes(englishHtml, true).filter((text) => localizedNodes.has(text));
};

module.exports = { decodeHtmlText, findEnglishTextLeaks };
