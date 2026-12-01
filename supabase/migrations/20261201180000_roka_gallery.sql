-- A rókás gyerekrajz (pedagógus projektje) leírásai és leíró hangjai, majd galériába kerül (2026-12-01).
-- A leíró hang gépi felolvasású helykitöltő, mint a kezdő projekteknél; a pedagógus lecserélheti a saját hangjára.
update projects set short_description = 'Esti táj: egy vörös róka ül a zöld dombon, és felnéz a holdra. Mellette egy kis fehér ház, körülötte fák.' where id = 'c21e9e78-db57-4ea4-9ed5-2fb1a1e41579';
with d as (insert into sounds (owner_id, title, path, source, license) values (null, 'leírás: Róka', 'sounds/leiras/roka-roka.m4a', 'upload', 'helykitöltő (gépi felolvasás)') returning id)
update fields set description = 'Elöl egy vörös róka ül a fűben, a farka vége fehér. Felnéz az égre, a hold felé.', description_sound_id = (select id from d) where id = '2bb1ece8-7b15-4958-953b-de293be0388f';
with d as (insert into sounds (owner_id, title, path, source, license) values (null, 'leírás: Hold', 'sounds/leiras/roka-hold.m4a', 'upload', 'helykitöltő (gépi felolvasás)') returning id)
update fields set description = 'Fent, a sötétkék égen vékony, fehér holdsarló világít.', description_sound_id = (select id from d) where id = '6927a749-6828-459b-8c6f-5133faf8f7be';
with d as (insert into sounds (owner_id, title, path, source, license) values (null, 'leírás: Ház', 'sounds/leiras/roka-haz.m4a', 'upload', 'helykitöltő (gépi felolvasás)') returning id)
update fields set description = 'Bal oldalt egy kis fehér ház áll a domb tövében, barna tetővel és sötét ablakokkal.', description_sound_id = (select id from d) where id = 'f87d273b-e4c6-41cf-a0d9-a89c16fb9f89';
with d as (insert into sounds (owner_id, title, path, source, license) values (null, 'leírás: Fák', 'sounds/leiras/roka-fak.m4a', 'upload', 'helykitöltő (gépi felolvasás)') returning id)
update fields set description = 'A domboldalakon kék és zöld lombú fák nőnek, fehér és barna törzzsel.', description_sound_id = (select id from d) where id = 'c16ba042-0e3d-4e11-8568-2a28e9db3182';
with d as (insert into sounds (owner_id, title, path, source, license) values (null, 'leírás: Kék völgy', 'sounds/leiras/roka-kek-volgy.m4a', 'upload', 'helykitöltő (gépi felolvasás)') returning id)
update fields set description = 'Középen egy mély, kék völgy húzódik a dombok között, mint egy csendes folyó.', description_sound_id = (select id from d) where id = 'bbde9a96-e47c-4411-adb8-170535f0755c';
alter table projects disable trigger projects_a_gallery_review;
update projects set visibility = 'gallery' where id = 'c21e9e78-db57-4ea4-9ed5-2fb1a1e41579';
alter table projects enable trigger projects_a_gallery_review;
