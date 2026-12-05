import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Hammer } from 'lucide-react';
import {
  DEMO_LOT_ID,
  cuppingTotal,
  developmentPct,
  extractionYieldPct,
  formatClock,
  getDemoLot,
  pick,
  roastEvent,
} from '../demo/lot';

interface StagePreviewProps {
  /** i18n key of the page title */
  title: string;
}

/**
 * Stand-in for a Seed to Cup screen that a later change builds (Lot Passport, Ask the Chain,
 * Roast Studio, Roast Library, Brew Coach, Tasting Notes). It keeps every role's navigation
 * working today and shows the demo lot from the bundled dataset, with no backend call.
 */
export default function StagePreview({ title }: StagePreviewProps) {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const lot = getDemoLot(id ?? DEMO_LOT_ID);

  if (!lot) {
    return (
      <div className="card max-w-xl">
        <h2 className="text-xl font-semibold">{t(title)}</h2>
        <p className="mt-2 text-coffee-600">{t('stagePreview.unknownLot', { id })}</p>
      </div>
    );
  }

  const lang = i18n.language;
  const facts: Array<[string, string]> = [
    ['stagePreview.farm', `${pick(lot.farm.farmName, lang)} · ${pick(lot.farm.location, lang)}`],
    ['stagePreview.altitude', t('stagePreview.metres', { value: lot.farm.altitudeM.toLocaleString(lang) })],
    ['stagePreview.process', pick(lot.processing.method, lang)],
    ['stagePreview.farmScore', cuppingTotal(lot.cupping).toFixed(2)],
    ['stagePreview.roast', `${lot.roast.batchId} · ${formatClock(roastEvent(lot.roast, 'drop').timeSec)} · ${t('stagePreview.development', { value: developmentPct(lot.roast).toFixed(1) })}`],
    ['stagePreview.brew', `${lot.brew.method} · ${lot.brew.doseG} g : ${lot.brew.waterG} g · ${lot.brew.waterTempC} °C · ${t('stagePreview.extraction', { value: extractionYieldPct(lot.brew).toFixed(1) })}`],
    ['stagePreview.cupScore', lot.feedback.perceivedScore.toFixed(1)],
    ['stagePreview.brewerSays', pick(lot.feedback.comment, lang)],
  ];

  return (
    <div className="max-w-3xl space-y-4">
      <div>
        <p className="text-sm font-medium text-accent">{lot.id}</p>
        <h2 className="text-2xl font-semibold">{t(title)}</h2>
        <p className="text-coffee-600">{pick(lot.name, lang)}</p>
      </div>

      <div className="card">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs uppercase tracking-wide text-coffee-500">{t(label)}</dt>
              <dd className="font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="flex items-center gap-2 rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">
        <Hammer size={16} aria-hidden="true" />
        {t('stagePreview.note')}
      </p>
    </div>
  );
}
