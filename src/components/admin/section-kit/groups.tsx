'use client';

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

const SHEET_TABS = [
  { id: 'content', label: 'Content' },
  { id: 'layout', label: 'Layout' },
  { id: 'style', label: 'Style' },
  { id: 'background', label: 'Background' },
] as const;

export type SheetTabId = (typeof SHEET_TABS)[number]['id'];

type GroupMeta = {
  id: string;
  title: string;
  description?: string;
  tab: SheetTabId;
  filled: boolean;
};

type SheetActions = {
  register: (meta: GroupMeta) => void;
  unregister: (id: string) => void;
};

type SheetView = {
  activeId: string | null;
  ready: boolean;
};

const GroupSheetActionsContext = createContext<SheetActions | null>(null);
const GroupSheetViewContext = createContext<SheetView | null>(null);

function tabForTitle(title: string): SheetTabId {
  const t = title.toLowerCase();
  if (
    /\b(background|slideshow|overlay|scrim|photo|glow)\b/.test(t) ||
    t.includes('images / videos') ||
    t.includes('photos & videos') ||
    t.includes('media slideshow')
  ) {
    return 'background';
  }
  if (
    t === 'layout' ||
    /\blayout\b/.test(t) ||
    /\b(height|motion|grid|column|placement)\b/.test(t) ||
    t.includes('marquee behavior') ||
    t.includes('tabs behavior') ||
    t.includes('counter animation')
  ) {
    return 'layout';
  }
  if (/\b(style|styling|typography|look)\b/.test(t) || t.includes('text styles')) return 'style';
  return 'content';
}

function pageHasSavedValue(node: HTMLElement | null): boolean {
  if (!node) return false;
  if (
    [...node.querySelectorAll('.es-trigger-copy span')].some((el) => {
      const text = (el.textContent || '').trim();
      return Boolean(text) && text !== 'Design default';
    })
  ) {
    return true;
  }
  if (node.querySelector('img[src], video[src], .az-admin-icon-preview svg, .az-admin-thumb img')) return true;
  if (
    [...node.querySelectorAll('.az-admin-panel-toggle')].some((el) => {
      const text = (el.textContent || '').replace(/[▾▸]/g, '').replace(/\s+/g, ' ').trim();
      return Boolean(text) && !/#\d+\s·\s*Untitled$/i.test(text);
    })
  ) {
    return true;
  }
  for (const el of node.querySelectorAll('input, textarea, select')) {
    if (el instanceof HTMLInputElement) {
      if (
        el.type === 'hidden' ||
        el.type === 'checkbox' ||
        el.type === 'radio' ||
        el.type === 'button' ||
        el.type === 'submit' ||
        el.type === 'color' ||
        el.type === 'file'
      ) {
        continue;
      }
      if (el.value.trim()) return true;
    } else if (el instanceof HTMLTextAreaElement && el.value.trim()) {
      return true;
    } else if (el instanceof HTMLSelectElement && String(el.value || '').trim()) {
      const label = (el.selectedOptions[0]?.textContent || '').trim();
      if (!/^(default|site default|site setting)\b/i.test(label)) return true;
    }
  }
  return false;
}

function sameMeta(a: GroupMeta, b: GroupMeta) {
  return a.title === b.title && a.description === b.description && a.tab === b.tab && a.filled === b.filled;
}

/** Owns Windows-style tabs and left-nav pages for every Group below it. Nested sheets reuse the same chrome. */
export function GroupProvider({ children }: { children: ReactNode }) {
  const [groups, setGroups] = useState<GroupMeta[]>([]);
  const [pickedId, setPickedId] = useState<string | null>(null);

  const register = useCallback((meta: GroupMeta) => {
    setGroups((prev) => {
      const index = prev.findIndex((g) => g.id === meta.id);
      if (index === -1) return [...prev, meta];
      if (sameMeta(prev[index], meta)) return prev;
      const next = [...prev];
      next[index] = meta;
      return next;
    });
  }, []);

  const unregister = useCallback((id: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const picked = groups.find((g) => g.id === pickedId) ?? null;
  const active = picked || groups.find((g) => g.filled) || groups[0] || null;
  const activeId = active?.id ?? null;
  const tab = active?.tab ?? 'content';
  const tabs = SHEET_TABS.filter((item) => groups.some((g) => g.tab === item.id));
  const pages = groups.filter((g) => g.tab === tab);
  const ready = groups.length === 0 || Boolean(activeId);

  const actions = useMemo<SheetActions>(() => ({ register, unregister }), [register, unregister]);
  const view = useMemo<SheetView>(() => ({ activeId, ready }), [activeId, ready]);

  const pickTab = (nextTab: SheetTabId) => {
    const ofTab = groups.filter((g) => g.tab === nextTab);
    const pick = ofTab.find((g) => g.filled) || ofTab[0];
    if (pick) setPickedId(pick.id);
  };

  return (
    <GroupSheetActionsContext.Provider value={actions}>
      <GroupSheetViewContext.Provider value={view}>
        <div className={groups.length ? 'az-sheet' : undefined}>
          {groups.length ? (
            <>
              <p className="az-admin-hint az-sheet-hint">Saved values are filled in. Empty fields keep the design default.</p>
              <div className="es-tabs" role="tablist" aria-label="Template groups">
                {tabs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === item.id}
                    className={`${tab === item.id ? 'is-on' : ''}${groups.some((g) => g.tab === item.id && g.filled) ? ' has-value' : ''}`}
                    onClick={() => pickTab(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          <div className={groups.length ? 'es-body az-sheet-body' : undefined}>
            {groups.length ? (
              <nav className="es-nav" aria-label="Template pages">
                {pages.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`${activeId === item.id ? 'is-on' : ''}${item.filled ? ' has-value' : ''}`}
                    onClick={() => setPickedId(item.id)}
                  >
                    {item.title}
                  </button>
                ))}
              </nav>
            ) : null}
            <div className={groups.length ? 'es-main az-sheet-main' : undefined}>
              {groups.length && active?.description ? <p className="az-admin-hint">{active.description}</p> : null}
              {children}
            </div>
          </div>
        </div>
      </GroupSheetViewContext.Provider>
    </GroupSheetActionsContext.Provider>
  );
}

/** One Windows property page inside a GroupProvider sheet. Nested Groups open the same tabs + left nav. */
export function Group({
  title,
  description,
  tab: tabProp,
  children,
}: {
  title: string;
  description?: string;
  tab?: SheetTabId;
  open?: boolean;
  children: ReactNode;
}) {
  const actions = useContext(GroupSheetActionsContext);
  const view = useContext(GroupSheetViewContext);
  const id = useId();
  const tab = tabProp || tabForTitle(title);
  const nodeRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!actions) return;
    actions.register({
      id,
      title,
      description,
      tab,
      filled: pageHasSavedValue(nodeRef.current),
    });
  });

  useLayoutEffect(() => {
    if (!actions) return;
    return () => actions.unregister(id);
  }, [actions, id]);

  if (!actions || !view) {
    return (
      <section className="az-admin-group">
        <h3 className="az-sheet-fallback-title">{title}</h3>
        {description ? <p className="az-admin-hint">{description}</p> : null}
        <GroupProvider>{children}</GroupProvider>
      </section>
    );
  }

  const hidden = view.ready && view.activeId !== id;
  return (
    <div
      ref={nodeRef}
      className="az-sheet-page az-admin-group"
      data-sheet-page={id}
      data-sheet-title={title}
      hidden={hidden}
    >
      <GroupProvider>{children}</GroupProvider>
    </div>
  );
}
