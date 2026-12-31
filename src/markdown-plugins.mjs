// alecf.me — markdown pipeline plugins for the Sätteri processor (Astro 7 default).
//
// Two authoring features from pubtool rely on markdown conventions:
//   1. :::lead / :::small / :::caption / :::pull-quote  ->  <div class="sb-…">
//   2. ![alt](src "caption")                              ->  <figure><img><figcaption>
//
// The directive container syntax requires satteri's `directive` feature; the
// figure mapping needs the paragraph wrapper around a lone captioned image to
// be replaced. Both live here so astro.config.mjs stays declarative.

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const STYLE_KINDS = new Set(["lead", "small", "caption", "pull-quote"]);

/** Container directives -> <div class="sb-kind">…</div>.
 *  satteri's `containerDirective` nodes map to elements via data.hName,
 *  the same mechanism remark-rehype uses. */
export const styledContainers = {
  name: "alecf-styled-containers",
  containerDirective(node, ctx) {
    if (!STYLE_KINDS.has(node.name)) return;
    ctx.setProperty(node, "data", {
      ...(node.data ?? {}),
      hName: "div",
      hProperties: { className: [`sb-${node.name}`] },
    });
  },
};

/** ![alt](src "caption") alone in a paragraph -> <figure> + <figcaption>. */
export const figureImages = {
  name: "alecf-figure-images",
  paragraph(node, ctx) {
    const kids = node.children ?? [];
    if (kids.length !== 1) return;
    const img = kids[0];
    if (img.type !== "image" || !img.title) return;
    const html =
      `<figure><img src="${esc(img.url)}" alt="${esc(img.alt)}">` +
      `<figcaption>${esc(img.title)}</figcaption></figure>`;
    ctx.replaceNode(node, { raw: html, mdxExpressions: false });
  },
};

/** Wiring helper for astro.config.mjs:
 *    markdown: { processor: satteri({ features: { directive: true }, mdastPlugins: [...] }) }
 */
export const markdownProcessorOptions = {
  features: { directive: true },
  mdastPlugins: [styledContainers, figureImages],
};
