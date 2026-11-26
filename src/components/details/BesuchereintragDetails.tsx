import type { Besuchereintrag } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';

export interface BesuchereintragDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Besuchereintrag;
}

export function BesuchereintragDetails({
  record,
}: BesuchereintragDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('besuchereintrag', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('besuchereintrag', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('besuchereintrag', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('besuchereintrag', 'interessen')} value={Array.isArray(record.fields.interessen) ? record.fields.interessen.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('besuchereintrag', 'nachricht')} value={record.fields.nachricht} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.BESUCHEREINTRAG} recordId={record.record_id} readOnly={!perms.canWrite('besuchereintrag')} />
    </>
  );
}
