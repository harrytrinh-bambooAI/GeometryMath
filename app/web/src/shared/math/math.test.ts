import assert from 'node:assert/strict';
import { test } from 'node:test';
import { latexToPlain, looksLikeBareLatex, splitMath, typesetEquation, typesetPlain } from './math.ts';

// T-261128-74 · npm test (node --test).
test('tách $...$ trong câu văn', () => {
  assert.deepEqual(splitMath('Cho hình chóp $S.ABCD$ có $SA\\perp(ABCD)$.'), [
    { kind: 'text', value: 'Cho hình chóp ' },
    { kind: 'math', value: 'S.ABCD', display: false },
    { kind: 'text', value: ' có ' },
    { kind: 'math', value: 'SA\\perp(ABCD)', display: false },
    { kind: 'text', value: '.' },
  ]);
});

test('phương án là biểu thức trần thì cả chuỗi là toán', () => {
  assert.deepEqual(splitMath('\\dfrac{a^{3}}{3}'), [{ kind: 'math', value: '\\dfrac{a^{3}}{3}', display: false }]);
  assert.deepEqual(splitMath('\\approx 50{,}77^\\circ'), [{ kind: 'math', value: '\\approx 50{,}77^\\circ', display: false }]);
  assert.equal(looksLikeBareLatex('a\\sqrt{3}'), true);
  assert.equal(looksLikeBareLatex('Khoảng cách từ M tới \\perp'), false);
  assert.deepEqual(splitMath('a'), [{ kind: 'text', value: 'a' }]);
});

test('$$...$$, \\(...\\) và \\$ thường', () => {
  assert.deepEqual(splitMath('$$x^2$$'), [{ kind: 'math', value: 'x^2', display: true }]);
  assert.deepEqual(splitMath('\\(x\\)'), [{ kind: 'math', value: 'x', display: false }]);
  assert.deepEqual(splitMath('giá \\$5 và $ lẻ'), [{ kind: 'text', value: 'giá $5 và $ lẻ' }]);
});

test('latexToPlain cho <option>/title', () => {
  assert.equal(latexToPlain('$SA\\perp(ABC)$, góc $\\approx 50{,}77^\\circ$'), 'SA⊥(ABC), góc ≈50,77°');
  assert.equal(latexToPlain('$\\dfrac{a\\sqrt{3}}{2}$'), 'a√3/2');
  assert.equal(latexToPlain('$a^{3}$'), 'a³');
  assert.equal(latexToPlain('chữ thường'), 'chữ thường');
});

test('typesetPlain: công thức chữ trần thành toán, chữ thường và $...$ giữ nguyên', () => {
  assert.equal(typesetPlain('V = a³√3/24.'), 'V = $\\dfrac{a^{3}\\sqrt{3}}{24}$.');
  assert.equal(typesetPlain('45°; SA = a√3/2, S = a²/4'), '45°; SA = $\\dfrac{a\\sqrt{3}}{2}$, S = $\\dfrac{a^{2}}{4}$');
  assert.equal(typesetPlain('d = 60/√769 và √(5² − 3²)'), 'd = $\\dfrac{60}{\\sqrt{769}}$ và $\\sqrt{5^{2} − 3^{2}}$');
  // mẫu số mơ hồ thì không tự ghép phân số
  assert.equal(typesetPlain('V = 4/3πa³'), 'V = 4/$3\\pi a^{3}$');
  for (const same of ['a) 60°; b) SB/SC = 1/2', 'đã có $a^{3}\\sqrt{3}$ rồi', '\\dfrac{a³}{3}', 'giá $ lẻ a²', 'Cho hình chóp'])
    assert.equal(typesetPlain(same), same);
});

// BUG-LEGO-20: chuỗi thật AI trả (RUN-LEGO-R2 AI-2 / AI-3, demo v1.03).
test('typesetPlain: căn bọc tổng, gạch chia có khoảng trắng, phân số biến / số', () => {
  const cases: Array<[string, string]> = [
    ['√((3a)² + (a / 2)²)', '$\\sqrt{(3a)^{2} + \\left(\\dfrac{a}{2}\\right)^{2}}$'],
    ['SM = a√37 / 2.', 'SM = $\\dfrac{a\\sqrt{37}}{2}$.'],
    ['d) a³√3 / 4', 'd) $\\dfrac{a^{3}\\sqrt{3}}{4}$'],
    ['a) AM = a / 2, SM = a; b) AI = a / 2, S(AHK) = a²√3 / 8; c) 60°', 'a) AM = $\\dfrac{a}{2}$, SM = a; b) AI = $\\dfrac{a}{2}$, S(AHK) = $\\dfrac{a^{2}\\sqrt{3}}{8}$; c) 60°'],
    ['AI·HK / 2 = (a / 2)·(a√3 / 2) / 2', '$\\dfrac{AI \\cdot HK}{2}$ = $\\dfrac{\\left(\\dfrac{a}{2}\\right) \\cdot \\left(\\dfrac{a\\sqrt{3}}{2}\\right)}{2}$'],
    ['SM = √(SA² + AM²) = √(3a²/4 + a²/4) = a.', 'SM = $\\sqrt{SA^{2} + AM^{2}}$ = $\\sqrt{\\dfrac{3a^{2}}{4} + \\dfrac{a^{2}}{4}}$ = a.'],
    ['BH = SB · BC / SC = a√2 · a / (a√3) = a√6 / 3.', 'BH = SB · BC / SC = $\\dfrac{a\\sqrt{2} \\cdot a}{a\\sqrt{3}}$ = $\\dfrac{a\\sqrt{6}}{3}$.'],
    ['(BH² + DH² − BD²) / (2 · BH · DH)', '$\\dfrac{BH^{2} + DH^{2} − BD^{2}}{2 \\cdot BH \\cdot DH}$'],
    ['tan SMA = SA / AM = 3a / (a / 2) = 6', 'tan SMA = SA / AM = $\\dfrac{3a}{\\dfrac{a}{2}}$ = 6'],
    ['HK = BC / 2 = a√3 / 2', 'HK = $\\dfrac{BC}{2}$ = $\\dfrac{a\\sqrt{3}}{2}$'],
    ['AM = AB·cos 60° = a / 2.', 'AM = AB·cos 60° = $\\dfrac{a}{2}$.'],
    ['arctan 6 ≈ 80,54°', 'arctan 6 ≈ 80,54°'],
  ];
  for (const [from, to] of cases) assert.equal(typesetPlain(from), to, from);
  for (const same of ['lớp 12A/2 và 1/2', 'góc (AHK) và (ABC)', 'Câu (a) hoặc (b) / không có', 'd(A, (SBD)) = AH', 'cạnh đa giác, thể tích V'])
    assert.equal(typesetPlain(same), same);
});

// BUG-LEGO-13: tiêu đề máy chủ cắt ngang công thức.
test('công thức bị cắt giữa chừng không hiện LaTeX thô', () => {
  const cut = 'Cho $S.ABC$ có $AB = a$, $\\wid…';
  assert.equal(latexToPlain(cut), 'Cho S.ABC có AB = a, …');
  assert.deepEqual(splitMath(cut).at(-1), { kind: 'text', value: ', …' });
  assert.equal(latexToPlain('Cạnh $SA = \\dfrac{a'), 'Cạnh …');
  assert.deepEqual(splitMath('giá $ lẻ…'), [{ kind: 'text', value: 'giá $ lẻ…' }]);
});

// BUG-LEGO-19: ô "SAU" của đề xuất đổi dữ kiện.
test('typesetEquation: đẳng thức ngắn thành công thức, câu chữ giữ như typesetPlain', () => {
  assert.equal(typesetEquation('SA = 3a'), '$SA = 3a$');
  assert.equal(typesetEquation('AB = AC = 2a.'), '$AB = AC = 2a$');
  assert.equal(typesetEquation('SA = a√3'), '$SA = a\\sqrt{3}$');
  assert.equal(typesetEquation('cạnh bên SA = 3a'), 'cạnh bên SA = 3a');
  assert.equal(typesetEquation('d) Tính thể tích.'), 'd) Tính thể tích.');
});
