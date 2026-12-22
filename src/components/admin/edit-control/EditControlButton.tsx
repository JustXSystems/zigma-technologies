'use client';

import { useState } from 'react';
import type { ElementStyle } from '@/lib/about-sections';
import EditControlPanel from './EditControlPanel';
import {
  EDIT_CONTROL_PROFILES,
  asControlValue,
  mergeControlResult,
  summarizeControl,
  type EditControlProfileId,
  type EditControlValue,
} from './schema';

const BUTTON_STYLE_KEYS = ['color', 'background', 'fontSize', 'fontWeight', 'padding', 'border', 'borderRadius'] as const;

type ButtonLike = {
  label?: string;
  href?: string;
  variant?: string;
  hidden?: boolean;
  newTab?: boolean;
  size?: string;
  lift?: boolean;
  position?: string;
  style?: ElementStyle;
};

function flattenButton(value?: ButtonLike): EditControlValue {
  return {
    label: value?.label || '',
    href: value?.href || '',
    variant: value?.variant || 'primary',
    hidden: value?.hidden,
    newTab: value?.newTab,
    size: value?.size,
    lift: value?.lift,
    position: value?.position,
    ...(value?.style || {}),
  };
}

function unflattenButton(current: ButtonLike | undefined, next: EditControlValue, extra: 'product' | 'home' | false): ButtonLike {
  const style: ElementStyle = { ...(current?.style || {}) };
  for (const key of BUTTON_STYLE_KEYS) {
    const v = next[key];
    if (v === undefined || v === '') delete style[key];
    else (style as Record<string, unknown>)[key] = v;
  }
  const out: ButtonLike = {
    ...(current || {}),
    label: typeof next.label === 'string' ? next.label : '',
    href: typeof next.href === 'string' ? next.href : '',
    variant: typeof next.variant === 'string' && next.variant ? next.variant : 'primary',
    style: Object.keys(style).length ? style : undefined,
  };
  if (extra) {
    if (next.hidden === true) out.hidden = true;
    else delete out.hidden;
    if (next.newTab === true) out.newTab = true;
    else delete out.newTab;
  }
  if (extra === 'home') {
    if (typeof next.size === 'string' && next.size) out.size = next.size;
    else delete out.size;
    if (next.lift === true) out.lift = true;
    else delete out.lift;
    if (typeof next.position === 'string' && next.position) out.position = next.position;
    else delete out.position;
  }
  return out;
}

export default function EditControlButton<T extends object>({
  title,
  profile,
  value,
  onChange,
  placeholders,
  iconPresets,
  actionLabel = 'Properties',
}: {
  title: string;
  profile: EditControlProfileId;
  value?: T;
  onChange: (next: T) => void;
  placeholders?: Record<string, string>;
  iconPresets?: Array<{ key: string; label: string; svg: string }>;
  actionLabel?: string;
}) {
  const spec = EDIT_CONTROL_PROFILES[profile];
  const [open, setOpen] = useState(false);
  const isButton = profile === 'button' || profile === 'productButton' || profile === 'homeButton';
  const current = isButton ? flattenButton(value as ButtonLike | undefined) : asControlValue(value);

  return (
    <div className="es-trigger">
      <span className="es-trigger-mark es-trigger-mark-control" aria-hidden="true" />
      <div className="es-trigger-copy">
        <strong>{title}</strong>
        <span>{summarizeControl(current, spec)}</span>
      </div>
      <button type="button" className="admin-btn admin-btn-secondary es-trigger-btn" onClick={() => setOpen(true)}>
        {actionLabel}
      </button>
      {open ? (
        <EditControlPanel
          title={title}
          profile={spec}
          value={current}
          placeholders={placeholders}
          iconPresets={iconPresets}
          onClose={() => setOpen(false)}
          onApply={(next: EditControlValue) =>
            onChange(
              (isButton
                ? unflattenButton(
                    value as ButtonLike | undefined,
                    next,
                    profile === 'productButton' ? 'product' : profile === 'homeButton' ? 'home' : false
                  )
                : mergeControlResult(value, next, spec)) as T
            )
          }
        />
      ) : null}
    </div>
  );
}
