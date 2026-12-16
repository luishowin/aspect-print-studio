// Quiet wave-line panels that stand in until real artwork is supplied.
function random(seed) {
  let s = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}

export function placeholder({ id, palette: [ground, line, light] }, { width, height }) {
  const w = 600, h = Math.round((w * height) / width), r = random(id);
  for (let i = 0; i < 4; i++) r();
  const amp = 22 + r() * 46, freq = 0.75 + r() * 0.8, phase = r() * 6.28;
  const top = h * (0.4 + r() * 0.16), count = 9 + Math.floor(r() * 5), gap = (h * 1.08 - top) / count;
  const tilt = (r() - 0.5) * 90, cx = w * (0.2 + r() * 0.6), radius = w * (0.17 + r() * 0.13);
  const wave = (base, k) => {
    let d = "";
    for (let x = -20; x <= w + 20; x += 20) {
      const y = base + tilt * (x / w - 0.5) + Math.sin((x / w) * 6.28 * freq + phase + k * 0.13) * amp * (1 - k * 0.035);
      d += `${d ? "L" : "M"}${x} ${y.toFixed(1)}`;
    }
    return d;
  };
  const lines = Array.from({ length: count }, (_, k) => `<path d="${wave(top + k * gap, k)}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><rect width="${w}" height="${h}" fill="${ground}"/><circle cx="${cx.toFixed(0)}" cy="${(top * 0.56).toFixed(0)}" r="${radius.toFixed(0)}" fill="${light}"/><path d="${wave(top, 0)}V${h}H-20Z" fill="${ground}"/><path d="${wave(top, 0)}V${h}H-20Z" fill="${line}" opacity=".13"/><g fill="none" stroke="${line}" stroke-width="2.2" stroke-linejoin="round">${lines}</g></svg>`;
}
