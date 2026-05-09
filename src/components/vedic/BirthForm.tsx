'use client';

import { useEffect, useRef, useState } from 'react';
import type { BirthData, Gender } from '@/lib/vedic/types';
import type { Translation } from '@/lib/i18n';
import { lookupBirthPlace } from '@/lib/vedic/places';

interface BirthFormProps {
  value: BirthData;
  t: Translation;
  disabled?: boolean;
  onChange: (value: BirthData) => void;
  onSubmit: () => void;
}

const inputClass = 'mt-1 w-full rounded-lg border border-temple-gold/25 bg-temple-ink/55 px-3 py-2.5 text-sm text-temple-ivory outline-none shadow-inner shadow-black/20 transition focus:border-temple-gold/80 focus:bg-temple-blue/80';

export default function BirthForm({ value, t, disabled, onChange, onSubmit }: BirthFormProps) {
  const [placeStatus, setPlaceStatus] = useState<'idle' | 'searching' | 'found' | 'not-found'>('idle');
  const [placeLabel, setPlaceLabel] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const lastAppliedRef = useRef('');

  function update<K extends keyof BirthData>(key: K, next: BirthData[K]) {
    onChange({ ...value, [key]: next });
  }

  useEffect(() => {
    if (!value.city.trim()) return;

    const key = `${value.city}|${value.countryCode}|${value.date}|${value.time}`;
    if (lastAppliedRef.current === key) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setPlaceStatus('searching');
      try {
        const place = await lookupBirthPlace(value, controller.signal);
        if (!place) {
          setPlaceStatus('not-found');
          return;
        }
        lastAppliedRef.current = key;
        setPlaceLabel(place.label);
        setPlaceStatus('found');
        onChange({
          ...value,
          city: place.city,
          countryCode: place.countryCode,
          latitude: Number(place.latitude.toFixed(4)),
          longitude: Number(place.longitude.toFixed(4)),
          timezone: place.timezone,
          timeZoneId: place.timeZoneId,
        });
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setPlaceStatus('not-found');
        }
      }
    }, 650);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [value.city, value.countryCode, value.date, value.time, value.latitude, value.longitude, value.timezone, value.timeZoneId, onChange, value]);

  return (
    <form
      className="mystic-panel rounded-[24px] p-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="mb-5 border-b border-temple-gold/15 pb-4">
        <div className="text-xs uppercase tracking-[0.32em] text-temple-gold/70">Birth Mantra</div>
        <h2 className="mt-2 font-display text-2xl text-temple-gold">{t.formTitle}</h2>
        <p className="mt-1 text-sm leading-6 text-temple-ivory/58">{t.formHint}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="text-xs text-temple-ivory/70">
          {t.name}
          <input className={inputClass} value={value.name} onChange={(event) => update('name', event.target.value)} disabled={disabled} />
        </label>

        <label className="text-xs text-temple-ivory/70">
          {t.gender}
          <select className={inputClass} value={value.gender} onChange={(event) => update('gender', event.target.value as Gender)} disabled={disabled}>
            <option value="male">{t.male}</option>
            <option value="female">{t.female}</option>
            <option value="other">{t.other}</option>
          </select>
        </label>

        <label className="text-xs text-temple-ivory/70">
          {t.date}
          <input className={inputClass} type="date" value={value.date} onChange={(event) => update('date', event.target.value)} disabled={disabled} />
        </label>

        <label className="text-xs text-temple-ivory/70">
          {t.time}
          <input className={inputClass} type="time" value={value.time} onChange={(event) => update('time', event.target.value)} disabled={disabled} />
        </label>

        <label className="text-xs text-temple-ivory/70">
          {t.city}
          <input className={inputClass} value={value.city} onChange={(event) => update('city', event.target.value)} disabled={disabled} />
        </label>

        <label className="text-xs text-temple-ivory/70">
          {t.country}
          <input className={inputClass} value={value.countryCode} onChange={(event) => update('countryCode', event.target.value.toUpperCase())} disabled={disabled} maxLength={2} />
        </label>
      </div>

      <div className="mt-3 rounded-2xl border border-temple-gold/15 bg-temple-ink/35 p-3 text-xs leading-6 text-temple-ivory/62">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="font-semibold text-temple-gold">{t.autoPlace}</div>
            <div>
              {placeStatus === 'searching' && t.placeSearching}
              {placeStatus === 'found' && `${t.placeFound}：${placeLabel || `${value.city}, ${value.countryCode}`} · ${value.latitude}, ${value.longitude} · ${value.timeZoneId || `UTC${value.timezone >= 0 ? '+' : ''}${value.timezone}`}`}
              {placeStatus === 'not-found' && t.placeNotFound}
              {placeStatus === 'idle' && `${value.city}, ${value.countryCode} · ${value.timeZoneId || `UTC${value.timezone >= 0 ? '+' : ''}${value.timezone}`}`}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvanced((current) => !current)}
            className="shrink-0 rounded-full border border-temple-gold/20 px-3 py-1 text-temple-gold transition hover:border-temple-gold/60"
          >
            {t.advancedLocation}
          </button>
        </div>
      </div>

      {showAdvanced && (
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="text-xs text-temple-ivory/70">
            {t.latitude}
            <input className={inputClass} type="number" step="0.0001" value={value.latitude} onChange={(event) => update('latitude', Number(event.target.value))} disabled={disabled} />
          </label>

          <label className="text-xs text-temple-ivory/70">
            {t.longitude}
            <input className={inputClass} type="number" step="0.0001" value={value.longitude} onChange={(event) => update('longitude', Number(event.target.value))} disabled={disabled} />
          </label>

          <label className="text-xs text-temple-ivory/70">
            {t.timezone}
            <input className={inputClass} type="number" step="0.5" value={value.timezone} onChange={(event) => update('timezone', Number(event.target.value))} disabled={disabled} />
          </label>

          <label className="text-xs text-temple-ivory/70">
            {t.timeZoneId}
            <input className={inputClass} value={value.timeZoneId || ''} onChange={(event) => update('timeZoneId', event.target.value)} disabled={disabled} />
          </label>
        </div>
      )}

      <div className="mt-4 flex items-center gap-3">
        <button
          type="submit"
          disabled={disabled}
          className="h-11 rounded-full bg-temple-gold px-6 text-sm font-bold text-temple-ink shadow-[0_0_28px_rgba(212,168,67,0.25)] transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {disabled ? t.calculating : t.calculate}
        </button>
      </div>
    </form>
  );
}
