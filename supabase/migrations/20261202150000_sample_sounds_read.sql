-- A minta projekt (is_sample) hangjai mindenkinek olvashatók (döntés 2026-12-02: a minta a Róka, egy pedagógus projektje,
-- így a hangjai nem közösek). A projektet, a hangmezőket és a kategóriákat az is_sample már eddig is olvashatóvá tette.
create policy "hang: minta hangjainak olvasása" on sounds for select to authenticated
using (exists (
  select 1 from projects p
  where p.is_sample and (
    p.background_layers @> jsonb_build_array(jsonb_build_object('sound', sounds.id))
    or exists (
      select 1 from fields f
      where f.project_id = p.id
        and (f.description_sound_id = sounds.id or f.sound_layers @> jsonb_build_array(jsonb_build_object('sound', sounds.id)))
    )
  )
));
