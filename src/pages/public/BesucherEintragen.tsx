import { useEffect, useMemo, useState } from 'react';
import { PublicShell } from '@/components/PublicShell';
import { Button } from '@/components/ui/button';
import { Bound } from '@/components/blocks/Bound';
import { Field } from '@/components/blocks/Field';
import { FieldErrorSummary } from '@/components/blocks/FieldErrorSummary';
import { tx } from '@/i18n';
import {
  loadPublicPagesConfig, prepareChallenge,
  type PublicPagesConfig, type PublicPageConfig,
} from '@/lib/publicClient';
import { createPublicPort } from '@/lib/journey/publicPort';
import { useStepForm, useJourneySubmit, optionsOf } from '@/lib/journey';

function VisitorForm({ cfg, page }: { cfg: PublicPagesConfig; page: PublicPageConfig }) {
  const port = useMemo(() => createPublicPort(cfg, page), [cfg, page]);
  const f = useStepForm('besuchereintrag', {
    fields: ['vorname', 'nachname', 'ort', 'interessen', 'nachricht'],
    autoComplete: true,
  });
  const submit = useJourneySubmit(
    port,
    [{ key: 'eintrag', entity: 'besuchereintrag', form: f, primary: true }],
    { draftKey: 'besucher-eintragen' },
  );

  const selected = Array.isArray(f.get('interessen'))
    ? (f.get('interessen') as unknown[]).map(v => (typeof v === 'string' ? v : (v as { key: string }).key))
    : [];
  const toggle = (key: string) => {
    prepareChallenge(cfg, page, 'POST', `/apps/${page.endpoints?.find(e => e.op === 'create')?.app_id}/records`);
    const next = selected.includes(key) ? selected.filter(k => k !== key) : [...selected, key];
    f.set('interessen', next);
  };

  const send = async () => {
    if (!f.validate()) return;
    await submit.run();
  };

  if (submit.result) {
    return (
      <div data-journey-success="" className="space-y-4 text-center py-4">
        <h2 className="text-xl font-semibold">{tx('Danke für deinen Eintrag!')}</h2>
        <p className="text-muted-foreground">{tx('Wir haben dich notiert und melden uns bei Bedarf bei dir.')}</p>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-journey-again=""
          onClick={() => { submit.reset(); f.reset(); }}
        >
          {tx('Weitere Person eintragen')}
        </Button>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      onSubmit={e => { e.preventDefault(); void send(); }}
      onFocus={() => prepareChallenge(cfg, page, 'POST', `/apps/${page.endpoints?.find(e => e.op === 'create')?.app_id}/records`)}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Bound form={f} name="vorname" />
        <Bound form={f} name="nachname" />
      </div>
      <Bound form={f} name="ort" />
      <Field form={f} name="interessen">
        <div className="flex flex-wrap gap-2" role="group">
          {optionsOf('besuchereintrag', 'interessen').map(o => {
            const on = selected.includes(o.key);
            return (
              <Button
                key={o.key}
                type="button"
                id={o.key === 'moebel' ? f.fieldId('interessen') : undefined}
                variant={on ? 'default' : 'outline'}
                aria-pressed={on}
                className="min-h-11"
                onClick={() => toggle(o.key)}
              >
                {o.label}
              </Button>
            );
          })}
        </div>
      </Field>
      <Bound form={f} name="nachricht" rows={4} hint={tx('Optional')} />
      <FieldErrorSummary forms={[f]} />
      {submit.error && !submit.offline && (
        <p className="text-sm text-destructive">{tx('Das hat leider nicht geklappt. Bitte versuche es noch einmal.')}</p>
      )}
      <Button type="submit" className="w-full min-h-11" disabled={submit.submitting}>
        {submit.submitting ? tx('Wird gesendet …') : tx('Eintragen')}
      </Button>
    </form>
  );
}

export default function BesucherEintragen() {
  const [cfg, setCfg] = useState<PublicPagesConfig | null>(null);
  const [page, setPage] = useState<PublicPageConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPublicPagesConfig('besucher-eintragen').then(c => {
      setCfg(c);
      setPage(c?.pages['besucher-eintragen'] ?? null);
      setLoading(false);
    });
  }, []);

  if (loading || !cfg || !page) {
    return <PublicShell loading={loading} unavailable={!loading} />;
  }
  return (
    <PublicShell title={page.title} description={page.description}>
      <VisitorForm cfg={cfg} page={page} />
    </PublicShell>
  );
}
