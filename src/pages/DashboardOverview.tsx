import { useMemo } from 'react';
import { IconPrinter, IconUserPlus, IconUsers, IconMessage } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { lookupKeys } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import { countOf } from '@/config/plan';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatCard, StatCardRow } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';
import { openQrTab } from '@/components/widgets/QrCode';
import { BesucherEintragenQr, useBesucherEintragenLink } from '@/components/widgets/JoinQr';
import type { Besuchereintrag } from '@/types/app';

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { besuchereintrag } = data;
  const crud = useEntityCrud(data);
  const clock = useClock();
  const { link } = useBesucherEintragenLink();

  const rows = useMemo<ChartRow<Besuchereintrag>[]>(
    () => besuchereintrag.map(b => ({ id: `besuchereintrag:${b.record_id}`, data: b })),
    [besuchereintrag],
  );

  const recent = useMemo(() => [...besuchereintrag].reverse().slice(0, 6), [besuchereintrag]);
  const withMessage = besuchereintrag.filter(b => (b.fields.nachricht ?? '').trim() !== '');
  const total = besuchereintrag.length;

  const lastNames = recent.slice(0, 2).map(b => b.fields.vorname ?? '');
  const context =
    total === 0
      ? tx('Noch hat sich niemand eingetragen — drucke den QR-Code aus und häng ihn am Eingang auf.')
      : tx`Zuletzt eingetragen: ${namen(lastNames)} — ${countOf('besuchereintrag', total, appLabel('besuchereintrag'))} insgesamt.`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
        </div>
        {crud.besuchereintrag.canWrite && (
          <Button onClick={() => crud.besuchereintrag.openCreate({})}>
            <IconUserPlus size={16} className="shrink-0" />
            <span className="ml-2">{tx('Besucher eintragen')}</span>
          </Button>
        )}
      </div>

      <DashboardGrid
        variant="split"
        kpis={
          total > 0 ? (
            <StatCardRow>
              <StatCard
                title={tx('Besucher')}
                value={total}
                description={tx('haben sich eingetragen')}
                icon={<IconUsers size={18} className="text-muted-foreground" />}
              />
              <StatCard
                title={tx('Mit Nachricht')}
                value={withMessage.length}
                description={withMessage.length > 0 ? tx('haben etwas hinterlassen') : tx('Noch keine Nachricht')}
                icon={<IconMessage size={18} className="text-muted-foreground" />}
              />
            </StatCardRow>
          ) : undefined
        }
        primary={
          <div className="overflow-hidden rounded-[27px] bg-card px-6 py-6 shadow-lg">
            <div className="flex flex-col items-center gap-4 text-center">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {tx('QR-Code zum Eintragen')}
              </h2>
              <BesucherEintragenQr size={280} linkClassName="text-sm text-muted-foreground" />
              <p className="max-w-md text-sm text-muted-foreground">
                {tx('Besucher scannen den Code am Eingang und tragen sich ohne Anmeldung ein.')}
              </p>
              {link && (
                <Button variant="outline" onClick={() => openQrTab(link)}>
                  <IconPrinter size={16} className="shrink-0" />
                  <span className="ml-2">{tx('QR-Code drucken')}</span>
                </Button>
              )}
            </div>
          </div>
        }
        aside={
          <>
            <ChartWidget<Besuchereintrag>
              title={tx('Besucher nach Interesse')}
              rows={rows}
              dimension={{
                kind: 'category',
                accessor: r => r.data.fields.interessen,
                label: tx('Interesse'),
              }}
            />
            <WorkList
              title={tx('Zuletzt eingetragen')}
              items={recent.map(b => ({
                id: b.record_id,
                title: `${b.fields.vorname ?? ''} ${b.fields.nachname ?? ''}`.trim(),
                secondLine: (
                  <span className="text-muted-foreground">
                    {b.fields.ort ?? ''}
                    {lookupKeys(b.fields.interessen).length > 0
                      ? ` · ${(b.fields.interessen ?? []).map(i => i.label).join(', ')}`
                      : ''}
                  </span>
                ),
              }))}
              onItemClick={id => {
                const rec = besuchereintrag.find(b => b.record_id === id);
                if (rec) crud.besuchereintrag.openDetail(rec);
              }}
              empty={{ text: tx('Noch keine Einträge — der erste Besucher fehlt noch.') }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
