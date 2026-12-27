/* A small CPU textile shader. No files, timers, or WebGL context required. */
(function () {
  'use strict';
  const buffers = new WeakMap();
  const TAU = 2 * Math.PI;
  const clamp = (x, lo, hi) => x < lo ? lo : x > hi ? hi : x;
  const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const bell = x => Math.exp(-x * x);
  const cos = Math.cos, sin = Math.sin, sqrt = Math.sqrt, abs = Math.abs;
  const phase = new Float32Array(4096);
  for (let k = 0; k < phase.length; k++) phase[k] = sin(TAU * k / 4096);
  const wave = a => phase[((a * (4096 / TAU)) | 0) & 4095];
  const px = [], py = [];
  for (let j = 0; j < 5; j++) {
    px.push(sin(TAU * j / 5));
    py.push(-cos(TAU * j / 5));
  }

  // Height is measured in screen heights, independently of pixel resolution.
  function drape(w, h) {
    const z = new Float32Array(w * h);
    for (let row = 0, i = 0; row < h; row++) {
      const y = (row + .5) / h - .5;
      const a = y * .345 - .024 * sin(5.1 * y + .3);
      const b = .028 * sin(y * 4.7 - 1.5) + y * .15;
      const c = .077 * sin(y * 3.2 - .7) - y * .24;
      const d = .030 * sin(y * 8.7) - y * .26;
      const s = .085 + .024 * sin(y * 6 + .8);
      const t = .044 + .019 * sin(y * 5 + .4);
      const q = bell(2.0 * (y + .43));
      const f = bell(2.25 * (y - .22));
      const e = bell(2.35 * (y - .45));
      for (let col = 0; col < w; col++, i++) {
        const x = (col + .5 - w / 2) / h;
        // Soft ridges with narrow valleys, fanning out from the top edge.
        const r1 = x + b + .37, r2 = x + a + .105;
        const r3 = x + c - .255, r4 = x + d - .54;
        const diag = y - .57 * x - .44 + .046 * sin(7 * x);
        z[i] =
          .031 * sin(9.3 * x + y * 2.9 + .25) +
          .024 * sin(12.7 * x - y * 3.6 + 1.15) -
          .069 * bell((r1 + .065) / (.078 + .056 * y)) +
          .022 * bell(r1 / .065) -
          .085 * (.62 + .38 * f) * bell(r2 / s) +
          .013 * f * bell((r2 + .051) / .029) +
          .046 * q * bell((x + .29 * y + .015) / .073) -
          .072 * bell(r3 / t) +
          .036 * bell((r3 + .060) / .072) +
          .059 * bell(r4 / .071) -
          .022 * bell((r4 - .065) / .039) +
          .052 * e * bell(diag / .055) * bell((x + .32) / .27) +
          .020 * q * bell((y + .39 + x * .42) / .040) * bell((x + .31) / .25);
      }
    }
    return z;
  }

  // One set of pigment and yarn equations for the flat maps and draped cloth.
  function prepare(cache, flat) {
    const {w, h} = cache;
    const n = w * h;
    const z = flat ? null : drape(w, h);
    const channels = new Uint8ClampedArray(n * 4); // RGB + dry roughness
    const normals = new Int8Array(n * 2);
    const geo = flat ? null : new Float32Array(n * 3);
    const grid = flat ? null : new Uint8Array(n);
    const down = new Float32Array(w);
    const aa = h / 1.04;
    let seed = 782094;
    for (let row = 0, i = 0; row < h; row++) {
      const y = (row + .5) / h - .5;
      let across = 0;
      const sx = .011 * sin(y * 6.6 + .4);
      for (let col = 0; col < w; col++, i++) {
        const x = (col + .5 - w / 2) / h;
        let u = x * .842, v = (y - .024) * .842;
        if (!flat) {
          const X = (z[col ? i - 1 : i] - z[col + 1 < w ? i + 1 : i]) * (.5 * h);
          const Y = (z[row ? i - w : i] - z[row + 1 < h ? i + w : i]) * (.5 * h);
          geo[3 * i] = X;
          geo[3 * i + 1] = Y;
          geo[3 * i + 2] = clamp(.948 + z[i] * .84, .79, 1.025);
          // Accumulate cloth length so stripes compress as the fold turns away.
          across += (sqrt(1 + X * X) - 1) / h;
          down[col] += (sqrt(1 + Y * Y) - 1) / h;
          u += (across - .079 - x * .13) * .33 + sx - .126 * z[i];
          v += (down[col] - .012 - y * .022) * .125 + .009 * sin(x * 6.7) - .125 * z[i];
          const U = (u + .25 * z[i]) * 25;
          const V = (v + .46 * z[i]) * 25;
          const du = abs(U - Math.round(U)) * h / (21 * sqrt(1 + X * X));
          const dv = abs(V - Math.round(V)) * h / (21 * sqrt(1 + Y * Y));
          grid[i] = 255 * smooth(1.06 - Math.min(du, dv));
        }
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
        const grain = seed / 2147483648;
        // A small variation in thread spacing prevents perfect digital stripes.
        const a = TAU * 128 * u + .37 * wave(74 * v + 29 * u) + .4 * grain;
        const b = TAU * 131 * v + .41 * wave(56 * u - 31 * v) - .4 * grain;
        const ca = wave(a + TAU*.25), cb = wave(b + TAU*.25), sa = wave(a), sb = wave(b);
        const alt = .5 + .5 * wave(a * .5 + TAU * .25) * wave(b * .5 + TAU * .25);
        const yarn = ca * alt + cb * (1 - alt);
        const uInk = u + .00039 * grain, vInk = v - .00028 * grain;
        const stripe = (u + .5) * 96;
        const pin = smooth(.5 + (.14 - abs(stripe - Math.round(stripe))) * aa / 96);
        let flower = 0;
        for (let j = 0; j < 5; j++) {
          const along = uInk * px[j] + vInk * py[j];
          if (along <= .013 || along >= .393) continue;
          const side = uInk * py[j] - vInk * px[j];
          if (abs(side) > .166) continue;
          const width = .123 + .035 * clamp((along - .202) / .18, -1, 1);
          const dx = (side - .0042 * sin(9 * along + j * 2.4)) / width;
          const dy = (along - .202) / .187;
          const p = smooth(.5 + (1 - dx * dx - dy * dy) * aa * .075);
          if (p > flower) flower = p;
        }
        const heart = smooth(.5 + (.0635 - sqrt(uInk * uInk + vInk * vInk)) * aa);
        const blue = flower * (1 - heart), base = (1 - flower) * (1 - heart);
        const tooth = 1.7 * yarn + 3.2 * grain;
        const p = i * 4;
        channels[p]     = (249 - pin * 81) * base + 9 * blue + 255 * heart + tooth;
        channels[p + 1] = (251 - pin * 52) * base + 51 * blue + 88 * heart + tooth;
        channels[p + 2] = (253 - pin * 23) * base + 186 * blue + 17 * heart + tooth;
        channels[p + 3] = 185 - 57 * blue - 71 * heart + 5 * yarn + grain * 5;
        const yarnDepth = 1 - .16 * flower;
        normals[2 * i]     = yarnDepth * (sa * (13 + 35 * alt) + 8 * grain + 6 * sb);
        normals[2 * i + 1] = yarnDepth * (sb * (48 - 35 * alt) - 7 * grain - 5 * sa);
      }
    }
    return {channels, normals, geo, grid};
  }

  function maps(data, tex, view, strength, roughness) {
    const {channels: rgb, normals} = tex;
    for (let i = 0; i < data.length; i += 4) {
      if (view === 'normal') {
        const x = normals[i >> 1] * strength / 128;
        const y = -normals[(i >> 1) + 1] * strength / 128; // +Y is up
        const f = 127.5 / sqrt(1 + x * x + y * y);
        data[i] = 127.5 + x * f;
        data[i + 1] = 127.5 + y * f;
        data[i + 2] = 127.5 + f;
      } else if (view === 'rough') {
        data[i] = data[i + 1] = data[i + 2] = rgb[i + 3] * roughness / .64;
      } else {
        data[i] = rgb[i]; data[i + 1] = rgb[i + 1]; data[i + 2] = rgb[i + 2];
      }
      data[i + 3] = 255;
    }
  }

  function lightCloth(data, tex, view, light, strength, roughness) {
    const {channels: rgb, normals, geo, grid} = tex;
    const lx = .85 * light, ly = -.37, lz = sqrt(1 - lx * lx - ly * ly);
    const half = 1 / sqrt(2 + 2 * lz);
    const power = strength / 128, scale = roughness / (.64 * 255);
    const studio = 96 * (1 - roughness) * (1 - roughness);
    for (let i = 0, p = 0, g = 0; p < data.length; i++, p += 4, g += 3) {
      let nx = geo[g], ny = geo[g + 1];
      if (view === 'wire') {
        const value = (nx * lx + ny * ly + lz) / sqrt(1 + nx * nx + ny * ny);
        const lightness = (.64 + .36 * value) * geo[g + 2];
        const k = grid[i] / 255;
        data[p] = (216 - 193 * k) * lightness;
        data[p + 1] = (231 - 159 * k) * lightness;
        data[p + 2] = (247 - 92 * k) * lightness;
        data[p + 3] = 255;
        continue;
      }
      nx += normals[i * 2] * power;
      ny += normals[i * 2 + 1] * power;
      const nz = 1 / sqrt(1 + nx * nx + ny * ny);
      const dot = (nx * lx + ny * ly + lz) * nz;
      const h = (dot + nz) * half;
      const r = clamp(rgb[p + 3] * scale, .06, 1);
      // Wrapped diffuse and a broadening, energy-limited specular lobe.
      const diffuse = (.38 + .62 * sqrt(Math.max(0, dot + .14))) * geo[g + 2];
      const a = .006 + r * r * r * r * .62;
      const d = 1 + (a - 1) * h * h;
      let spec = Math.max(dot, 0) * (2.75 * a / (d * d + a * .013)) * (1 - r * .43);
      // An elongated studio light makes the gloss slider legible at projector scale.
      const dx = geo[g] - lx / (1 + lz), dy = geo[g + 1] - ly / (1 + lz);
      const band = 1 + (dx * dx + .18 * dy * dy) / (.011 + .14 * r * r);
      spec += studio / (band * band);
      const fill = (1 - nz) * 8;
      data[p] = rgb[p] * diffuse + spec + fill;
      data[p + 1] = rgb[p + 1] * diffuse + spec + fill * 1.35;
      data[p + 2] = rgb[p + 2] * diffuse + spec + fill * 2.15;
      data[p + 3] = 255;
    }
  }

  window.drawSwatch = function (canvas, options = {}) {
    const w = canvas.width, h = canvas.height;
    if (!w || !h) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let cache = buffers.get(canvas);
    if (!cache || cache.w !== w || cache.h !== h) {
      cache = {w, h, pixels: ctx.createImageData(w, h)};
      buffers.set(canvas, cache);
    }
    const view = options.view || 'fabric';
    const light = clamp(options.light ?? -.58, -1, 1);
    const strength = clamp(options.strength ?? 1, 0, 2);
    const roughness = clamp(options.roughness ?? .64, .08, 1);
    if (view === 'fabric' || view === 'wire') {
      if (!cache.cloth) cache.cloth = prepare(cache, false);
      lightCloth(cache.pixels.data, cache.cloth, view, light, strength, roughness);
    } else {
      if (!cache.flat) cache.flat = prepare(cache, true);
      maps(cache.pixels.data, cache.flat, view, strength, roughness);
    }
    ctx.putImageData(cache.pixels, 0, 0);
  };
}());
