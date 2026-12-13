-- Routine templates in Bahasa Indonesia + new templates for Dining Room, Kids Room and Garage.
-- Existing activities created from a template keep any title the user edited (only untouched titles are translated).
create temp table tpl_rename (old text, new text) on commit drop;
insert into tpl_rename values
  ('Clean countertop','Bersihkan meja dapur'), ('Clean stove','Bersihkan kompor'), ('Mop kitchen floor','Pel lantai dapur'),
  ('Wash dishes','Cuci piring'), ('Clean refrigerator','Bersihkan kulkas'), ('Organize kitchen cabinets','Rapikan lemari dapur'),
  ('Make the bed','Rapikan tempat tidur'), ('Organize clothes','Rapikan pakaian'), ('Change bedsheets','Ganti seprai'), ('Clean bedroom floor','Bersihkan lantai kamar tidur'),
  ('Clean sink','Bersihkan wastafel'), ('Clean toilet','Bersihkan toilet'), ('Clean shower area','Bersihkan area mandi'), ('Refill bathroom supplies','Isi ulang perlengkapan kamar mandi'),
  ('Vacuum living room','Sedot debu ruang tamu'), ('Dust furniture','Lap debu perabot'), ('Tidy up the living room','Rapikan ruang keluarga'),
  ('Wash clothes','Cuci pakaian'), ('Fold and put away laundry','Lipat dan simpan pakaian');

update public.activities a set title = r.new
from public.activity_templates t join tpl_rename r on r.old = t.name
where a.template_id = t.id and a.title = r.old;
update public.activity_templates t set name = r.new from tpl_rename r where t.name = r.old;

insert into public.activity_templates (room_category, name, description, default_reward, recurrence_rule, default_time) values
  ('Dining Room', 'Lap meja makan', null, 3, 'FREQ=DAILY', '08:00'),
  ('Dining Room', 'Rapikan kursi dan taplak meja', null, 3, 'FREQ=DAILY', null),
  ('Dining Room', 'Sapu dan pel lantai ruang makan', null, 3, 'FREQ=WEEKLY;BYDAY=MO,WE,FR', null),
  ('Dining Room', 'Cuci taplak meja', null, 3, 'FREQ=WEEKLY', null),
  ('Kids Room', 'Rapikan tempat tidur anak', null, 3, 'FREQ=DAILY', '07:00'),
  ('Kids Room', 'Rapikan mainan', null, 3, 'FREQ=DAILY', '18:00'),
  ('Kids Room', 'Bersihkan lantai kamar anak', null, 3, 'FREQ=WEEKLY;BYDAY=MO,WE,FR', null),
  ('Kids Room', 'Rapikan rak buku dan alat tulis', null, 3, 'FREQ=WEEKLY', null),
  ('Kids Room', 'Ganti seprai kamar anak', null, 3, 'FREQ=WEEKLY', null),
  ('Kids Room', 'Cuci dan bersihkan mainan', null, 3, 'FREQ=MONTHLY', null),
  ('Garage', 'Sapu lantai garasi', null, 3, 'FREQ=WEEKLY', null),
  ('Garage', 'Buang sampah garasi', null, 3, 'FREQ=WEEKLY', null),
  ('Garage', 'Cuci kendaraan', null, 3, 'FREQ=WEEKLY', null),
  ('Garage', 'Cek tekanan ban', null, 3, 'FREQ=MONTHLY', null),
  ('Garage', 'Rapikan perkakas dan peralatan', null, 3, 'FREQ=MONTHLY', null);
