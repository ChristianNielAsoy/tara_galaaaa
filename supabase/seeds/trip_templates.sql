-- Gala — Phase 6a: official trip template seed
--
-- Seed, not a migration. Rerun whenever the copy changes; the UPSERT pattern
-- keeps it idempotent against the `slug` UNIQUE constraint.
--
-- Slot kinds:
--   'travel'   — getting there/back (flight, bus, ferry, trike transfer)
--   'meal'     — breakfast/lunch/merienda/dinner
--   'stay'     — hotel check-in/-out, villa night
--   'activity' — island hop, surf, hike, museum, pasyal, coffee crawl
--
-- Taglish copy is intentional — matches the design brief voice. English-only
-- phrases are reserved for things that are usually said in English anyway
-- (check-in, check-out). The UI picks `name_en` / `name_fil` per locale.

-- ─── Starters list ───────────────────────────────────────────────────────────
--   boracay-3d2n   — Beach weekend classic (3 days, 2 nights)
--   palawan-4d3n   — Coron + El Nido island-hopping (4 days, 3 nights)
--   baguio-weekend — City of pines quick escape (3 days)
--   sagada-loop    — Mountain + cave + sunrise (4 days)
--   siargao-chill  — Surf-and-slow-food (5 days, 4 nights)

-- ─── Boracay 3D2N ────────────────────────────────────────────────────────────
INSERT INTO trip_templates (slug, name_en, name_fil, destination, days, sort_order, stage_defaults)
VALUES (
  'boracay-3d2n',
  'Boracay 3D2N',
  'Boracay 3D2N',
  'Boracay, Aklan',
  3,
  10,
  '{"budget_hint_centavos": 1200000, "categories": ["travel","stay","food","activity"]}'::JSONB
) ON CONFLICT (slug) DO UPDATE SET
  name_en = EXCLUDED.name_en, name_fil = EXCLUDED.name_fil,
  destination = EXCLUDED.destination, days = EXCLUDED.days,
  sort_order = EXCLUDED.sort_order, stage_defaults = EXCLUDED.stage_defaults;

DELETE FROM trip_template_slots WHERE template_id = (SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n');
INSERT INTO trip_template_slots (template_id, day, arrival_time, title, kind, notes, sort_order) VALUES
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 1, '08:00', 'Flight to Caticlan (or Kalibo)', 'travel', 'Book early for cheap seats', 0),
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 1, '12:00', 'Jetty + ferry to Station 2', 'travel', 'Terminal fee + environmental fee', 1),
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 1, '14:00', 'Hotel check-in', 'stay', NULL, 2),
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 1, '16:00', 'White Beach sunset + Mang Inasal dinner', 'activity', 'Catch the sunset by Station 1', 3),
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 2, '08:00', 'Breakfast sa resort', 'meal', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 2, '10:00', 'Island hopping (Puka + Crystal Cove)', 'activity', 'Lunch provided ng boatman', 1),
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 2, '19:00', 'Dinner sa D''Talipapa', 'meal', 'Fresh seafood, dampa-style', 2),
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 3, '09:00', 'Last swim + pasalubong', 'activity', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 3, '12:00', 'Check-out + ferry pabalik', 'travel', NULL, 1),
  ((SELECT id FROM trip_templates WHERE slug = 'boracay-3d2n'), 3, '16:00', 'Flight home', 'travel', NULL, 2);

-- ─── Palawan 4D3N (Coron + El Nido) ──────────────────────────────────────────
INSERT INTO trip_templates (slug, name_en, name_fil, destination, days, sort_order, stage_defaults)
VALUES (
  'palawan-4d3n',
  'Palawan 4D3N',
  'Palawan 4D3N',
  'Coron / El Nido, Palawan',
  4,
  20,
  '{"budget_hint_centavos": 1800000, "categories": ["travel","stay","food","activity"]}'::JSONB
) ON CONFLICT (slug) DO UPDATE SET
  name_en = EXCLUDED.name_en, name_fil = EXCLUDED.name_fil,
  destination = EXCLUDED.destination, days = EXCLUDED.days,
  sort_order = EXCLUDED.sort_order, stage_defaults = EXCLUDED.stage_defaults;

DELETE FROM trip_template_slots WHERE template_id = (SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n');
INSERT INTO trip_template_slots (template_id, day, arrival_time, title, kind, notes, sort_order) VALUES
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 1, '07:00', 'Flight to Busuanga', 'travel', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 1, '11:00', 'Van transfer to Coron town', 'travel', 'Share-a-van ₱150/head', 1),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 1, '13:00', 'Lunch + hotel check-in', 'stay', NULL, 2),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 1, '16:00', 'Mt. Tapyas sunset hike', 'activity', '700+ steps — bring tubig', 3),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 2, '07:30', 'Breakfast + buoy up', 'meal', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 2, '08:30', 'Coron Ultimate Tour (Twin Lagoon, Kayangan)', 'activity', 'Lunch included', 1),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 2, '19:00', 'Seafood dinner sa Lolo Nonoy''s', 'meal', NULL, 2),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 3, '09:00', 'Island hopping day 2 (Malcapuya / Banana)', 'activity', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 3, '18:00', 'Pasyal sa town + merienda', 'activity', NULL, 1),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 4, '08:00', 'Breakfast + check-out', 'stay', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'palawan-4d3n'), 4, '10:00', 'Van pabalik + flight home', 'travel', NULL, 1);

-- ─── Baguio Weekend ──────────────────────────────────────────────────────────
INSERT INTO trip_templates (slug, name_en, name_fil, destination, days, sort_order, stage_defaults)
VALUES (
  'baguio-weekend',
  'Baguio Weekend',
  'Baguio Weekend',
  'Baguio City, Benguet',
  3,
  30,
  '{"budget_hint_centavos": 800000, "categories": ["travel","stay","food","activity"]}'::JSONB
) ON CONFLICT (slug) DO UPDATE SET
  name_en = EXCLUDED.name_en, name_fil = EXCLUDED.name_fil,
  destination = EXCLUDED.destination, days = EXCLUDED.days,
  sort_order = EXCLUDED.sort_order, stage_defaults = EXCLUDED.stage_defaults;

DELETE FROM trip_template_slots WHERE template_id = (SELECT id FROM trip_templates WHERE slug = 'baguio-weekend');
INSERT INTO trip_template_slots (template_id, day, arrival_time, title, kind, notes, sort_order) VALUES
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 1, '22:00', 'Night bus from Cubao / PITX', 'travel', '~6 hours, book Victory Liner Deluxe', 0),
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 2, '04:30', 'Arrival sa Baguio', 'travel', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 2, '06:00', 'Breakfast sa Good Taste / Café by the Ruins', 'meal', NULL, 1),
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 2, '09:00', 'Burnham Park + boat ride', 'activity', NULL, 2),
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 2, '12:00', 'Hotel check-in + lunch', 'stay', NULL, 3),
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 2, '14:00', 'Mines View + The Mansion + Wright Park', 'activity', 'Classic Baguio loop', 4),
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 2, '19:00', 'Night market sa Harrison Road', 'activity', 'Ukay-ukay + street food', 5),
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 3, '08:00', 'Breakfast + pasalubong (ube, strawberries)', 'meal', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 3, '11:00', 'Check-out', 'stay', NULL, 1),
  ((SELECT id FROM trip_templates WHERE slug = 'baguio-weekend'), 3, '13:00', 'Bus pabalik', 'travel', NULL, 2);

-- ─── Sagada Loop ─────────────────────────────────────────────────────────────
INSERT INTO trip_templates (slug, name_en, name_fil, destination, days, sort_order, stage_defaults)
VALUES (
  'sagada-loop',
  'Sagada Loop',
  'Sagada Loop',
  'Sagada, Mountain Province',
  4,
  40,
  '{"budget_hint_centavos": 1000000, "categories": ["travel","stay","food","activity"]}'::JSONB
) ON CONFLICT (slug) DO UPDATE SET
  name_en = EXCLUDED.name_en, name_fil = EXCLUDED.name_fil,
  destination = EXCLUDED.destination, days = EXCLUDED.days,
  sort_order = EXCLUDED.sort_order, stage_defaults = EXCLUDED.stage_defaults;

DELETE FROM trip_template_slots WHERE template_id = (SELECT id FROM trip_templates WHERE slug = 'sagada-loop');
INSERT INTO trip_template_slots (template_id, day, arrival_time, title, kind, notes, sort_order) VALUES
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 1, '21:00', 'Night bus to Baguio', 'travel', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 2, '06:00', 'Van transfer Baguio → Sagada', 'travel', '~6 hrs scenic drive', 0),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 2, '13:00', 'Register sa tourist info + hostel check-in', 'stay', 'Mandatory environmental fee', 1),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 2, '15:00', 'Echo Valley + Hanging Coffins', 'activity', 'Guide required', 2),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 2, '18:00', 'Dinner sa Yoghurt House', 'meal', NULL, 3),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 3, '04:00', 'Sunrise sa Kiltepan Peak', 'activity', 'Dress warm, dala flashlight', 0),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 3, '08:00', 'Breakfast + coffee sa Bana''s', 'meal', NULL, 1),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 3, '10:00', 'Sumaguing Cave connection', 'activity', 'Bring slippers na pwede mabasa', 2),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 3, '16:00', 'Bomod-ok Falls trek', 'activity', NULL, 3),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 4, '09:00', 'Check-out + pasalubong (lemon pie, coffee beans)', 'stay', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'sagada-loop'), 4, '11:00', 'Van + bus pabalik Manila', 'travel', NULL, 1);

-- ─── Siargao Chill ───────────────────────────────────────────────────────────
INSERT INTO trip_templates (slug, name_en, name_fil, destination, days, sort_order, stage_defaults)
VALUES (
  'siargao-chill',
  'Siargao Chill',
  'Siargao Chill',
  'Siargao Island, Surigao del Norte',
  5,
  50,
  '{"budget_hint_centavos": 2000000, "categories": ["travel","stay","food","activity"]}'::JSONB
) ON CONFLICT (slug) DO UPDATE SET
  name_en = EXCLUDED.name_en, name_fil = EXCLUDED.name_fil,
  destination = EXCLUDED.destination, days = EXCLUDED.days,
  sort_order = EXCLUDED.sort_order, stage_defaults = EXCLUDED.stage_defaults;

DELETE FROM trip_template_slots WHERE template_id = (SELECT id FROM trip_templates WHERE slug = 'siargao-chill');
INSERT INTO trip_template_slots (template_id, day, arrival_time, title, kind, notes, sort_order) VALUES
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 1, '06:00', 'Flight to Siargao (Sayak)', 'travel', 'Early morning flight is cheaper', 0),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 1, '10:00', 'Transfer sa General Luna', 'travel', 'Habal-habal or van', 1),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 1, '12:00', 'Hostel/villa check-in + lunch', 'stay', NULL, 2),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 1, '16:00', 'Sunset sa Cloud 9 boardwalk', 'activity', NULL, 3),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 2, '07:00', 'Surf lesson (Jacking Horse — beginner break)', 'activity', '₱500/hr may board na', 0),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 2, '12:00', 'Lunch sa Kermit', 'meal', NULL, 1),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 2, '15:00', 'Magpupungko tidal pools', 'activity', 'Time it with low tide', 2),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 3, '08:00', 'Three-island hopping (Naked, Daku, Guyam)', 'activity', 'All-day boat, lunch sa Daku', 0),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 3, '20:00', 'Dinner sa Shaka', 'meal', 'Famous na bowls', 1),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 4, '09:00', 'Sohoton Cove day trip', 'activity', 'From Burgos — ~2hr drive', 0),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 4, '19:00', 'Sunset drinks sa Rum Bar', 'activity', NULL, 1),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 5, '09:00', 'Last surf + check-out', 'activity', NULL, 0),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 5, '12:00', 'Transfer sa airport', 'travel', NULL, 1),
  ((SELECT id FROM trip_templates WHERE slug = 'siargao-chill'), 5, '15:00', 'Flight home', 'travel', NULL, 2);
