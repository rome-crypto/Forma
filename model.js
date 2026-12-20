export const initial = {
  width: 4,
  height: 2,
  finish: 0,
  fronts: [1, 0, 2, 1, 0, 1, 0, 0],
};
export const finishes = [
  ["Natural oak", "#cf9e68", 0],
  ["Walnut", "#815139", 29],
  ["Chalk", "#f5f2e8", 15],
  ["Graphite", "#3b3e40", 18],
];
export const kinds = ["Open", "Door", "Drawers"];
export function valid(p) {
  return (
    !!p &&
    Object.keys(p).length === 4 &&
    [2, 3, 4, 5].includes(p.width) &&
    [1, 2, 3, 4].includes(p.height) &&
    [0, 1, 2, 3].includes(p.finish) &&
    Array.isArray(p.fronts) &&
    p.fronts.length === p.width * p.height &&
    p.fronts.every((n) => [0, 1, 2].includes(n))
  );
}
export function summary(p) {
  const counts = kinds.map((_, i) => p.fronts.filter((n) => n === i).length);
  return {
    dimensions: `${p.width * 44} × ${p.height * 38 + 14} × 36 cm`,
    material: finishes[p.finish][0],
    counts,
    total: priceLines(p, counts).reduce((total, [, count, price]) => total + count * price, 0),
  };
}
export function priceLines(p, counts) {
  return [
    ["Base", 1, 80],
    ["Bays", p.fronts.length, 79 + finishes[p.finish][2]],
    ["Doors", counts[1], 38],
    ["Drawer sets", counts[2], 69],
  ];
}
export function resize(p, width, height) {
  const fronts = Array.from({ length: width * height }, (_, i) =>
    i % width < p.width
      ? (p.fronts[Math.floor(i / width) * p.width + (i % width)] ?? 0)
      : 0,
  );
  return { ...p, width, height, fronts };
}
