-- Levett kép = linkkel elérhető projekt levételi okkal (döntésnapló, 2026-11-18). Ha a pedagógus a levett képét
-- privátra állítja, az az adminnak már nem látszik, nem tehető vissza a galériába és nem törölhető.
-- (A create or replace megtartja a korábbi jogosultságokat.)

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
    where p.visibility = 'gallery' or (p.visibility = 'link' and p.moderation_note is not null)
  ), '[]');
end $$;

create or replace function admin_restore_to_gallery(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'csak adminnak' using errcode = '42501'; end if;
  update projects set visibility = 'gallery' where id = p_id and visibility = 'link' and moderation_note is not null;
end $$;

create or replace function admin_delete_project(p_id uuid, p_reason text) returns void language plpgsql security definer set search_path = public as $$
declare
  v_title text;
  v_email text;
begin
  if not is_admin() then raise exception 'csak adminnak' using errcode = '42501'; end if;
  if btrim(coalesce(p_reason, '')) = '' then raise exception 'az indok kötelező' using errcode = '22023'; end if;
  select p.title, u.email into v_title, v_email
    from projects p left join auth.users u on u.id = p.owner_id
   where p.id = p_id and p.moderation_note is not null and p.visibility = 'link';
  if not found then raise exception 'csak levett kép törölhető' using errcode = 'P0002'; end if;

  insert into admin_log (admin_id, action, target_email, target_project, reason)
  values ((select auth.uid()), 'delete_project', coalesce(v_email, '-'), coalesce(nullif(v_title, ''), p_id::text), btrim(p_reason));
  delete from projects where id = p_id;
end $$;
