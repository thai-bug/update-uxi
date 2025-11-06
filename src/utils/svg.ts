export const rectToPath = (
  rect: SVGRectElement,
  options?: {
    scaleOfX?: number;
    scaleOfY?: number;
  }
) => {
  let x = parseFloat(rect.getAttribute("x") || "0");
  let y = parseFloat(rect.getAttribute("y") || "0");
  const width =
    parseFloat(rect.getAttribute("width") || "0") * (options?.scaleOfX || 0) ||
    0;
  const height =
    parseFloat(rect.getAttribute("height") || "0") * (options?.scaleOfY || 0) ||
    0;
  const rx = parseFloat(rect.getAttribute("rx") || "0");
  const ry = parseFloat(rect.getAttribute("ry") || "0");

  // ✅ Parse transform="translate(x y)"
  const transform = rect.getAttribute("transform");
  let tx = 0,
    ty = 0;

  if (transform) {
    const match = transform.match(/translate\(([^)]+)\)/);
    if (match) {
      const [xStr, yStr] = match[1].trim().split(/[,\s]+/);
      tx = parseFloat(xStr) * (options?.scaleOfX || 0) || 0;
      ty = parseFloat(yStr) * (options?.scaleOfY || 0) || 0;
    }
  }

  // Apply translation
  x += tx;
  y += ty;

  // Corner radii
  const rX = Math.min(rx || ry, width / 2);
  const rY = Math.min(ry || rx, height / 2);

  if (!rX && !rY) {
    // Simple rectangle
    return `M${x},${y} H${x + width} V${y + height} H${x} Z`;
  }

  // Rounded rectangle
  return `
    M${x + rX},${y}
    H${x + width - rX}
    a${rX},${rY} 0 0 1 ${rX},${rY}
    V${y + height - rY}
    a${rX},${rY} 0 0 1 -${rX},${rY}
    H${x + rX}
    a${rX},${rY} 0 0 1 -${rX},-${rY}
    V${y + rY}
    a${rX},${rY} 0 0 1 ${rX},-${rY}
    Z
  `
    .replace(/\s+/g, " ")
    .trim();
};

export const extractReferencedPathData = (svgEl: SVGElement) => {
  const result: string[] = [];

  // Find all <use> elements inside this SVG
  const useElements = svgEl.querySelectorAll("use");

  useElements.forEach((useEl) => {
    const href = useEl.getAttribute("xlink:href") || useEl.getAttribute("href");

    if (!href || !href.startsWith("#")) return;

    const refId = href.slice(1);

    // Find the referenced element (typically <path id="...">)
    const refEl = svgEl.ownerDocument?.getElementById(refId);
    if (refEl && refEl.tagName.toLowerCase() === "path") {
      const d = refEl.getAttribute("d");
      if (d) result.push(d);
    }
  });

  return result;
};
