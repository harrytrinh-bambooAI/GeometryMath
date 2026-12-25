-- BE-2 Lego (TECH-LEGO-UX §3(a)): hai task AI của chat Lego có giá trị ai_purpose riêng (dùng ở BE-4).
-- Tệp riêng: giá trị enum mới không dùng được trong cùng giao dịch.
ALTER TYPE ai_purpose ADD VALUE IF NOT EXISTS 'lego_understand';
ALTER TYPE ai_purpose ADD VALUE IF NOT EXISTS 'lego_create';
