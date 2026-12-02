-- Képek sorrendje témánként (döntés 2026-12-02): az admin húzással rendezi.
-- A „Minden kép” téma a projects.gallery_sort, a többi téma a project_categories.sort szerint;
-- ahol nincs megadva, a létrehozás ideje dönt (az új kép a végére kerül).
alter table projects add column gallery_sort integer;
alter table project_categories add column sort integer;

create or replace function gallery() returns jsonb
language sql stable security definer set search_path = public as $$
  with shown as (
    select p.id, p.gallery_sort, p.created_at from projects p
    where p.visibility = 'gallery' and cardinality(project_missing(p.id)) = 0
  )
  select jsonb_build_object(
    'categories', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'label', label, 'icon', icon) order by sort), '[]') from categories),
    'projects', coalesce((
      select jsonb_agg(project_json(p) order by p.gallery_sort nulls last, p.created_at)
      from projects p where p.id in (select id from shown)
    ), '[]'),
    'order', coalesce((
      select jsonb_object_agg(category_id, ids) from (
        select pc.category_id, jsonb_agg(pc.project_id order by pc.sort nulls last, s.created_at) as ids
        from project_categories pc join shown s on s.id = pc.project_id
        group by pc.category_id
      ) o
    ), '{}')
  );
$$;

-- Egy téma sorrendje: p_ids a képek azonosítói a kívánt sorrendben. 'all' a Minden kép téma.
create function admin_set_order(p_category text, p_ids uuid[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'csak adminnak' using errcode = '42501'; end if;
  if p_category = 'all' then
    update projects p set gallery_sort = o.n from unnest(p_ids) with ordinality as o(id, n) where p.id = o.id;
  else
    update project_categories pc set sort = o.n from unnest(p_ids) with ordinality as o(id, n)
    where pc.project_id = o.id and pc.category_id = p_category;
  end if;
end $$;
revoke execute on function admin_set_order(text, uuid[]) from public, anon;
grant execute on function admin_set_order(text, uuid[]) to authenticated;
