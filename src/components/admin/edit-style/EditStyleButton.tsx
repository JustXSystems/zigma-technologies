'use client';

import { useState } from 'react';
import EditStylePanel from './EditStylePanel';
import {
  EDIT_STYLE_PROFILES,
  asStyleValue,
  countStyleOverrides,
  mergeProfileResult,
  type EditStyleProfileId,
  type EditStyleValue,
} from './schema';

export default function EditStyleButton<T extends object>({
  title,
  profile,
  value,
  onChange,
  allowHide = true,
  fontSizePlaceholder,
  placeholders,
  previewText,
}: {
  title: string;
  profile: EditStyleProfileId;
  value?: T;
  onChange: (next: T) => void;
  allowHide?: boolean;
  fontSizePlaceholder?: string;
  placeholders?: Record<string, string>;
  previewText?: string;
}) {
  const spec = EDIT_STYLE_PROFILES[profile];
  const [open, setOpen] = useState(false);
  const count = countStyleOverrides(value, spec.keys);
  const current = asStyleValue(value);

  return (
    <div className="es-trigger">
      <span className="es-trigger-mark es-trigger-mark-style" aria-hidden="true" />
      <div className="es-trigger-copy">
        <strong>{title}</strong>
        <span>
          {previewText?.trim()
            ? `${previewText.trim()}${count ? ` · ${count} override${count === 1 ? '' : 's'}` : ''}`
            : count
              ? `${count} override${count === 1 ? '' : 's'}`
              : 'Design default'}
        </span>
      </div>
      <button type="button" className="admin-btn admin-btn-secondary es-trigger-btn" onClick={() => setOpen(true)}>
        Style
      </button>
      {open ? (
        <EditStylePanel
          title={title}
          profile={spec}
          value={current}
          allowHide={allowHide}
          fontSizePlaceholder={fontSizePlaceholder}
          placeholders={placeholders}
          previewText={previewText}
          onClose={() => setOpen(false)}
          onApply={(next: EditStyleValue) => onChange(mergeProfileResult(value, next, spec))}
        />
      ) : null}
    </div>
  );
}
