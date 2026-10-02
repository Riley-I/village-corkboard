-- ============================================================
-- Village Food Trade
-- Local development seed data
-- ============================================================


-- ============================================================
-- Villages
-- ============================================================

insert into public.villages (
  name,
  slug,
  province,
  country_code
)
values
  ('Rossland', 'rossland', 'BC', 'CA'),
  ('Trail', 'trail', 'BC', 'CA'),
  ('Warfield', 'warfield', 'BC', 'CA'),
  ('Fruitvale', 'fruitvale', 'BC', 'CA'),
  ('Montrose', 'montrose', 'BC', 'CA'),
  ('Castlegar', 'castlegar', 'BC', 'CA'),
  ('Nelson', 'nelson', 'BC', 'CA');


-- ============================================================
-- Categories
-- ============================================================

insert into public.categories (
  name,
  slug
)
values
  ('Fruit & Berries', 'fruit-berries'),
  ('Vegetables', 'vegetables'),
  ('Eggs', 'eggs'),
  ('Baked Goods', 'baked-goods'),
  ('Honey & Preserves', 'honey-preserves'),
  ('Dairy', 'dairy'),
  ('Meat', 'meat'),
  ('Plants & Seeds', 'plants-seeds'),
  ('Prepared Foods', 'prepared-foods'),
  ('Other', 'other');