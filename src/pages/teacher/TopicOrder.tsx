import { useEffect, useState } from 'react';
import { Button as AriaButton, GridList, GridListItem, useDragAndDrop } from 'react-aria-components';
import { GripVertical } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { FieldLabel } from '@/components/ui/field';
import { ALL_CATEGORY, assetUrl, rpc, type Gallery } from '../../lib/data';
import { setOrderAsAdmin } from '../../lib/admin';
import { t } from '../../lib/i18n';
import { H2, SECTION } from './adminStyles';

// n: a sor helye; minden átrendezéskor új objektum, így a lista a sorszámot is újrarajzolja.
type Row = { id: string; n: number; title: string; image: string | null };

const row =
  'flex items-center gap-related rounded-lg bg-raised p-related outline-none data-dragging:opacity-50 data-focus-visible:ring-3 data-focus-visible:ring-ring';
const handle =
  'grid size-10 shrink-0 cursor-grab place-items-center rounded-full outline-none hover:bg-raised-hover data-focus-visible:ring-3 data-focus-visible:ring-ring [&_svg]:size-5';

/**
 * Admin, Galéria fül: a képek sorrendje témánként (döntés 2026-12-02). Húzással, billentyűzettel a fogantyún
 * (Enter, nyilak, Enter). Minden lerakás után ment; a főoldal és a lapozó ebben a sorrendben mutatja a képeket.
 */
export function TopicOrder() {
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [topic, setTopic] = useState(ALL_CATEGORY);
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    void rpc<Gallery>('gallery')
      .then(setGallery)
      .catch(() => setStatus(t('admin.orderLoadError')));
  }, []);

  useEffect(() => {
    if (!gallery) return;
    const ids = topic === ALL_CATEGORY ? gallery.projects.map((p) => p.id) : (gallery.order?.[topic] ?? []);
    const byId = new Map(gallery.projects.map((p) => [p.id, p]));
    const found = ids.filter((id) => byId.has(id));
    setRows(found.map((id, i) => ({ id, n: i + 1, title: byId.get(id)!.title, image: byId.get(id)!.image.thumb ?? byId.get(id)!.image.src })));
  }, [gallery, topic]);

  const topics = gallery
    ? [{ id: ALL_CATEGORY, label: t('home.all') }, ...gallery.categories.filter((c) => (gallery.order?.[c.id]?.length ?? 0) > 0)]
    : [];

  const { dragAndDropHooks } = useDragAndDrop<Row>({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': rows.find((r) => r.id === key)?.title ?? '' })),
    onReorder(e) {
      const moving = rows.filter((r) => e.keys.has(r.id));
      const rest = rows.filter((r) => !e.keys.has(r.id));
      const at = rest.findIndex((r) => r.id === e.target.key) + (e.target.dropPosition === 'after' ? 1 : 0);
      const next = [...rest.slice(0, at), ...moving, ...rest.slice(at)].map((r, i) => ({ ...r, n: i + 1 }));
      setRows(next);
      setStatus('');
      setOrderAsAdmin(topic, next.map((r) => r.id))
        .then(() => setStatus(t('admin.orderSaved')))
        .catch(() => setStatus(t('admin.orderError')));
    },
  });

  return (
    <section className={SECTION} aria-labelledby="admin-order">
      <h2 id="admin-order" className={H2}>
        {t('admin.orderTitle')}
      </h2>
      <p className="max-w-3xl text-muted-foreground">{t('admin.orderHelp')}</p>
      {topics.length > 0 && (
        <div className="flex flex-col gap-row">
          <FieldLabel id="admin-order-topic">{t('admin.orderTopic')}</FieldLabel>
          <ToggleGroup
            aria-labelledby="admin-order-topic"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[topic]}
            onSelectionChange={(keys) => {
              const [key] = [...keys];
              if (key) setTopic(String(key));
              setStatus('');
            }}
            variant="outline"
            className="flex-wrap gap-2"
          >
            {topics.map((c) => (
              <ToggleGroupItem key={c.id} id={c.id}>
                {c.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}
      <GridList
        aria-labelledby="admin-order"
        items={rows}
        dragAndDropHooks={dragAndDropHooks}
        className="flex max-w-3xl flex-col gap-tight"
        renderEmptyState={() => <p className="text-muted-foreground">{t('admin.orderEmpty')}</p>}
      >
        {(item) => (
          <GridListItem id={item.id} textValue={item.title} className={row}>
            <AriaButton slot="drag" className={handle} aria-label={t('admin.orderDrag', { title: item.title })}>
              <GripVertical aria-hidden="true" />
            </AriaButton>
            <span aria-hidden="true" className="w-8 shrink-0 text-right font-semibold tabular-nums text-muted-foreground">
              {item.n}.
            </span>
            {item.image && <img src={assetUrl(item.image)} alt="" loading="lazy" className="size-12 shrink-0 rounded-sm object-cover" />}
            <span className="min-w-0 flex-1 truncate font-semibold">{item.title}</span>
          </GridListItem>
        )}
      </GridList>
      <p role="status" className="text-sm font-semibold empty:hidden">
        {status}
      </p>
    </section>
  );
}
