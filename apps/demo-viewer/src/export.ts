async function inlineAllStyles(el: HTMLElement): Promise<void> {
  const allElements = el.querySelectorAll("*");
  const keyProps = [
    "display", "position",
    "margin-top", "margin-right", "margin-bottom", "margin-left",
    "padding-top", "padding-right", "padding-bottom", "padding-left",
    "font-family", "font-size", "font-weight", "font-style",
    "line-height", "text-align", "color", "background-color",
    "border-top-width", "border-right-width", "border-bottom-width", "border-left-width",
    "border-top-style", "border-right-style", "border-bottom-style", "border-left-style",
    "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
    "border-radius", "gap", "flex-direction", "flex-wrap", "align-items", "justify-content",
    "overflow", "text-decoration", "white-space", "word-break", "width", "height",
    "vertical-align", "list-style", "float", "box-shadow",
  ];

  function apply(node: HTMLElement) {
    const cs = window.getComputedStyle(node);
    for (const prop of keyProps) {
      const val = cs.getPropertyValue(prop);
      if (val && val !== "none") {
        node.style.setProperty(prop, val);
      }
    }
    const bg = cs.getPropertyValue("background");
    if (bg && bg !== "none") node.style.setProperty("background", bg);
  }

  apply(el);
  allElements.forEach((n) => {
    if (n instanceof HTMLElement) apply(n);
  });
}

export async function exportWordDoc(name: string) {
  const page = document.querySelector(".a4-page");
  if (!page) return;

  try {
    const clone = page.cloneNode(true) as HTMLElement;
    clone.style.boxShadow = "none";
    clone.style.margin = "0";
    clone.style.overflow = "visible";

    await inlineAllStyles(clone);

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page { size: A4 portrait; margin: 0; }
    body { margin: 0; padding: 0; background: white; }
  </style>
</head>
<body>${clone.outerHTML}</body>
</html>`;

    const blob = new Blob(["\ufeff" + html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name || "resume"}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error("Word export failed:", e);
  }
}

export async function exportPdf(name: string) {
  const isDarkHtml = document.documentElement.classList.contains("dark");
  const isDarkBody = document.body.classList.contains("dark");
  const origTitle = document.title;

  try {
    if (isDarkHtml) document.documentElement.classList.remove("dark");
    if (isDarkBody) document.body.classList.remove("dark");
    if (name) document.title = name;

    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    window.print();
  } finally {
    if (isDarkHtml) document.documentElement.classList.add("dark");
    if (isDarkBody) document.body.classList.add("dark");
    document.title = origTitle;
  }
}
