import path from 'node:path';
import type { Locator } from '@playwright/test';
import { DEMO_DIR, director, expect, test, videoOptions } from './geo.ts';
import { snap, waitScene } from '../tests/e3/e3.ts';

/**
 * K-GEODEMO7 (DEMO): video 2 "Học sinh làm được gì với hình không gian" trên app thật (kịch bản SCRIPT-V2-hoc-sinh.md).
 * Mọi thao tác hình là chuột / nút thật trên màn; toạ độ điểm, cạnh đọc từ móc chỉ đọc window.__geoScene (bản build e2e).
 * Chạy lại: artifacts/GEO/demo/README.md.
 */
test.use(videoOptions);

test('20-v2-hoc-sinh | Học sinh thao tác hình', async ({ page, demo }) => {
  test.setTimeout(1_200_000);
  const d = await director(page, demo, path.join(DEMO_DIR, 'narration-v2.json'));
  const id = (x: string) => page.getByTestId(x);

  const point = async (name: string) => {
    const p = (await snap(page)).points.find((q) => q.name === name);
    expect(p, `điểm ${name}`).toBeTruthy();
    await d.clickAt(p!.screen[0]!, p!.screen[1]!);
  };
  const edge = async (name: string, t = 0.4) => {
    const e = (await snap(page)).edges.find((q) => q.id === name);
    expect(e, `cạnh ${name}`).toBeTruthy();
    const [a, b] = e!.screen as [number[], number[]];
    await d.clickAt(a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t);
  };
  const tool = async (name: string) => {
    if (!['reset', 'clear'].includes(name) && (await snap(page)).tool === name) return;
    await d.click(id(`viewer-tool-${name}`));
  };
  const userPoints = async () => (await snap(page)).points.filter((p) => p.user).map((p) => p.name);
  /** Kéo chuột ở vùng trống của khung hình để xoay. */
  const rotate = async (dx: number, dy: number, ms = 2200) => {
    const v = (await snap(page)).viewport;
    await d.drag(v.left + v.width * 0.72, v.top + v.height * 0.8, dx, dy, ms);
  };
  const wheel = async (steps: number, delta: number) => {
    const v = (await snap(page)).viewport;
    await d.glide(v.left + v.width / 2, v.top + v.height / 2);
    for (let i = 0; i < steps; i++) {
      await page.mouse.wheel(0, delta);
      await d.wait(140);
    }
  };
  const openWork = async (code: string) => {
    await d.caption('');
    await page.goto('/hs/bai-cua-em');
    await d.click(id(`e6-card-${code}-action`));
    await expect(id('e3-workspace')).toBeVisible({ timeout: 30_000 });
    await waitScene(page);
    await d.wait(600);
  };

  await d.marker();
  await page.goto('/hs/vao-lop');
  await expect(id('e1-join-name')).toBeVisible({ timeout: 30_000 });

  await d.scene('vao-lop', async () => {
    await d.say('s1', async () => {
      await d.type(id('e1-join-name'), 'Hà', 150);
      await d.type(id('e1-join-code'), 'HK7M2A', 120);
      await d.click(id('e1-join-submit'));
      await expect(id('e1-greeting')).toHaveText('Chào Hà');
    });
    await expect(page.locator('[data-assignment-id]')).toHaveCount(3);
    await d.say('s1b', async () => {
      for (const c of ['HKG-01', 'HKG-02', 'HKG-03']) {
        await d.moveTo(id(`e1-assignment-${c}-release`), 500);
        await d.wait(500);
      }
    });
  });

  await d.scene('kham-pha-hinh-chop', async () => {
    await d.say('s2', async () => {
      await d.look(id('e4-explore-pyramid'));
      await d.click(id('e4-explore-pyramid'));
      await expect(id('e4-explore')).toBeVisible({ timeout: 30_000 });
      await waitScene(page);
      await d.top();
      await rotate(-200, 0);
      await d.click(id('viewer-tool-reset'));
    });
  });

  await d.scene('doi-so-do', async () => {
    const height = page.getByLabel('Chiều cao');
    const side = page.getByLabel('Cạnh đáy');
    await expect(height).toHaveValue('3');
    await expect(side).toHaveValue('2');
    await d.say('s3a', async () => {
      await d.type(height, '5', 200);
      await height.press('Tab');
      await d.wait(1500);
    });
    await d.shot('cao-5');
    await d.say('s3b', async () => {
      await d.type(side, '4', 200);
      await side.press('Tab');
      await d.wait(1500);
    });
  });

  await d.scene('vao-bai', async () => {
    await d.say('s4', async () => {
      await openWork('HKG-01');
      await d.moveTo(id('e3-statement'));
    });
  });

  await d.scene('xoay-goc-nhin', async () => {
    await d.say('s5a', async () => {
      await rotate(-260, 30, 2600);
      await rotate(150, -50, 1600);
    });
    await d.shot('da-xoay');
    await d.say('s5b', async () => {
      await d.click(id('viewer-views-toggle'));
      await d.click(id('viewer-view-top'));
      await d.wait(900);
      await d.click(id('viewer-views-toggle'));
      await d.click(id('viewer-view-front'));
      await d.wait(900);
      await d.click(id('viewer-tool-reset'));
    });
    await d.say('s5c', async () => {
      await wheel(5, -90);
      await d.wait(700);
      await wheel(5, 90);
    });
    await d.click(id('viewer-tool-reset'));
  });

  await d.scene('them-diem', async () => {
    await d.say('s6', async () => {
      await tool('point');
      await edge('SC');
      await d.click(id('viewer-point-mid'));
      await expect.poll(userPoints).toEqual(['M']);
    });
  });

  await d.scene('mat-phang', async () => {
    await d.say('s7', async () => {
      await tool('plane');
      for (const n of ['B', 'D', 'M']) await point(n);
      await expect.poll(async () => (await snap(page)).planes.length).toBe(1);
    });
    console.log('giao tuyến với:', (await snap(page)).traces.map((t) => t.face).join(' '));
    await rotate(-90, 0, 1200);
    await rotate(90, 0, 900);
    await d.click(id('viewer-tool-reset'));
  });

  await d.scene('giao-diem', async () => {
    await d.say('s8', async () => {
      await tool('line');
      for (const n of ['A', 'C', 'B', 'D']) await point(n);
      await expect.poll(userPoints).toEqual(['M', 'N']);
    });
  });

  await d.scene('duong-cat-mat', async () => {
    await d.say('s9a');
    await d.say('s9b', async () => {
      await tool('line');
      for (const n of ['A', 'M', 'S', 'N']) await point(n);
      await expect.poll(userPoints).toEqual(['M', 'N', 'O']);
    });
  });

  await d.scene('do-dac', async () => {
    await d.say('s10a', async () => {
      await tool('length');
      await point('S');
      await point('D');
    });
    console.log('đo:', JSON.stringify((await snap(page)).measures.map((m) => [m.label, m.text, m.hidden])));
    await d.shot('do-dai');
    await d.say('s10b', async () => {
      await tool('angle');
      for (const n of ['S', 'D', 'A']) await point(n);
      await expect.poll(async () => (await snap(page)).measures.some((m) => m.hidden)).toBe(true);
    });
    console.log('đo:', JSON.stringify((await snap(page)).measures.map((m) => [m.label, m.text, m.hidden])));
  });

  await d.scene('goi-y-hoi', async () => {
    await d.say('s11a', async () => {
      await d.click(id('e3-tab-hint'));
      await d.click(page.getByTestId(/^e[34]-hint-next$/));
      await d.wait(800);
    });
    await d.shot('goi-y');
    await d.click(id('e3-tab-ask'));
    await d.type(id('e4-qa-input'), 'Góc giữa đường thẳng và mặt phẳng là gì?', 35);
    const answered = page.waitForResponse((r) => r.request().method() === 'POST' && /question|\/qa|ask/.test(r.url()), { timeout: 120_000 });
    await d.click(id('e4-qa-send'));
    await d.say('s11b', async () => {
      expect((await answered).ok()).toBe(true);
      await expect(id('e4-qa-wait')).toHaveCount(0, { timeout: 120_000 });
      await d.look(id('e4-qa-item-1'), 'start');
    });
    console.log('AI trả lời:', (await id('e4-qa-item-1').innerText()).slice(0, 600));
    await d.wait(2500);
  });

  await d.scene('loi-giai-tung-buoc', async () => {
    await d.say('s12a', async () => {
      await openWork('HKG-03');
      await d.click(id('e3-tab-solution'));
      await expect(id('e4-steps')).toBeVisible();
    });
    await d.say('s12b', async () => {
      const next: Locator = id('e4-step-next');
      await d.click(id('e4-step-1'));
      await d.wait(1500);
      await d.click(next);
      await d.wait(1500);
    });
    await d.look(id('e4-solution-answer'), 'nearest');
    await d.wait(2000);
  });

  await d.caption('');
  expect(demo.failures).toEqual([]);
});
