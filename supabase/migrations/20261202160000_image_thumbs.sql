-- Bélyegkép a projektképekhez (2026-12-02): kb. 800 px széles WebP, a böngésző készíti feltöltéskor (canvas),
-- és a teljes kép mellé kerül az images bucketbe. A téma-előnézet, a Projektjeim és az admin sorrend ezt tölti;
-- ahol nincs (null), a teljes kép a tartalék.
alter table projects add column thumb_path text;

-- A meglévő képek: a két festményhez a kézzel készült, teljes képarányú csempekép (800 px), a Róka rajzhoz
-- a public/media-ba tett 800 px-es WebP (az eredeti 1,1 MB-os JPG).
update projects set thumb_path = 'media/csillagos-ej-tile.webp' where image_path = 'media/csillagos-ej.webp';
update projects set thumb_path = 'media/vadaszok-a-hoban-tile.webp' where image_path = 'media/vadaszok-a-hoban.webp';
update projects set thumb_path = 'media/roka-thumb.webp' where id = 'c21e9e78-db57-4ea4-9ed5-2fb1a1e41579';

-- A gyerek oldal adata: a kép mellett a bélyegkép is (image.thumb).
create or replace function project_json(p projects) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', p.id,
    'title', p.title,
    'author', p.author,
    'shortDescription', p.short_description,
    'categories', coalesce((select jsonb_agg(category_id) from project_categories where project_id = p.id), '[]'),
    'image', jsonb_build_object('src', p.image_path, 'thumb', p.thumb_path, 'width', p.image_width, 'height', p.image_height),
    'backgrounds', layers_json(p.background_layers),
    'background', layers_json(p.background_layers)->0,
    'fields', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', f.id, 'name', f.name, 'description', f.description,
        'sounds', layers_json(f.sound_layers),
        'sound', coalesce(layers_json(f.sound_layers)->0, jsonb_build_object('src', null, 'volume', 1)),
        'descriptionSound', (select jsonb_build_object('src', d.path, 'volume', 1) from sounds d where d.id = f.description_sound_id),
        'polygons', case when f.shape->>'type' = 'multipolygon' then f.shape->'polygons' else jsonb_build_array(f.shape->'points') end,
        'softness', f.edge_softness
      ) order by f.sort)
      from fields f
      where f.project_id = p.id
    ), '[]')
  );
$$;
revoke execute on function project_json(projects) from public, anon, authenticated;

-- Tárhely-takarítás: a bélyegkép sem gazdátlan (CLAUDE.md: új hivatkozásnál bővíteni kell).
create or replace function cleanup_orphans(grace interval default interval '7 days')
returns table (bucket text, name text) language plpgsql security definer set search_path = public as $$
begin
  create temp table current_orphans on commit drop as
  with used_sounds as (
    select s.path from sounds s
    where exists (select 1 from fields f where f.description_sound_id = s.id
                    or f.sound_layers @> jsonb_build_array(jsonb_build_object('sound', s.id)))
       or exists (select 1 from projects p where p.background_layers @> jsonb_build_array(jsonb_build_object('sound', s.id)))
  )
  select o.bucket_id as bucket, o.name from storage.objects o
  where (o.bucket_id = 'images' and not exists (
          select 1 from projects p where right(p.image_path, length(o.name) + 8) = '/images/' || o.name
                                      or right(p.thumb_path, length(o.name) + 8) = '/images/' || o.name))
     or (o.bucket_id = 'sounds' and not exists (
          select 1 from used_sounds u where right(u.path, length(o.name) + 8) = '/sounds/' || o.name));

  delete from storage_orphans so
  where not exists (select 1 from current_orphans c where c.bucket = so.bucket and c.name = so.name);
  insert into storage_orphans (bucket, name) select c.bucket, c.name from current_orphans c on conflict do nothing;

  create temp table due on commit drop as
  select so.bucket, so.name from storage_orphans so where so.seen_at < now() - grace;
  delete from sounds s
  where s.owner_id is not null
    and exists (select 1 from due d where d.bucket = 'sounds' and right(s.path, length(d.name) + 8) = '/sounds/' || d.name)
    and not exists (select 1 from fields f where f.description_sound_id = s.id
                      or f.sound_layers @> jsonb_build_array(jsonb_build_object('sound', s.id)))
    and not exists (select 1 from projects p where p.background_layers @> jsonb_build_array(jsonb_build_object('sound', s.id)));
  delete from storage_orphans so using due d where so.bucket = d.bucket and so.name = d.name;
  return query select d.bucket, d.name from due d;
end $$;
