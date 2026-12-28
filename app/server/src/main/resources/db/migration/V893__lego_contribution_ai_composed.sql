-- PO-111: máy chủ ghi lúc chốt; bản chốt cũ không chứng minh được đề do AI sinh nên false.
ALTER TABLE lego_contribution ADD COLUMN ai_composed boolean NOT NULL DEFAULT false;
