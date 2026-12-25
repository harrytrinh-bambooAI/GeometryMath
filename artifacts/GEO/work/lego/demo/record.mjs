// Quay demo.mp4 + shot-1..4.png bằng Chromium headless; thoát mã 1 nếu một mốc sai hoặc trang có lỗi.
// Phiên bản: v1.00 · 2026-12-25 · (Dev FE) Will · chạy: node record.mjs (sau build_data.py)
import { chromium } from '/Users/harry/IdeaProjects/GeometryMathSupport/app/e2e/node_modules/playwright/index.mjs'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url)), SIZE = {width: 1280, height: 800}
const FFMPEG = '/opt/homebrew/bin/ffmpeg', FFPROBE = '/opt/homebrew/bin/ffprobe'
const tmp = mkdtempSync(join(tmpdir(), 'lego-demo-')), errors = []
const ok = (cond, msg) => { if (!cond) throw new Error('MỐC SAI: ' + msg); console.log('  đạt ·', msg) }

const browser = await chromium.launch({headless: true})
let failed = null
try {
  const ctx = await browser.newContext({viewport: SIZE, recordVideo: {dir: tmp, size: SIZE}})
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => m.type() === 'error' && errors.push(m.text()))
  await page.goto(pathToFileURL(join(HERE, 'index.html')).href)
  // thanh phụ đề + con trỏ giả chỉ có trong lúc quay, không thuộc trang
  await page.evaluate(() => {
    document.body.style.setProperty('--cap', '62px')
    document.body.insertAdjacentHTML('beforeend', `<div id="cap" style="position:fixed;inset:auto 0 0 0;height:62px;background:#14212b;color:#fff;display:flex;align-items:center;padding:0 22px;font-size:18px;line-height:1.35;z-index:9"></div>
      <div id="cur" style="position:fixed;left:640px;top:400px;width:22px;height:22px;margin:-11px;border-radius:50%;background:rgba(214,90,20,.45);border:2px solid #d65a14;transition:left .55s,top .55s,transform .15s;pointer-events:none;z-index:10"></div>`)
  })
  const wait = s => page.waitForTimeout(s * 1000)
  const say = async (t, s = 3.5) => { await page.evaluate(t => { document.querySelector('#cap').textContent = t }, t); await wait(s) }
  const click = async (sel, after = 1.2) => {
    const el = page.locator(sel).first()
    await el.evaluate(e => e.scrollIntoView({block: 'center', behavior: 'smooth'})); await wait(.5)
    const r = await el.boundingBox()
    await page.evaluate(([x, y]) => { const c = document.querySelector('#cur'); c.style.left = x + 'px'; c.style.top = y + 'px' }, [r.x + r.width / 2, r.y + r.height / 2])
    await wait(.7)
    await page.evaluate(() => { const c = document.querySelector('#cur'); c.style.transform = 'scale(.6)'; setTimeout(() => { c.style.transform = '' }, 180) })
    await el.click(); await wait(after)
  }
  const show = async (sel, s = 1) => { await page.locator(sel).first().evaluate(e => e.scrollIntoView({block: 'center', behavior: 'smooth'})); await wait(s) }
  const type = async q => { await page.locator('#q').pressSequentially(q, {delay: 32}); await wait(.6); await click('#go', .5) }
  const state = () => page.evaluate(() => ({sel: LEGO.st.sel, open: LEGO.st.open?.base, parts: LEGO.st.open?.parts, list: LEGO.suggest(LEGO.st.sel).map(x => ({id: x.it.id, H: x.it.H, tier: x.tier, C: x.it.parts.map(p => p.C)}))}))
  const shot = async n => {
    const bad = await page.evaluate(() => {
      const out = [...document.querySelectorAll('html,#left,#right')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => 'tràn ngang ' + (e.id || 'trang'))
      for (const e of document.querySelectorAll('body *')) if (e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14) out.push('chữ nhỏ ' + e.className)
      return [...new Set(out)]
    })
    ok(!bad.length, `cảnh ${n}: không tràn ngang, chữ ≥ 14px ${bad}`)
    await page.screenshot({path: join(HERE, `shot-${n}.png`)})
  }

  const chk = await page.evaluate(() => {
    const key = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]))
    return {n: LEGO_DATA.check.length, bad: LEGO_DATA.check.filter(c => key(LEGO.parse(c.q)) !== key(c.py)).map(c => c.q), skipped: LEGO.skipped, canon: LEGO.parse(LEGO_DATA.canonical.stem), want: LEGO_DATA.canonical.expect}
  })
  console.log(`regex JS bỏ qua: ${chk.skipped}`)
  ok(!chk.bad.length, `bộ đọc câu JS = Python trên ${chk.n} câu ${chk.bad.slice(0, 3)}`)
  ok(['M', 'H', 'D', 'Q'].every(k => chk.canon[k] === chk.want[k]) && chk.canon.C === chk.want.parts[0].C, 'ví dụ chuẩn nguyên văn ra đúng nhãn')

  console.log('Cảnh 1')
  await say('Cảnh 1. Thầy cô gõ ý định như khi nhờ đồng nghiệp, chưa cần nói rõ là góc gì.', 3)
  await type('hình chóp S.ABC đáy tam giác cân, SA ⊥ (ABC), H là trung điểm SB, K là trung điểm SC, tính góc')
  await say('Hệ thống đọc ra từng lớp: hình, đáy, cạnh bên vuông góc đáy, trung điểm, góc. Ô nào sai thì sửa hoặc bỏ.', 4.5)
  await show('#ask'); await say('Chỉ còn thiếu một ý: góc giữa cái gì? Mỗi lựa chọn kèm số bài thật trong kho.', 4)
  await click('#ask [data-v="C.GOC.MP-MP"]')
  let s = await state()
  const hit = s.list.filter(x => x.H === 'H.CHOP.TG' && x.C.some(c => c?.startsWith('C.GOC.MP-MP')))
  ok(hit.length >= 1, `ví dụ chuẩn dẫn tới ${hit.length} bài chóp tam giác, góc hai mặt phẳng (bậc ${[...new Set(hit.map(x => x.tier))]})`)
  const strict = hit.filter(x => x.tier === 1).length
  await say(strict ? `Kho có ${strict} bài khớp đủ.` : `Theo nhãn hiện tại, chưa bài nào khớp đủ cả đáy tam giác cân, nên lùi một bậc: ${hit.length} bài cùng hình, cùng câu hỏi, khác đáy.`, 5)
  await click('.it:has(.src) [data-open]')
  ok(await page.locator('#sol').innerText().then(t => t.includes('Lời giải theo đề gốc')), 'cảnh 1 mở được lời giải gốc')
  await say('Mở bài: các ý bên trái, lời giải theo đề gốc bên phải. Chữ lời giải rút thô từ PDF nên công thức còn vỡ.', 4.5)
  await shot(1)

  console.log('Cảnh 2')
  await click('#reset', .5)
  await say('Cảnh 2. Không gõ gì, chỉ chọn từng tầng. Bắt đầu bằng hình.', 3)
  await click('#ask [data-v="H.CHOP.TUG"]')
  await say('Mỗi lần hệ thống hỏi lớp chia kho còn lại đều nhất. Giờ là câu hỏi.', 3)
  await click('#ask [data-v="C.VG.DT-MP"]')
  for (const [k, v] of [['D', 'D.TUG.VUONG'], ['Q', 'Q.CHAN.DINH']]) {
    if ((await state()).sel[k]) continue
    if (await page.locator(`#ask [data-set="${k}"]`).count() === 0) await click(`[data-pick="${k}"]`, .6)
    await click(`#ask [data-v="${v}"]`)
  }
  s = await state()
  ok(s.sel.H && s.sel.C && s.sel.D && s.sel.Q && s.list.length, `chọn tay ra ${s.list.length} bài`)
  await show('#count'); await say('Đủ hình, câu hỏi, đáy, đường cao: hệ thống dừng hỏi và đưa bài khớp.', 3.5)
  const pickId = await page.evaluate(() => [...document.querySelectorAll('.it')].map(e => e.dataset.id).find((id, _, a) => id === (a.includes('lop11-050') ? 'lop11-050' : id) && LEGO_DATA.items.find(i => i.id === id).fmt === 'TL' && LEGO_DATA.items.find(i => i.id === id).parts.length > 1))
  await click(`[data-open="${pickId}"]`)
  await show('#chain', .8); await say('Ghép câu: gợi ý lấy từ thứ tự các ý trong đề thật, ý nào hay đứng sau ý cuối.', 4)
  const before = (await state()).parts.length
  const need = page.locator('.cand:has(.w) [data-join]')
  if (await need.count()) {
    await say('Ý này dùng điểm chưa có trong khung, hệ thống báo cần bổ sung dữ kiện gì.', 3)
    await click('.cand:has(.w) [data-join]')
    await show('.part.new'); await say('Ghép vào thì có cảnh báo, kèm nguyên câu đặt điểm ở bài gốc.', 3)
    await click('.part.new [data-add]')
    ok(await page.locator('.part.new [data-add]').count() === 0 && await page.locator('mark').count() === 1, 'thêm dữ kiện thì hết cảnh báo thiếu điểm')
  } else await click('[data-join]')
  s = await state()
  ok(s.parts.length === before + 1, 'ghép thêm được một ý')
  const last = s.parts.length - 1
  await say('Dữ kiện đã vào đề. Đổi thứ tự: đưa ý vừa ghép lên trên.', 2.5)
  await click(`[data-mv="${last},-1"]`)
  ok((await state()).parts[last - 1].from !== pickId, 'đổi được thứ tự ý')
  await click(`[data-mv="${last},-1"]`)
  await click(`[data-mv="${last - 1},-1"]`, .5)
  const warned = await page.locator('.part .w', {hasText: 'vốn đứng trước'}).count()
  if (warned) { await show('.part:has(.w)'); await say('Đảo hai ý gốc cùng dùng một mặt phẳng thì báo: ý trên có thể mất tiền đề.', 4.5) }
  await page.locator('#cur').evaluate(e => { e.style.left = '1240px' }); await wait(.6); await shot(2)

  console.log('Cảnh 3')
  await click('#reset', .5)
  await say('Cảnh 3. Bài mà kho chưa có lời giải.', 2)
  await type("lăng trụ đứng ABC.A'B'C' đáy tam giác đều, tính thể tích")
  await say('Bài nào chưa có lời giải đủ thì ghi rõ ngay trong danh sách.', 2.5)
  await click('.it:has(.ai) [data-open]')
  const ai = await page.locator('[data-ai]').first().innerText()
  ok(ai.includes('Lời giải của AI — cần thầy cô kiểm lại') && ai.includes('bản demo chưa gọi AI') && ai.includes('0/3 giáo viên đã kiểm'), 'cảnh 3 hiện nhãn lời giải AI')
  await say('Chỗ này sẽ là lời giải của AI, luôn kèm nhãn cần thầy cô kiểm lại. Bản demo chưa gọi AI nên để trống.', 5)
  await shot(3)

  console.log('Cảnh 4')
  await click('#reset', .5)
  await say('Cảnh 4. Gõ một câu Oxyz.', 2)
  await type('trong không gian Oxyz, viết phương trình mặt phẳng đi qua ba điểm')
  s = await state()
  ok(s.sel.M === 'M.OXYZ' && s.sel.O === 'O.MP.PT' && s.list.length > 0, `câu Oxyz ra ${s.list.length} bài phương trình mặt phẳng`)
  await say(`Ra ${s.list.length} bài viết phương trình mặt phẳng. Cây nhãn chưa tách riêng “qua ba điểm” nên danh sách còn rộng.`, 5)
  const has3 = await page.locator('.it', {hasText: 'ba điểm'}).count()
  await click(has3 ? '.it:has-text("ba điểm") [data-open]' : '[data-open]')
  await say('Mở bài thì vẫn có đề, các ý và lời giải gốc. Ghép ý theo chuỗi hiện chỉ có cho hình khối, chưa có cho Oxyz.', 4)
  await shot(4)
  await say('Chưa làm: đổi giá trị cho kết quả đẹp, AI viết lời giải, vẽ hình, máy kiểm ý ghép đúng hay sai.', 4.5)
  ok(!errors.length, 'trang không có lỗi console / pageerror' + errors.join(' | '))
  const video = page.video()
  await ctx.close()
  const out = join(HERE, 'demo.mp4')
  execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', await video.path(), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '25', '-movflags', '+faststart', out])
  const sec = +execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString()
  ok(sec >= 60 && sec <= 180, `demo.mp4 dài ${sec.toFixed(1)} giây`)
} catch (e) { failed = e } finally { await browser.close(); rmSync(tmp, {recursive: true, force: true}) }
if (failed) { console.error(failed.message, errors.length ? '\nLỗi trang: ' + errors.join(' | ') : ''); process.exit(1) }
