import "@fontsource-variable/manrope";
import "./style.css";
import { initial, resize, summary, kinds, finishes, priceLines } from "./model";
import { save, restore, share } from "./storage";
import { studio } from "./studio";
const $ = (id) => document.getElementById(id);
let p = structuredClone(initial),
  decor = true;
let scene;
const euro = (value) => "€" + value.toLocaleString("en-US");

function setPreviewAvailable(available) {
  $("view").hidden = !available;
  $("elevation").hidden = available;
  document.querySelector(".tools").hidden = !available;
  $("rotate").setAttribute("aria-pressed", "false");
  $("preview-hint").textContent = available
    ? "Drag to orbit, or select a bay to change its front."
    : "3D preview unavailable. The front elevation shows your layout.";
}
function cycle(i) {
  p.fronts[i] = (p.fronts[i] + 1) % 3;
  render();
}
try {
  scene = studio($("view"), cycle, (available) => {
    setPreviewAvailable(available);
    if (available) render();
  });
} catch (error) {
  console.warn("Could not start the 3D preview", error);
}
setPreviewAvailable(Boolean(scene));

function button(parent, label, click, id, accessibleLabel = label) {
  const b = document.createElement("button");
  b.type = "button";
  b.id = id;
  b.textContent = label;
  b.setAttribute("aria-label", accessibleLabel);
  b.onclick = click;
  parent.append(b);
  return b;
}
function render() {
  const focus = document.activeElement?.id;
  const s = summary(p);
  $("size").textContent = s.dimensions;
  if ($("price").textContent !== euro(s.total)) $("price").textContent = euro(s.total);
  for (const id of ["grid", "steps", "colors", "elevation", "price-lines"]) $(id).replaceChildren();
  for (const [key, name, unit, min, max] of [
    ["width", "Columns", "column", 2, 5],
    ["height", "Rows", "row", 1, 4],
  ]) {
    const row = document.createElement("div");
    row.className = "step";
    row.textContent = name;
    const change = (d) => {
      p = resize(
        p,
        p.width + (key === "width" ? d : 0),
        p.height + (key === "height" ? d : 0),
      );
      render();
    };
    const decrease = button(row, "−", () => change(-1), `${key}-minus`, `Remove ${unit}`);
    decrease.disabled = p[key] === min;
    const count = document.createElement("span");
    count.id = `${key}-count`;
    count.textContent = p[key];
    row.append(count);
    const increase = button(row, "+", () => change(1), `${key}-plus`, `Add ${unit}`);
    increase.disabled = p[key] === max;
    for (const control of [decrease, increase]) control.setAttribute("aria-describedby", count.id);
    $("steps").append(row);
  }
  finishes.forEach(([name, color], i) => {
    const b = button($("colors"), name, () => {
      p.finish = i;
      render();
    }, `finish-${i}`);
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.backgroundColor = color;
    swatch.setAttribute("aria-hidden", "true");
    b.prepend(swatch);
    b.setAttribute("aria-pressed", i === p.finish);
  });
  for (const id of ["grid", "elevation"]) $(id).style.setProperty("--columns", p.width);
  $("elevation").style.setProperty("--finish", finishes[p.finish][1]);
  $("elevation").classList.toggle("dark-finish", p.finish === 1 || p.finish === 3);
  $("elevation").style.setProperty("--ratio", p.width * 44 / (p.height * 38));
  $("elevation").style.aspectRatio = `${p.width * 44} / ${p.height * 38}`;
  for (let y = p.height - 1; y >= 0; y--) {
    for (let x = 0; x < p.width; x++) {
      const i = y * p.width + x;
      const kind = p.fronts[i];
      const b = button($("grid"), "", () => cycle(i), `bay-${i}`, `Bay ${i + 1}: ${kinds[kind]}`);
      const sample = document.createElement("span");
      b.className = sample.className = "kind" + kind;
      $("elevation").append(sample);
    }
  }
  for (const [label, count, rate] of priceLines(p, s.counts)) {
    const term = document.createElement("dt");
    const cost = document.createElement("dd");
    term.textContent = label === "Base" ? label : `${label} (${count} × ${euro(rate)})`;
    cost.textContent = euro(count * rate);
    $("price-lines").append(term, cost);
  }
  if (scene && !$("view").hidden) {
    try {
      scene.draw(p, decor);
    } catch (error) {
      console.warn("Could not draw the 3D preview", error);
      setPreviewAvailable(false);
    }
  }
  if (focus && document.activeElement === document.body) {
    const control = $(focus);
    (control?.disabled ? control.parentElement.querySelector("button:not(:disabled)") : control)?.focus();
  }
}
$("reset").onclick = () => {
  scene?.reset();
  $("rotate").setAttribute("aria-pressed", "false");
};
$("rotate").onclick = () => $("rotate").setAttribute("aria-pressed", scene.spin());
$("decor").onclick = () => {
  decor = !decor;
  $("decor").setAttribute("aria-pressed", String(decor));
  render();
};
$("clear").onclick = () => {
  p = structuredClone(initial);
  render();
  $("reset").click();
};
$("save").onclick = () => save(p);
$("share").onclick = () => share(p);
$("export").onclick = () => {
  const s = summary(p);
  const lines = [
    "Forma / Linea",
    s.dimensions + " (W × H × D)",
    s.material,
    ...priceLines(p, s.counts).map(([label, count, rate]) =>
      label === "Base" ? `Base: €${rate}` : `${count} ${label.toLowerCase()} × €${rate}`,
    ),
    `Estimate: €${s.total} (decor excluded)`,
    "Layout from bottom row, left to right:",
    ...Array.from({ length: p.height }, (_, i) =>
      p.fronts
        .slice(i * p.width, (i + 1) * p.width)
        .map((n) => kinds[n])
        .join(" | "),
    ),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\n")], { type: "text/plain" }),
  );
  a.download = "Linea.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
restore(p).then((value) => {
  p = value;
  render();
});
