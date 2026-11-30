-- Galéria jóváhagyással (2026-11-30): ha a pedagógus a galériába teszi a képét, az előbb „jóváhagyásra vár”
-- (visibility = 'review'), és csak az admin jóváhagyása után kerül a nyilvános galériába. Linkkel közben is elérhető.
-- A jóváhagyásra váró kép az adminnak a Galéria fülön látszik, ahol jóváhagyhatja vagy okkal visszaküldheti.
-- Témák a főoldalhoz: új a Kortárs alkotások; a Híres képek neve Híres festmények, a Gyerekrajzok neve Gyermekrajzok.

alter type visibility add value if not exists 'review' before 'gallery';

-- Nem admin nem tehet közvetlenül a galériába: a kérés jóváhagyásra vár lesz. (A 'review' érték a függvény
-- futásakor értékelődik ki, ezért ugyanebben a migrációban használható.)
create function gallery_requires_review() returns trigger language plpgsql set search_path = public as $$
begin
  if new.visibility = 'gallery' and (tg_op = 'INSERT' or old.visibility is distinct from 'gallery') and not is_admin() then
    new.visibility := 'review';
  end if;
  return new;
end $$;
revoke execute on function gallery_requires_review() from public, anon, authenticated;
-- A név miatt a levételi megjegyzést törlő trigger (projects_clear_moderation) előtt fut.
create trigger projects_a_gallery_review before insert or update of visibility on projects
  for each row execute function gallery_requires_review();

-- Az admin listája a jóváhagyásra várókat is mutatja.
create or replace function admin_gallery() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'csak adminnak' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', p.id,
      'title', p.title,
      'author', p.author,
      'imagePath', p.image_path,
      'visibility', p.visibility,
      'moderationNote', p.moderation_note,
      'moderatedAt', p.moderated_at,
      'updatedAt', p.updated_at,
      'ownerName', pr.name,
      'ownerEmail', u.email,
      'fieldCount', (select count(*) from fields f where f.project_id = p.id),
      'categories', coalesce((select jsonb_agg(pc.category_id) from project_categories pc where pc.project_id = p.id), '[]')
    ) order by p.updated_at desc)
    from projects p
    left join profiles pr on pr.id = p.owner_id
    left join auth.users u on u.id = p.owner_id
    where p.visibility in ('gallery', 'review') or (p.visibility = 'link' and p.moderation_note is not null)
  ), '[]');
end $$;

-- Jóváhagyás: a galéria feltételeit a check_gallery_ready() trigger ugyanúgy ellenőrzi.
create function admin_approve_gallery(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'csak adminnak' using errcode = '42501'; end if;
  update projects set visibility = 'gallery' where id = p_id and visibility = 'review';
end $$;

-- Visszaküldés okkal: linkkel elérhető marad, a pedagógus a Megosztás fülön látja az okot.
create function admin_reject_gallery(p_id uuid, reason text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'csak adminnak' using errcode = '42501'; end if;
  update projects set visibility = 'link', moderation_note = coalesce(nullif(btrim(reason), ''), '-'), moderated_at = now()
  where id = p_id and visibility = 'review';
end $$;

revoke execute on function admin_approve_gallery(uuid) from public, anon;
revoke execute on function admin_reject_gallery(uuid, text) from public, anon;
grant execute on function admin_approve_gallery(uuid) to authenticated;
grant execute on function admin_reject_gallery(uuid, text) to authenticated;

update categories set label = 'Híres festmények' where id = 'famous';
update categories set label = 'Gyermekrajzok' where id = 'drawings';
insert into categories (id, label, icon, sort) values ('contemporary', 'Kortárs alkotások', 'image', 2)
on conflict (id) do nothing;
