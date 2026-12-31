import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { APIRequestContext, Page } from '@playwright/test';
import { RAW, test } from './kit-vi.ts';
import { signInPage } from '../tests/e1/e1.ts';
import { settled, snap, tapEdge, waitScene } from '../tests/e3/e3.ts';
import { play } from '../tests/e3/h3d-play.ts';

/**
 * K-GEOEX57: video trình bày đầy đủ tính năng hình 3D. Mỗi mục là một test (một clip, quay lại riêng được bằng -g),
 * mỗi bước: lời đọc + khung đỏ/mũi tên/chữ đỏ → thao tác thật → giữ hình. Lời: v6-3d.lines.tsv; cắt cảnh: v6-3d.shots.py; ghép: v6-3d.assemble.py.
 * Kịch bản: artifacts/GEO/work/hinh3d/DEMO-3D-KICH-BAN.md.
 */
const SIZE = { width: 1440, height: 1200 }; // cao 1200: bảng Hình mở không đẩy thanh công cụ ra ngoài (soát #15)
test.use({ viewport: SIZE, video: { mode: 'on', size: SIZE } });
test.describe.configure({ mode: 'parallel' }); // mỗi cảnh một test độc lập: --workers=2, --grep scene-NN

/** Con trỏ giả (video headless không có con trỏ). */
const CURSOR = () => {
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.style.cssText =
      'position:fixed;left:-99px;top:0;width:22px;height:22px;margin:-11px;border-radius:50%;background:rgba(255,140,0,.55);border:2px solid #b45309;z-index:2147483647;pointer-events:none';
    document.body.appendChild(c);
    const move = (e: PointerEvent) => {
      c.style.left = `${e.clientX}px`;
      c.style.top = `${e.clientY}px`;
    };
    addEventListener('pointermove', move, true);
    addEventListener('pointerdown', (e) => { move(e); c.style.transform = 'scale(1.7)'; }, true);
    addEventListener('pointerup', () => { c.style.transform = ''; }, true);
  });
};

type Box = { x: number; y: number; w: number; h: number };
/** "pt:A" điểm, "ed:SB" cạnh, "face:SBC" mặt, "fig" cả hình, "t:foot" nút công cụ, "id:..." testid, "css:..." */
type Note = [string, string];

async function boxOf(page: Page, target: string): Promise<Box | null> {
  const [kind, arg = ''] = target.split(/:(.*)/s);
  if (kind === 'pt' || kind === 'ed' || kind === 'face' || kind === 'fig') {
    const s = await snap(page);
    const names = kind === 'fig' ? s.points.map((p) => p.name) : (arg.match(/[A-Z][′\d]*/g) ?? []);
    const pts = names.map((n) => s.points.find((p) => p.name === n)?.screen).filter(Boolean) as number[][];
    if (!pts.length) return null;
    const xs = pts.map((p) => p[0]!);
    const ys = pts.map((p) => p[1]!);
    const pad = kind === 'pt' ? 20 : 12;
    return { x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, w: Math.max(...xs) - Math.min(...xs) + 2 * pad, h: Math.max(...ys) - Math.min(...ys) + 2 * pad };
  }
  const loc = kind === 't' ? page.getByTestId(`viewer-tool-${arg}`) : kind === 'id' ? page.getByTestId(arg) : page.locator(arg);
  if (!(await loc.first().isVisible().catch(() => false))) return null;
  await loc.first().scrollIntoViewIfNeeded();
  const b = await loc.first().boundingBox();
  return b ? { x: b.x - 5, y: b.y - 5, w: b.width + 10, h: b.height + 10 } : null;
}

/** Khung đỏ quanh đích, chữ đỏ đặt chỗ ít che hình nhất, mũi tên nối hai cái. */
async function annotate(page: Page, notes: Note[]): Promise<string> {
  const items: Array<{ box: Box; text: string }> = [];
  for (const [target, text] of notes) {
    const box = await boxOf(page, target);
    if (box) items.push({ box, text });
    else console.log('KHÔNG THẤY ĐÍCH CHÚ THÍCH', target);
  }
  const fig = await boxOf(page, 'fig').catch(() => null);
  return page.evaluate(
    ({ items, fig }) => {
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('width', String(innerWidth));
      svg.setAttribute('height', String(innerHeight));
      svg.style.cssText = 'position:fixed;left:0;top:0';
      document.body.appendChild(svg);
      const el = (tag: string, a: Record<string, string | number>) => {
        const e = document.createElementNS(NS, tag);
        for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
        svg.appendChild(e);
        return e;
      };
      type B = { x: number; y: number; w: number; h: number };
      const over = (a: B, b: B) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      const points = [...document.querySelectorAll('.gv-point, .gv-mline, .gv-trace, .gv-right')].map((n) => {
        const r = n.getBoundingClientRect();
        return { x: r.x - 4, y: r.y - 4, w: r.width + 8, h: r.height + 8 };
      });
      const placed: B[] = items.map((i) => i.box);
      for (const { box, text } of items) {
        const t = el('text', { x: 0, y: 0, fill: '#d40000', 'font-size': 24, 'font-weight': 800, 'font-family': 'system-ui, sans-serif' }) as SVGTextElement;
        t.textContent = text;
        const w = t.getComputedTextLength() + 24;
        const h = 42;
        const cx = box.x + box.w / 2;
        const cy = box.y + box.h / 2;
        const cands: B[] = [];
        for (const gap of [40, 90, 160, 260]) {
          for (const dx of [0, -180, 180, -340, 340]) {
            cands.push({ x: cx - w / 2 + dx, y: box.y - gap - h, w, h }, { x: cx - w / 2 + dx, y: box.y + box.h + gap, w, h });
          }
          for (const dy of [0, -90, 90]) cands.push({ x: box.x - gap - w, y: cy - h / 2 + dy, w, h }, { x: box.x + box.w + gap, y: cy - h / 2 + dy, w, h });
        }
        const score = (c: B) => {
          let s = 0;
          if (c.x < 96 || c.y < 60 || c.x + c.w > innerWidth - 8 || c.y + c.h > innerHeight - 8) s += 1e9;
          for (const p of placed) s += over(c, p) * 100;
          for (const p of points) s += over(c, p) * 30;
          if (fig) s += over(c, fig) * 2;
          return s + Math.hypot(c.x + c.w / 2 - cx, c.y + c.h / 2 - cy) * 6;
        };
        const at = cands.reduce((a, b) => (score(b) < score(a) ? b : a));
        placed.push(at);
        el('rect', { x: box.x, y: box.y, width: box.w, height: box.h, rx: 10, fill: 'none', stroke: '#d40000', 'stroke-width': 4 });
        const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
        const to = { x: clamp(at.x + at.w / 2, box.x, box.x + box.w), y: clamp(at.y + at.h / 2, box.y, box.y + box.h) };
        const from = { x: clamp(to.x, at.x, at.x + at.w), y: clamp(to.y, at.y, at.y + at.h) };
        const len = Math.hypot(to.x - from.x, to.y - from.y);
        if (len > 14) {
          const ux = (to.x - from.x) / len;
          const uy = (to.y - from.y) / len;
          el('line', { x1: from.x, y1: from.y, x2: to.x - ux * 12, y2: to.y - uy * 12, stroke: '#d40000', 'stroke-width': 4 });
          el('polygon', { points: `${to.x},${to.y} ${to.x - ux * 18 - uy * 9},${to.y - uy * 18 + ux * 9} ${to.x - ux * 18 + uy * 9},${to.y - uy * 18 - ux * 9}`, fill: '#d40000' });
        }
        el('rect', { x: at.x, y: at.y, width: at.w, height: at.h, rx: 8, fill: '#fffdf2', stroke: '#d40000', 'stroke-width': 2 });
        t.setAttribute('x', String(at.x + 12));
        t.setAttribute('y', String(at.y + 29));
        svg.appendChild(t);
      }
      const out = new XMLSerializer().serializeToString(svg);
      svg.remove();
      return out;
    },
    { items, fig },
  );
}

async function cover(page: Page, html: string, bg: string) {
  await page.evaluate(
    ({ html, bg }) => {
      document.getElementById('__cover')?.remove();
      const d = document.createElement('div');
      d.id = '__cover';
      d.style.cssText = `position:fixed;inset:0;z-index:2147483647;background:${bg};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,sans-serif;text-align:center`;
      d.innerHTML = html;
      document.body.appendChild(d);
    },
    { html, bg },
  );
}
const uncover = (page: Page) => page.evaluate(() => document.getElementById('__cover')?.remove());

interface Demo {
  chapter(code: string): Promise<void>;
  step(label: string, fn: () => Promise<unknown>): Promise<boolean>;
}

function director(page: Page, demo: Demo) {
  const dur = JSON.parse(readFileSync(path.join(process.env.GEO_VOICE_DIR!, 'dur.json'), 'utf8')) as Record<string, number>;
  const wait = (ms: number) => page.waitForTimeout(ms);
  // nhật ký chú thích: SVG (toạ độ đã tính) + mốc n<k> hiện, n- tắt; vẽ ở bước ghép nên sửa chú thích không cần quay
  const svgs: string[] = [];
  const note = async (notes: Note[]) => {
    svgs.push(await annotate(page, notes));
    writeFileSync(path.join(RAW, `${test.info().title.split('|')[0]!.trim()}.notes.json`), JSON.stringify(svgs));
    await demo.chapter(`n${svgs.length - 1}`);
  };
  const unnote = () => demo.chapter('n-');

  /** Một câu đọc: chú thích đích → thao tác → (chú thích kết quả) → giữ tới khi đọc xong và kết quả đứng ≥ 2,4 s. */
  async function step(code: string, o: { note?: Note[]; act?: () => Promise<unknown>; after?: Note[] } = {}) {
    const start = Date.now();
    await demo.chapter(code);
    const d = dur[code]!;
    let done = start;
    await demo.step(code, async () => {
      if (o.note) await note(o.note);
      if (o.act) {
        await wait(o.note ? Math.min(3200, d * 450) : 600);
        await unnote();
        await o.act();
        done = Date.now();
        if (o.after) await note(o.after);
      }
    });
    const end = Math.max(start + (d + 0.9) * 1000, done + 2300);
    await wait(Math.max(0, end - Date.now()));
    await unnote();
    await demo.chapter('_'); // hết cảnh của câu này (ghép kiểm lời đọc nằm trọn trong cảnh)
  }

  async function moveTo(target: string) {
    const b = await boxOf(page, target);
    if (b) await page.mouse.move(b.x + b.w / 2, b.y + b.h / 2, { steps: 22 });
  }
  async function click(testId: string) {
    const b = page.getByTestId(testId);
    await b.scrollIntoViewIfNeeded({ timeout: 6000 });
    await moveTo(`id:${testId}`);
    await wait(350);
    await b.click({ timeout: 6000 });
    await wait(700);
  }
  /** Chạm vật / bấm phép như ca e2e (h3d-play), con trỏ đi tới điểm, cạnh trước. */
  async function go(...steps: string[]) {
    for (const s of steps) {
      if (s.startsWith('>')) {
        const [tool, choice] = s.slice(1).split(':');
        await click(`viewer-tool-${tool}`);
        if (choice !== undefined) await click(`viewer-tool-choice-${choice}`);
      } else {
        if (/^[A-Z][′\d]*$/.test(s)) await moveTo(`pt:${s}`);
        else if (/^([A-Z][′]?){2}$/.test(s)) await moveTo(`ed:${s}`);
        await play(page, [s]);
        await wait(650);
      }
    }
    await settled(page);
  }
  const esc = () => go('esc');
  /** Kéo chậm trên chỗ trống của khung hình (xoay). */
  async function orbit(dx: number, dy: number, from?: [number, number]) {
    const v = from ? null : (await snap(page)).viewport;
    const [x, y] = from ?? [v!.left + v!.width * 0.8, v!.top + v!.height * 0.82];
    await page.mouse.move(x, y, { steps: 10 });
    await page.mouse.down();
    for (let i = 1; i <= 45; i++) {
      await page.mouse.move(x + (dx * i) / 45, y + (dy * i) / 45);
      await wait(35);
    }
    await page.mouse.up();
    await wait(500);
  }
  async function sheet(open: boolean) {
    const has = await page.getByTestId('viewer-params').isVisible().catch(() => false);
    if (has !== open) await click(open ? 'viewer-bar-params' : 'viewer-sheet-close');
    await settled(page);
  }
  /** Kéo thanh trượt chậm tới từng mức (0..1 theo bề rộng thanh). */
  async function slide(testId: string, ...fracs: number[]) {
    const s = page.getByTestId(testId);
    await s.scrollIntoViewIfNeeded();
    const b = (await s.boundingBox())!;
    const [min, max, val] = await s.evaluate((e: HTMLInputElement) => [Number(e.min), Number(e.max), Number(e.value)]);
    let x = b.x + 8 + ((b.width - 16) * (val! - min!)) / (max! - min!);
    const y = b.y + b.height / 2;
    await page.mouse.move(x, y, { steps: 15 });
    await page.mouse.down();
    for (const f of fracs) {
      const to = b.x + 8 + (b.width - 16) * f;
      for (let i = 1; i <= 30; i++) {
        await page.mouse.move(x + ((to - x) * i) / 30, y);
        await wait(50);
      }
      x = to;
      await wait(500);
    }
    await page.mouse.up();
    await wait(400);
  }

  /** Vào màn, nháy đồng bộ (mux tìm khung tím để khớp mốc), thẻ tiêu đề mục. */
  async function open(request: APIRequestContext, url: string, code: string, num: string, title: string, bullets: string[]) {
    await page.addInitScript(CURSOR);
    await signInPage(page, request, 'F-GEO-020', '11A1');
    await page.goto(url);
    await page.waitForLoadState('networkidle').catch(() => {});
    await wait(900);
    const html = `<div style="font-size:30px;font-weight:700;color:#c5d82f;letter-spacing:2px">${num}</div><div style="font-size:64px;font-weight:800;margin:18px 80px">${title}</div>${bullets.map((b) => `<div style="font-size:30px;line-height:1.7">${b}</div>`).join('')}`;
    await demo.chapter('sync');
    await cover(page, '', '#ff00ff');
    await wait(900);
    await cover(page, html, '#14241f');
    await step(code);
    await uncover(page);
    await wait(500);
  }
  return { step, note, unnote, click, go, esc, orbit, sheet, slide, open, moveTo, wait };
}

/** Mở màn khám phá một loại hình, bảng Hình đóng, chưa vẽ gì. */
async function fresh(page: Page) {
  await waitScene(page);
  await page.getByTestId('viewer-sheet-close').click({ timeout: 4000 }).catch(() => {});
  await settled(page);
}

test('scene-00 | Mở đầu', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/tu-hoc', 'a0', 'GEO · HÌNH 3D', 'Dựng hình, xoay, vẽ thêm, cắt và đo', ['Hình học không gian THPT trên trình duyệt', 'Thao tác thật trên hệ thống, dữ liệu mẫu']);
  const toc = ['1. Dựng hình và đổi loại hình', '2. Đổi đáy và kích thước', '3. Góc nhìn', '4. Điểm và đường', '5. Vuông góc, song song, hình chiếu', '6. Giao điểm, giao tuyến, mặt phẳng', '7. Cắt khối, thiết diện', '8. Đo độ dài, góc, thể tích', '9. Khối tròn xoay, mặt cầu, tiếp tuyến', '10. Hoàn tác và quản lý hình vẽ', '11. Không gian Oxyz'];
  await cover(page, `<div style="font-size:52px;font-weight:800;margin-bottom:24px">Mục lục</div>${toc.map((t) => `<div style="font-size:32px;line-height:1.75;width:760px;text-align:left">${t}</div>`).join('')}`, '#14241f');
  await d.step('a1');
  await d.step('a2');
});

test('scene-01 | Dựng hình và đổi loại hình', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/tu-hoc', 'b0', 'MỤC 1', 'Dựng hình mới và đổi loại hình', ['Chóp · tứ diện · lăng trụ · hộp · lập phương', 'Nón · trụ · cầu']);
  await d.step('b1', {
    note: [['id:e2-shape-pyramid', 'Chọn thẻ "Hình chóp"']],
    act: async () => {
      await d.click('e2-shape-pyramid');
      await waitScene(page);
      await settled(page);
    },
  });
  await d.sheet(false);
  await d.step('b2', { note: [['pt:S', 'Đỉnh S'], ['ed:AB', 'Cạnh khuất: nét đứt']], act: async () => d.orbit(160, 0), after: [['fig', 'Hình chóp S.ABCD']] });
  await d.step('b3', {
    note: [['id:e4-explore-restart', 'Bấm 2 lần: dựng lại hình mới']],
    act: async () => {
      await d.click('e4-explore-restart');
      await d.wait(900);
      await d.click('e4-explore-restart');
      await fresh(page);
    },
  });
  await d.sheet(true);
  const shape = async (code: string, id: string, text: string, result: string, turn = 120) => {
    await d.sheet(true);
    await page.getByTestId(`viewer-solid-${id}`).scrollIntoViewIfNeeded();
    await d.step(code, {
      note: [[`id:viewer-solid-${id}`, text]],
      act: async () => {
        await d.click(`viewer-solid-${id}`);
        await settled(page);
        await d.sheet(false); // bảng mở thì trang cao hơn cửa sổ: hình và thanh công cụ bị khuất đáy
        await d.click('viewer-zoom-fit'); // đổi khối xong hình có thể tràn khung
        if (id === 'tetra') await d.click('viewer-zoom-out'); // xoay sau khi Vừa khung thì đỉnh B của tứ diện ra ngoài khung: thu nhỏ một nấc trước
        await settled(page);
        await d.orbit(turn, 0);
      },
      after: [['id:viewer-canvas', result]],
    });
  };
  await shape('b4', 'tetra', 'Đổi hình: Tứ diện', 'Tứ diện: 4 mặt tam giác');
  await shape('b5', 'prism', 'Lăng trụ', 'Hai đáy song song, bằng nhau', -120);
  await shape('b6', 'box', 'Hình hộp', 'Hộp: 3 cặp mặt song song');
  await d.sheet(true);
  await page.getByTestId('viewer-base-square').scrollIntoViewIfNeeded();
  await d.step('b7', {
    note: [['id:viewer-base-square', 'Đáy: Vuông']],
    act: async () => {
      await d.click('viewer-base-square');
      await d.click('viewer-given-equal');
      await settled(page);
      await d.wait(900);
      await d.sheet(false);
      await d.click('viewer-zoom-fit');
    },
    after: [['fig', 'Mọi cạnh bằng nhau: lập phương']],
  });
  await shape('b8', 'cone', 'Hình nón', 'Đỉnh, đáy tròn, đường cao, đường sinh');
  await shape('b9', 'cylinder', 'Hình trụ', 'Hai đáy tròn bằng nhau');
  await shape('b10', 'sphere', 'Hình cầu', 'Hình cầu tâm O');
});

test('scene-02 | Đổi đáy và kích thước', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/kham-pha/pyramid', 'c0', 'MỤC 2', 'Đổi đáy và kích thước', ['8 kiểu đáy · thanh trượt · kéo đỉnh · số đo tự tính']);
  await waitScene(page);
  await d.sheet(true);
  await page.getByTestId('viewer-base-ngon6').scrollIntoViewIfNeeded();
  await d.step('c1', { note: [['css:[data-testid="viewer-section-solid"] .h3d-cards >> nth=1', 'Chọn kiểu đáy']] });
  const base = async (code: string, id: string, text: string) => {
    await page.getByTestId(`viewer-base-${id}`).scrollIntoViewIfNeeded();
    await d.step(code, {
      note: [[`id:viewer-base-${id}`, text]],
      act: async () => {
        await d.click(`viewer-base-${id}`);
        await settled(page);
        await d.orbit(90, 0);
      },
    });
  };
  await base('c2', 'rhombus', 'Đáy hình thoi');
  await base('c3', 'ngon6', 'Đáy lục giác đều');
  await base('c3b', 'square', 'Trở lại đáy vuông');
  await page.getByTestId('viewer-param-h').scrollIntoViewIfNeeded();
  await d.step('c4', { note: [['id:viewer-param-h', 'Kéo "Đường cao"']], act: async () => d.slide('viewer-param-h', 0.85, 0.2, 0.6) });
  await d.step('c5', { note: [['id:viewer-param-a', 'Kéo "Cạnh đáy"']], act: async () => d.slide('viewer-param-a', 0.75, 0.45) });
  await d.sheet(false);
  await d.step('c6', {
    note: [['pt:S', 'Chọn đỉnh S']],
    act: async () => {
      await d.go('S');
      await d.click('viewer-tool-drag-free');
      const s = (await snap(page)).points.find((p) => p.name === 'S')!.screen;
      await d.orbit(110, 70, [s[0]!, s[1]!]);
    },
    after: [['pt:S', 'Đỉnh được kéo tới chỗ mới']],
  });
  await d.esc();
  await d.step('c7', {
    act: async () => {
      await d.sheet(true);
      await page.getByTestId('viewer-section-measure').scrollIntoViewIfNeeded();
    },
    after: [['id:viewer-section-measure', 'Thể tích, diện tích']],
  });
});

test('scene-03 | Góc nhìn', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/kham-pha/pyramid', 'd0', 'MỤC 3', 'Góc nhìn', ['Xoay · phóng to · nhìn từ sáu hướng · nhìn thẳng một mặt · chọn vật phía sau']);
  await fresh(page);
  await d.step('d1', {
    act: async () => {
      await d.orbit(280, 0);
      await d.orbit(-430, 40);
      await d.orbit(100, -90);
    },
    after: [['ed:SA', 'Nét đứt = đang bị khuất']],
  });
  await d.step('d2', {
    note: [['id:viewer-zoom-in', 'Phóng to / thu nhỏ'], ['id:viewer-zoom-fit', 'Vừa khung']],
    act: async () => {
      for (let i = 0; i < 2; i++) await d.click('viewer-zoom-in');
      await d.wait(700);
      for (let i = 0; i < 3; i++) await d.click('viewer-zoom-out');
      await d.wait(700);
      await d.click('viewer-zoom-fit');
    },
  });
  const view = async (code: string, id: string, text: string, result: string) => {
    await d.step(code, {
      note: [['id:viewer-views-toggle', text]],
      act: async () => {
        await d.click('viewer-views-toggle');
        await d.wait(800);
        await d.click(`viewer-view-${id}`);
        await settled(page);
      },
      after: [['fig', result]],
    });
  };
  await view('d3', 'top', 'Góc nhìn → Từ trên', 'Nhìn từ trên xuống');
  await view('d4', 'front', 'Góc nhìn → Từ trước', 'Nhìn từ trước');
  await view('d5', 'home', 'Góc nhìn ban đầu', 'Trở về góc lúc mở');
  await d.step('d6', {
    note: [['face:SCD', 'Chọn mặt (SCD)']],
    act: async () => {
      await d.go('@SCD');
      await d.note([['t:face-view', 'Bấm "Nhìn thẳng"']]);
      await d.wait(1600);
      await d.unnote();
      await d.click('viewer-tool-face-view');
      await settled(page);
    },
    after: [['face:SCD', 'Mặt hiện đúng hình dạng thật']],
  });
  await d.esc();
  await d.click('viewer-views-toggle');
  await d.click('viewer-view-home');
  await settled(page);
  await d.step('d7', {
    note: [['face:SAD', 'Mặt (SAD) nằm phía sau']],
    act: async () => d.go('@SAD'),
    after: [['id:viewer-tool-behind', 'Chọn vật phía sau'], ['id:viewer-picked-0', 'Đã chọn đúng mặt khuất']],
  });
});

test('scene-04 | Điểm và đường', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/kham-pha/pyramid', 'e0', 'MỤC 4', 'Vẽ thêm điểm và đường', ['Trung điểm · chia tỉ lệ · đoạn thẳng · trung tuyến · đường cao · đường tròn']);
  await fresh(page);
  await d.step('e1', {
    note: [['ed:SB', 'Chạm cạnh SB']],
    act: async () => d.go('SB', '>mid'),
    after: [['t:join', 'Điểm mới: trung điểm của SB']],
  });
  await d.esc();
  await d.step('e2', {
    note: [['ed:SC', 'Chạm cạnh SC']],
    act: async () => {
      await d.go('SC', '>ratio');
      await page.getByTestId('viewer-ratio-m').fill('1');
      await page.getByTestId('viewer-ratio-n').fill('2');
      await d.wait(900);
      await d.click('viewer-ratio-ok');
      await settled(page);
    },
    after: [['fig', 'Điểm chia SC theo tỉ lệ 1 : 2']],
  });
  await d.esc();
  const made = async () => (await snap(page)).points.filter((p) => p.user).map((p) => p.name);
  await d.step('e3', {
    note: [['t:segment', 'Công cụ "Đường"']],
    act: async () => {
      const [m, n] = await made();
      await d.click('viewer-tool-segment');
      await d.go(m!, n!);
    },
    after: [['fig', 'Đoạn thẳng nối hai điểm']],
  });
  await d.esc();
  await d.step('e4', {
    note: [['pt:S', 'S'], ['pt:A', 'A'], ['pt:C', 'C']],
    act: async () => d.go('S', 'A', 'C', '>median:0'),
    after: [['fig', 'Trung tuyến từ S']],
  });
  await d.esc();
  await d.step('e5', {
    note: [['face:SAB', 'Tam giác SAB']],
    act: async () => d.go('S', 'A', 'B', '>altitude:0'),
    after: [['fig', 'Đường cao, có ô vuông ở chân']],
  });
  await d.esc();
  await d.step('e6', {
    note: [['face:ABCD', 'Chọn đáy ABCD']],
    act: async () => d.go('@ABCD', '>circle:0'),
    after: [['face:ABCD', 'Đường tròn ngoại tiếp đáy']],
  });
});

test('scene-05 | Vuông góc, song song, hình chiếu', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/kham-pha/pyramid', 'f0', 'MỤC 5', 'Vuông góc, song song, hình chiếu', ['Hình chiếu · đường vuông góc · đường và mặt song song · đoạn vuông góc chung']);
  await fresh(page);
  await d.step('f1', {
    note: [['pt:A', 'Điểm A'], ['face:SBC', 'Mặt (SBC)']],
    act: async () => d.go('A', '@SBC', '>foot'),
    after: [['fig', 'AH vuông góc với (SBC)']],
  });
  await d.step('f2', {
    act: async () => {
      await d.esc();
      await d.orbit(-300, 0);
      await d.orbit(120, -50);
    },
    after: [['pt:H', 'Chân H nằm trên mặt (SBC)']],
  });
  await d.click('viewer-views-toggle');
  await d.click('viewer-view-home');
  await d.step('f3', {
    note: [['pt:S', 'Điểm S'], ['ed:BC', 'Cạnh BC']],
    act: async () => d.go('S', 'BC', '>parallel'),
    after: [['fig', 'Qua S, song song BC']],
  });
  await d.esc();
  await d.click('e4-explore-restart');
  await d.click('e4-explore-restart');
  await fresh(page);
  await d.step('f4', {
    note: [['ed:SA', 'Lấy trung điểm SA']],
    act: async () => {
      await d.go('SA', '>mid');
      await d.esc();
      const m = (await snap(page)).points.find((p) => p.user)!.name;
      await d.go(m, '@ABCD', '>parallel-plane');
    },
    after: [['fig', 'Mặt phẳng song song đáy']],
  });
  await d.esc();
  await d.click('e4-explore-restart');
  await d.click('e4-explore-restart');
  await fresh(page);
  await d.step('f5', {
    note: [['ed:SA', 'SA'], ['ed:BC', 'BC chéo nhau với SA']],
    act: async () => d.go('SA', 'BC', '>common'),
    after: [['fig', 'Đoạn vuông góc chung']],
  });
});

test('scene-06 | Giao điểm, giao tuyến, mặt phẳng', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/kham-pha/pyramid', 'g0', 'MỤC 6', 'Giao điểm, giao tuyến, mặt phẳng', ['Mở rộng cạnh · giao điểm · giao tuyến hai mặt phẳng · mặt phẳng qua ba điểm']);
  await waitScene(page);
  await d.sheet(true);
  await page.getByTestId('viewer-base-trapezoid').scrollIntoViewIfNeeded();
  await d.step('g1', {
    note: [['id:viewer-base-trapezoid', 'Đáy hình thang']],
    act: async () => {
      await d.click('viewer-base-trapezoid');
      await d.sheet(false);
    },
    after: [['ed:AD', 'AD'], ['ed:BC', 'BC không song song AD']],
  });
  const tapAD = async () => {
    await tapEdge(page, 'AD', 0.8);
    await d.wait(700);
  };
  await d.step('g2', {
    note: [['t:extend', '"Mở rộng"'], ['ed:AD', 'rồi chạm cạnh AD']],
    act: async () => {
      await d.click('viewer-tool-extend');
      await tapAD();
    },
    after: [['fig', 'Đường thẳng AD kéo dài']],
  });
  await d.esc();
  await d.step('g3', {
    note: [['ed:AD', 'AD'], ['ed:BC', 'BC']],
    act: async () => {
      await tapAD();
      await d.go('BC', '>meet');
      await d.click('viewer-zoom-fit');
    },
    after: [['fig', 'Giao điểm của AD và BC']],
  });
  await d.esc();
  await d.step('g4', {
    note: [['face:SAD', '(SAD)'], ['face:SBC', '(SBC)']],
    act: async () => d.go('@SAD', '@SBC', '>meet-faces'),
    after: [['fig', 'Giao tuyến của (SAD) và (SBC)']],
  });
  await d.step('g5', {
    act: async () => {
      await d.esc();
      await d.click('viewer-zoom-out');
      await d.orbit(-240, 0);
      await d.orbit(170, -60);
    },
  });
  await d.click('e4-explore-restart');
  await d.click('e4-explore-restart');
  await fresh(page);
  await d.step('g6', {
    note: [['t:plane', 'Công cụ "Mặt phẳng"']],
    act: async () => {
      await d.click('viewer-tool-plane');
      await d.go('S', 'A', 'C');
    },
    after: [['face:SAC', 'Mặt phẳng (SAC)']],
  });
  await d.esc();
  await d.step('g7', {
    note: [['face:SBC', 'Chạm mặt (SBC)']],
    act: async () => d.go('@SBC', '>extend'),
    after: [['fig', 'Mặt phẳng chứa mặt (SBC)']],
  });
});

test('scene-07 | Cắt khối, thiết diện', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/kham-pha/pyramid', 'h0', 'MỤC 7', 'Cắt khối và thiết diện', ['Cắt khối · dời và nghiêng mặt cắt · mặt cắt qua ba điểm · cắt song song']);
  await fresh(page);
  await d.step('h1', {
    note: [['t:cut', 'Bấm "Cắt khối"']],
    act: async () => d.go('>cut'),
    after: [['id:viewer-cut-name', 'Tên thiết diện, diện tích, tỉ lệ']],
  });
  await d.step('h2', { note: [['id:viewer-cut-position', 'Thanh "Vị trí"']], act: async () => d.slide('viewer-cut-position', 0.2, 0.55, 0.3) });
  await d.step('h3', {
    note: [['id:viewer-cut-tilt-u', 'Nghiêng ngang / dọc']],
    act: async () => {
      await d.slide('viewer-cut-tilt-u', 0.7);
      await d.slide('viewer-cut-tilt-v', 0.36);
    },
    after: [['id:viewer-cut-name', 'Thiết diện đã đổi']],
  });
  await d.click('e4-explore-restart');
  await d.click('e4-explore-restart');
  await fresh(page);
  await d.go('SA', '>mid', 'esc', 'SB', '>mid', 'esc', 'SC', '>ratio');
  await page.getByTestId('viewer-ratio-m').fill('2');
  await page.getByTestId('viewer-ratio-n').fill('1');
  await d.click('viewer-ratio-ok');
  await d.esc();
  const names = (await snap(page)).points.filter((p) => p.user).map((p) => p.name);
  await d.step('h4', {
    note: names.map((n): Note => [`pt:${n}`, n]),
    act: async () => d.go(...names, '>cut-three'),
    after: [['id:viewer-cut-name', 'Thiết diện qua 3 điểm']],
  });
  await d.click('e4-explore-restart');
  await d.click('e4-explore-restart');
  await fresh(page);
  await d.step('h5', {
    note: [['face:SCD', 'Chọn một mặt']],
    act: async () => d.go('@SCD', '>cut-parallel'),
    after: [['fig', 'Thiết diện song song mặt đã chọn']],
  });
});

test('scene-08 | Đo độ dài, góc, thể tích', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/kham-pha/pyramid', 'i0', 'MỤC 8', 'Đo để kiểm tra đáp số', ['Độ dài · khoảng cách · góc đường và mặt · góc hai mặt · nhị diện · thể tích']);
  await fresh(page);
  const clean = async () => {
    await d.click('e4-explore-restart');
    await d.click('e4-explore-restart');
    await fresh(page);
  };
  const measured = 'css:[data-testid="viewer-chips"]';
  await d.step('i1', { note: [['ed:SA', 'Cạnh SA']], act: async () => d.go('SA', '>length'), after: [[measured, 'Độ dài chính xác']] });
  await clean();
  await d.step('i2', { note: [['pt:A', 'A'], ['face:SBC', '(SBC)']], act: async () => d.go('A', '@SBC', '>length'), after: [[measured, 'Khoảng cách từ A đến (SBC)']] });
  await clean();
  await d.step('i3', { note: [['face:SBC', '(SBC)'], ['face:ABCD', 'Đáy']], act: async () => d.go('@ABCD', '@SBC', '>angle'), after: [[measured, 'Góc giữa hai mặt']] });
  await clean();
  await d.step('i4', { note: [['ed:SB', 'SB'], ['face:ABCD', 'Đáy']], act: async () => d.go('SB', '@ABCD', '>angle'), after: [[measured, 'Góc giữa SB và đáy']] });
  await clean();
  await d.step('i5', { note: [['ed:BC', 'Cạnh BC của nhị diện']], act: async () => d.go('@ABCD', '@SBC', '>dihedral'), after: [[measured, 'Góc nhị diện cạnh BC']] });
  await clean();
  await d.step('i6', {
    note: [['id:viewer-bar-params', 'Bảng "Hình"']],
    act: async () => {
      await d.sheet(true);
      await page.getByTestId('viewer-section-measure').scrollIntoViewIfNeeded();
    },
    after: [['id:viewer-section-measure', 'V và các diện tích']],
  });
});

test('scene-09 | Khối tròn xoay, mặt cầu, tiếp tuyến', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/kham-pha/cone', 'j0', 'MỤC 9', 'Khối tròn xoay và mặt cầu', ['Đường sinh · thiết diện ngang · tiếp tuyến · mặt tiếp xúc · cầu ngoại tiếp, nội tiếp']);
  await fresh(page);
  await d.step('j1', { note: [['t:on-surface', '"Điểm trên mặt"']], act: async () => d.go('>on-surface'), after: [['fig', 'Điểm trên mặt xung quanh']] });
  await d.step('j2', { note: [['t:generator', '"Đường sinh"']], act: async () => d.go('>generator'), after: [['fig', 'Đường sinh qua điểm']] });
  await d.step('j3', {
    act: async () => {
      await d.esc();
      await d.go('*');
      await d.click('viewer-tool-parallel-circle');
    },
    after: [['id:viewer-canvas', 'Đường tròn song song đáy']],
  });
  await d.esc();
  await page.goto('/hs/kham-pha/sphere');
  await fresh(page);
  await d.go('>on-surface');
  await d.step('j4', { note: [['t:tangent-line', '"Tiếp tuyến tại điểm"']], act: async () => d.go('>tangent-line'), after: [['fig', 'Tiếp tuyến: chạm cầu tại 1 điểm']] });
  await d.esc();
  await d.go('*');
  await d.step('j5', {
    note: [['t:tangent-plane', '"Mặt tiếp xúc"']],
    act: async () => {
      await d.go('>tangent-plane');
      await d.esc();
      await d.orbit(200, -30);
    },
    after: [['id:viewer-canvas', 'Mặt tiếp xúc']],
  });
  await page.goto('/hs/kham-pha/pyramid');
  await fresh(page);
  await d.step('j6', { note: [['t:solid-sphere', '"Cầu của khối"']], act: async () => d.go('>solid-sphere:0'), after: [['fig', 'Mặt cầu ngoại tiếp, có tâm']] });
  await d.step('j7', {
    act: async () => {
      await d.click('e4-explore-restart');
      await d.click('e4-explore-restart');
      await fresh(page);
      await d.go('>solid-sphere:1');
    },
    after: [['fig', 'Mặt cầu nội tiếp']],
  });
});

test('scene-10 | Hoàn tác và quản lý hình vẽ', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/kham-pha/pyramid', 'k0', 'MỤC 10', 'Hoàn tác và quản lý hình vẽ', ['Hoàn tác · làm lại · vật đã vẽ · ẩn, đổi tên, xóa']);
  await fresh(page);
  await d.go('SB', '>mid', 'esc', 'A', '@SBC', '>foot', 'esc');
  await d.step('k1', {
    note: [['id:viewer-bar-undo', 'Hoàn tác']],
    act: async () => {
      await d.click('viewer-bar-undo');
      await d.wait(900);
      await d.click('viewer-bar-undo');
    },
    after: [['id:viewer-bar-undo', 'Hoàn tác: lùi 2 bước']],
  });
  await d.step('k2', {
    note: [['id:viewer-bar-redo', 'Làm lại']],
    act: async () => {
      await d.click('viewer-bar-redo');
      await d.wait(900);
      await d.click('viewer-bar-redo');
    },
    after: [['id:viewer-bar-redo', 'Làm lại: hiện trở lại']],
  });
  await d.step('k3', {
    act: async () => {
      await d.sheet(true);
      await page.getByTestId('viewer-section-objects').scrollIntoViewIfNeeded();
    },
    after: [['id:viewer-section-objects', 'Trình tự dựng hình']],
  });
  const hideBtn = 'css:[data-testid^="viewer-object-hide-"] >> nth=-1';
  await d.step('k4', {
    note: [[hideBtn, 'Ẩn / Hiện']],
    act: async () => {
      const b = page.locator('[data-testid^="viewer-object-hide-"]').last();
      await d.moveTo(hideBtn);
      await b.click();
      await d.wait(1600);
      await b.click();
    },
  });
  await d.sheet(false);
  await d.step('k5', {
    act: async () => {
      const m = (await snap(page)).points.find((p) => p.user)!.name;
      await d.go(m);
      await d.click('viewer-tool-rename');
      await page.getByTestId('viewer-rename-name').pressSequentially('I', { delay: 200 });
      await d.wait(700);
      await d.click('viewer-rename-ok');
      await settled(page);
    },
    after: [['pt:I', 'Tên mới: I']],
  });
  await d.esc();
  await d.sheet(true);
  await page.getByTestId('viewer-bar-clear').scrollIntoViewIfNeeded();
  await d.step('k6', {
    note: [['id:viewer-bar-clear', 'Xóa hết']],
    act: async () => {
      await d.click('viewer-bar-clear');
      await d.wait(1500);
      await d.click('viewer-bar-undo');
    },
    after: [['id:viewer-bar-undo', 'Hoàn tác lấy lại được']],
  });
});

test('scene-11 | Không gian Oxyz', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  const ox = (s: string) => `e4-oxyz-${s}`;
  await d.open(request, '/hs/kham-pha/oxyz', 'l0', 'MỤC 11', 'Không gian toạ độ Oxyz', ['Gõ như trong vở · mặt phẳng · khoảng cách · hình chiếu · giao tuyến · mặt cầu']);
  const type = async (text: string) => {
    await d.moveTo(`id:${ox('input')}`);
    await page.getByTestId(ox('input')).click();
    await page.getByTestId(ox('input')).pressSequentially(text, { delay: 75 });
    await d.wait(400);
    await page.getByTestId(ox('input')).press('Enter');
    await d.wait(900);
  };
  const list = page.getByTestId(ox('list'));
  const pick = async (...names: string[]) => {
    const clear = page.getByTestId(ox('unpick'));
    if (await clear.count()) await clear.click();
    for (const name of names) {
      const b = list.getByRole('button', { name: new RegExp(`^${name.replace(/[()]/g, '\\$&')}(\\s|$)`) });
      await b.scrollIntoViewIfNeeded();
      const r = (await b.boundingBox())!;
      await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 15 });
      await b.click();
      await d.wait(600);
    }
  };
  await d.step('l1', {
    note: [[`id:${ox('input')}`, 'Gõ toạ độ rồi Enter']],
    act: async () => {
      for (const p of ['A(0;0;0)', 'B(2;0;0)', 'C(0;3;0)', 'D(0;0;4)']) await type(p);
      for (let i = 0; i < 2; i++) await d.click('e4-oxyz-zoom-in');
    },
    after: [[`id:${ox('list')}`, 'Bốn điểm vừa nhập']],
  });
  await d.step('l2', { act: async () => pick('Điểm A', 'Điểm B', 'Điểm C'), after: [[`id:${ox('info')}`, 'Diện tích, góc, phương trình']] });
  await d.step('l3', { note: [[`id:${ox('input')}`, 'Gõ (ABC)']], act: async () => type('(ABC)'), after: [['css:.ox-svg', 'Mặt phẳng (ABC)']] });
  await d.step('l4', { note: [[`id:${ox('input')}`, 'd(D, (ABC))']], act: async () => type('d(D, (ABC))'), after: [[`id:${ox('answer')}`, 'Khoảng cách']] });
  await d.step('l5', { note: [[`id:${ox('input')}`, 'Viết bằng lời']], act: async () => type('H là hình chiếu của D lên (ABC)'), after: [[`id:${ox('info')}`, 'Toạ độ điểm H']] });
  await d.step('l6', {
    act: async () => {
      await type('x = 1');
      await pick('Mặt phẳng (ABC)', 'Mặt phẳng (P)');
      await d.click(ox('do-meet'));
    },
    after: [[`id:${ox('info')}`, 'Phương trình giao tuyến']],
  });
  await d.step('l7', {
    act: async () => {
      await pick('Điểm A', 'Điểm B');
      await d.click(ox('do-diameter'));
    },
    after: [[`id:${ox('info')}`, 'Tâm và bán kính mặt cầu']],
  });
  await d.step('l8', {
    act: async () => {
      await pick('Điểm A', 'Mặt cầu (S)');
      await d.click(ox('do-tangent'));
    },
    after: [[`id:${ox('info')}`, 'Mặt tiếp xúc tại A']],
  });
  await d.step('l9', {
    act: async () => {
      const b = (await page.locator('.ox-svg').boundingBox())!;
      const from: [number, number] = [b.x + b.width * 0.82, b.y + b.height * 0.82];
      await d.orbit(-280, 0, from);
      await d.orbit(160, -100, from);
      await page.getByTestId('e4-oxyz-zoom-in').click().catch(() => {});
    },
  });
});

test('scene-12 | Tổng kết', async ({ page, request, demo }) => {
  test.setTimeout(900_000);
  const d = director(page, demo);
  await d.open(request, '/hs/tu-hoc', 'm0', 'TỔNG KẾT', 'Geo giúp học sinh được gì', ['Tự dựng hình · xoay để hiểu vị trí · vẽ thêm để tìm lời giải']);
  const list = ['Tự dựng và đổi hình: thấy được thay vì tưởng tượng', 'Xoay, nhìn thẳng mặt: hiểu vị trí tương đối', 'Vẽ thêm, giao tuyến, thiết diện: tìm ra lời giải', 'Đo và Oxyz: tự kiểm tra đáp số', 'Hoàn tác: thử nhiều hướng không sợ sai'];
  await cover(page, `<div style="font-size:52px;font-weight:800;margin-bottom:30px">Học sinh được gì</div>${list.map((t) => `<div style="font-size:32px;line-height:1.9">✔ ${t}</div>`).join('')}`, '#14241f');
  await d.step('m1');
  await d.step('m2');
});
