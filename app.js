import "@fontsource-variable/manrope";
import "./style.css";
import { initial, resize, summary, kinds, finishes } from "./model";
import { save, restore, share } from "./storage";
import { studio } from "./studio";
const $ = (id) => document.getElementById(id);
let p = structuredClone(initial),
  decor = true;
function cycle(i) {
  p.fronts[i] = (p.fronts[i] + 1) % 3;
  render();
}
const scene = studio($("view"), cycle);
function button(parent, label, click) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = click;
  parent.append(b);
  return b;
}
function render() {
  const s = summary(p);
  $("size").textContent = s.dimensions;
  $("material").textContent = s.material;
  $("price").textContent = "€" + s.total.toLocaleString("en-US");
  for (const id of ["grid", "steps", "colors"]) $(id).replaceChildren();
  for (const [key, name, min, max] of [
    ["width", "Columns", 2, 5],
    ["height", "Rows", 1, 4],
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
    button(row, "−", () => change(-1)).disabled = p[key] === min;
    row.append(String(p[key]));
    button(row, "+", () => change(1)).disabled = p[key] === max;
    $("steps").append(row);
  }
  finishes.forEach(([name, color], i) => {
    const b = button($("colors"), p.finish === i ? "✓" : "", () => {
      p.finish = i;
      render();
    });
    b.style.background = color;
    b.title = name;
    b.setAttribute("aria-label", name);
    b.setAttribute("aria-pressed", i === p.finish);
  });
  $("grid").style.gridTemplateColumns = `repeat(${p.width},1fr)`;
  for (let y = p.height - 1; y >= 0; y--)
    for (let x = 0; x < p.width; x++) {
      const i = y * p.width + x;
      const b = button($("grid"), ["", "•", "━"][p.fronts[i]], () => cycle(i));
      b.className = "kind" + p.fronts[i];
      b.title = `Bay ${i + 1}: ${kinds[p.fronts[i]]}`;
      b.setAttribute("aria-label", b.title);
    }
  scene.draw(p, decor);
}
$("reset").onclick = () => {
  scene.reset();
  $("rotate").classList.remove("on");
};
$("rotate").onclick = () => $("rotate").classList.toggle("on", scene.spin());
$("decor").onclick = () => {
  decor = !decor;
  $("decor").textContent = "Styling: " + (decor ? "on" : "off");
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
    `Base: €80`,
    `${p.fronts.length} bays × €${79 + finishes[p.finish][2]}`,
    `${s.counts[1]} doors × €38`,
    `${s.counts[2]} drawer sets × €69`,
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
