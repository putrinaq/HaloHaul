ALTER TYPE "public"."path_type" ADD VALUE 'custom';--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "made_to_order" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
-- Custom-made products, ordered from the student's own design (the "Custom-made"
-- start option). Generated from src/db/seed/catalog.ts; definitions passed the meta-schema.
-- Skipped if an admin already made a category with the same key.
INSERT INTO categories (key, name, icon, aliases, sort_order, fulfilment, made_to_order, default_weight_g, default_length_mm, default_width_mm, default_height_mm, allowed_shipping_modes, restricted_note)
VALUES ('custom_mousepad', 'Custom mousepad', 'Mouse', ARRAY['mouse pad', 'mousemat', 'desk mat', 'deskmat', 'pad tetikus', '鼠标垫']::text[], 200, 'physical', true, 450, 420, 110, 110, ARRAY['air', 'sea']::shipping_mode[], NULL)
ON CONFLICT (key) DO NOTHING;
--> statement-breakpoint
INSERT INTO category_versions (category_id, version, status, definition, published_at)
SELECT id, 1, 'published', '{"sections":[{"title":"Your mousepad","fields":[{"kind":"select","key":"size","label":"Size","options":["Small (25 × 21 cm)","Medium (30 × 25 cm)","Large desk mat (80 × 30 cm)","XL desk mat (90 × 40 cm)","Other size"],"required":true},{"kind":"text","key":"custom_size","label":"Your size (cm)","maxLength":40,"placeholder":"e.g. 70 × 35","required":true,"showIf":{"field":"size","op":"eq","value":"Other size"}},{"kind":"select","key":"thickness","label":"Thickness","options":["2 mm","3 mm","4 mm","5 mm","Whatever''s standard"],"required":true},{"kind":"boolean","key":"stitched_edges","label":"Stitched edges","required":false,"helpText":"Stops the edges fraying."}]}],"option":{"label":"Designs and how many of each","required":false,"helpText":"e.g. “2 designs, 1 each”."}}'::jsonb, now() FROM categories c
WHERE key = 'custom_mousepad' AND NOT EXISTS (SELECT 1 FROM category_versions v WHERE v.category_id = c.id);
--> statement-breakpoint
INSERT INTO categories (key, name, icon, aliases, sort_order, fulfilment, made_to_order, default_weight_g, default_length_mm, default_width_mm, default_height_mm, allowed_shipping_modes, restricted_note)
VALUES ('custom_stickers', 'Custom stickers', 'Sticker', ARRAY['sticker', 'decal', 'label', 'pelekat', '贴纸']::text[], 210, 'physical', true, 5, 80, 80, 1, ARRAY['air', 'sea']::shipping_mode[], NULL)
ON CONFLICT (key) DO NOTHING;
--> statement-breakpoint
INSERT INTO category_versions (category_id, version, status, definition, published_at)
SELECT id, 1, 'published', '{"sections":[{"title":"Your stickers","fields":[{"kind":"select","key":"cut","label":"Cut","options":["Die-cut (follows the design)","Kiss-cut on a sheet","Circle","Square","Rectangle"],"required":true},{"kind":"text","key":"size_cm","label":"Size (cm)","maxLength":40,"placeholder":"e.g. 5 × 5","required":true},{"kind":"select","key":"finish","label":"Finish","options":["Glossy","Matte","Holographic","Clear (see-through)","Whatever''s standard"],"required":true},{"kind":"boolean","key":"waterproof","label":"Waterproof (vinyl)","required":false}]}],"option":{"label":"Designs and how many of each","required":false,"helpText":"e.g. “5 designs, 20 of each”. The quantity above is the total."}}'::jsonb, now() FROM categories c
WHERE key = 'custom_stickers' AND NOT EXISTS (SELECT 1 FROM category_versions v WHERE v.category_id = c.id);
--> statement-breakpoint
INSERT INTO categories (key, name, icon, aliases, sort_order, fulfilment, made_to_order, default_weight_g, default_length_mm, default_width_mm, default_height_mm, allowed_shipping_modes, restricted_note)
VALUES ('custom_badges', 'Custom button badges', 'Award', ARRAY['badge', 'button', 'pinback', 'lencana', '徽章', '吧唧']::text[], 220, 'physical', true, 12, 60, 60, 12, ARRAY['air', 'sea']::shipping_mode[], NULL)
ON CONFLICT (key) DO NOTHING;
--> statement-breakpoint
INSERT INTO category_versions (category_id, version, status, definition, published_at)
SELECT id, 1, 'published', '{"sections":[{"title":"Your badges","fields":[{"kind":"select","key":"size","label":"Size","options":["32 mm","44 mm","58 mm","75 mm"],"required":true},{"kind":"select","key":"back","label":"Back","options":["Safety pin","Magnet","Keychain ring","Mirror","Whatever''s standard"],"required":true},{"kind":"select","key":"finish","label":"Finish","options":["Glossy","Matte","Glitter","Holographic"],"required":true}]}],"option":{"label":"Designs and how many of each","required":false,"helpText":"e.g. “4 designs, 10 of each”. The quantity above is the total."}}'::jsonb, now() FROM categories c
WHERE key = 'custom_badges' AND NOT EXISTS (SELECT 1 FROM category_versions v WHERE v.category_id = c.id);
--> statement-breakpoint
INSERT INTO categories (key, name, icon, aliases, sort_order, fulfilment, made_to_order, default_weight_g, default_length_mm, default_width_mm, default_height_mm, allowed_shipping_modes, restricted_note)
VALUES ('custom_enamel_pins', 'Custom enamel pins', 'Pin', ARRAY['pin', 'enamel pin', 'lapel pin', 'kerongsang', '珐琅徽章']::text[], 230, 'physical', true, 15, 80, 60, 10, ARRAY['air', 'sea']::shipping_mode[], NULL)
ON CONFLICT (key) DO NOTHING;
--> statement-breakpoint
INSERT INTO category_versions (category_id, version, status, definition, published_at)
SELECT id, 1, 'published', '{"sections":[{"title":"Your pins","fields":[{"kind":"select","key":"size","label":"Size (longest side)","options":["2.5 cm","3 cm","4 cm","5 cm","Other size"],"required":true},{"kind":"select","key":"enamel","label":"Enamel","options":["Soft enamel","Hard enamel","Whatever''s best value"],"required":true},{"kind":"select","key":"plating","label":"Metal colour","options":["Gold","Silver","Black","Rose gold","Whatever suits the design"],"required":true},{"kind":"boolean","key":"backing_card","label":"Printed backing card","required":false,"helpText":"Upload its design too."}]}],"option":{"label":"Designs and how many of each","required":false,"helpText":"Pins need a mould per design, so makers usually ask for 50 or more of each."}}'::jsonb, now() FROM categories c
WHERE key = 'custom_enamel_pins' AND NOT EXISTS (SELECT 1 FROM category_versions v WHERE v.category_id = c.id);
--> statement-breakpoint
INSERT INTO categories (key, name, icon, aliases, sort_order, fulfilment, made_to_order, default_weight_g, default_length_mm, default_width_mm, default_height_mm, allowed_shipping_modes, restricted_note)
VALUES ('custom_keychains', 'Custom keychains', 'KeyRound', ARRAY['keychain', 'keyring', 'key chain', 'charm', 'rantai kunci', '钥匙扣']::text[], 240, 'physical', true, 20, 100, 60, 10, ARRAY['air', 'sea']::shipping_mode[], NULL)
ON CONFLICT (key) DO NOTHING;
--> statement-breakpoint
INSERT INTO category_versions (category_id, version, status, definition, published_at)
SELECT id, 1, 'published', '{"sections":[{"title":"Your keychains","fields":[{"kind":"select","key":"material","label":"Material","options":["Clear acrylic","Metal with enamel","Soft PVC rubber","Wood","Whatever suits the design"],"required":true},{"kind":"text","key":"size_cm","label":"Size (cm)","maxLength":40,"placeholder":"e.g. 5 × 6","required":true},{"kind":"boolean","key":"double_sided","label":"Printed on both sides","required":false,"helpText":"Upload the back design too if it''s different."}]}],"option":{"label":"Designs and how many of each","required":false,"helpText":"e.g. “3 designs, 10 of each”. The quantity above is the total."}}'::jsonb, now() FROM categories c
WHERE key = 'custom_keychains' AND NOT EXISTS (SELECT 1 FROM category_versions v WHERE v.category_id = c.id);
--> statement-breakpoint
INSERT INTO categories (key, name, icon, aliases, sort_order, fulfilment, made_to_order, default_weight_g, default_length_mm, default_width_mm, default_height_mm, allowed_shipping_modes, restricted_note)
VALUES ('custom_cards', 'Custom cards', 'IdCard', ARRAY['photocard', 'business card', 'postcard', 'kad', '卡片', '小卡']::text[], 250, 'physical', true, 4, 100, 70, 1, ARRAY['air', 'sea']::shipping_mode[], NULL)
ON CONFLICT (key) DO NOTHING;
--> statement-breakpoint
INSERT INTO category_versions (category_id, version, status, definition, published_at)
SELECT id, 1, 'published', '{"sections":[{"title":"Your cards","fields":[{"kind":"select","key":"card_type","label":"Kind of card","options":["Photocards","Business cards","Postcards","Greeting cards","Playing or tarot cards","Something else"],"required":true},{"kind":"select","key":"size","label":"Size","options":["Photocard (55 × 85 mm)","Business card (90 × 54 mm)","Postcard (A6)","Other size"],"required":true},{"kind":"text","key":"custom_size","label":"Your size (mm)","maxLength":40,"placeholder":"e.g. 63 × 88","required":true,"showIf":{"field":"size","op":"eq","value":"Other size"}},{"kind":"select","key":"sides","label":"Printed sides","options":["Front only","Front and back"],"required":true},{"kind":"select","key":"finish","label":"Finish","options":["Glossy","Matte","Holographic","Whatever''s standard"],"required":true},{"kind":"boolean","key":"rounded_corners","label":"Rounded corners","required":false}]}],"option":{"label":"Designs and how many of each","required":false,"helpText":"e.g. “10 designs, 5 of each”. The quantity above is the total."}}'::jsonb, now() FROM categories c
WHERE key = 'custom_cards' AND NOT EXISTS (SELECT 1 FROM category_versions v WHERE v.category_id = c.id);
--> statement-breakpoint
INSERT INTO categories (key, name, icon, aliases, sort_order, fulfilment, made_to_order, default_weight_g, default_length_mm, default_width_mm, default_height_mm, allowed_shipping_modes, restricted_note)
VALUES ('custom_book', 'Custom book', 'BookOpen', ARRAY['photobook', 'photo book', 'notebook', 'journal', 'zine', 'comic', 'buku', '画册', '本子']::text[], 260, 'physical', true, 600, 310, 230, 30, ARRAY['air', 'sea']::shipping_mode[], NULL)
ON CONFLICT (key) DO NOTHING;
--> statement-breakpoint
INSERT INTO category_versions (category_id, version, status, definition, published_at)
SELECT id, 1, 'published', '{"sections":[{"title":"Your book","fields":[{"kind":"select","key":"book_type","label":"Kind of book","options":["Photo book","Notebook or journal","Comic or zine","Novel or printed book","Something else"],"required":true},{"kind":"select","key":"size","label":"Size","options":["A6","A5","B5","A4","Square (21 × 21 cm)","Other size"],"required":true},{"kind":"text","key":"custom_size","label":"Your size (cm)","maxLength":40,"placeholder":"e.g. 15 × 20","required":true,"showIf":{"field":"size","op":"eq","value":"Other size"}},{"kind":"number","key":"pages","label":"Pages","min":4,"max":1000,"step":1,"required":true,"helpText":"Count both sides of each sheet."},{"kind":"select","key":"cover","label":"Cover","options":["Softcover","Hardcover"],"required":true},{"kind":"select","key":"inside","label":"Inside pages","options":["Full colour","Black and white","Blank or lined (notebook)"],"required":true}]}],"option":{"label":"Anything else about the book","required":false,"helpText":"e.g. paper type, binding, or a ribbon bookmark."}}'::jsonb, now() FROM categories c
WHERE key = 'custom_book' AND NOT EXISTS (SELECT 1 FROM category_versions v WHERE v.category_id = c.id);
--> statement-breakpoint
INSERT INTO categories (key, name, icon, aliases, sort_order, fulfilment, made_to_order, default_weight_g, default_length_mm, default_width_mm, default_height_mm, allowed_shipping_modes, restricted_note)
VALUES ('custom_other', 'Something else, custom-made', 'Paintbrush', ARRAY['custom', 'personalised', 'personalized', 'print', 'tempahan', '定制', '订制']::text[], 270, 'physical', true, 300, 250, 200, 50, ARRAY['air', 'sea']::shipping_mode[], NULL)
ON CONFLICT (key) DO NOTHING;
--> statement-breakpoint
INSERT INTO category_versions (category_id, version, status, definition, published_at)
SELECT id, 1, 'published', '{"sections":[{"title":"What should we make?","fields":[{"kind":"textarea","key":"description","label":"Description","maxLength":2000,"required":true,"helpText":"What it is, the size, material and colours, and anything the maker should know."}]}],"option":{"label":"Designs and how many of each","required":false}}'::jsonb, now() FROM categories c
WHERE key = 'custom_other' AND NOT EXISTS (SELECT 1 FROM category_versions v WHERE v.category_id = c.id);
--> statement-breakpoint
UPDATE categories c SET current_published_version_id = v.id
FROM category_versions v
WHERE v.category_id = c.id AND v.status = 'published' AND c.made_to_order AND c.current_published_version_id IS NULL;
