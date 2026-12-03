import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Bookmark, Crosshair, Download, Grid3x3, Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import FractalCanvas from '../components/FractalCanvas';
import StudioInspector from '../components/studio/StudioInspector';
import StudioSidePanels from '../components/studio/StudioSidePanels';
import { Button, Chip, IconButton } from '../components/ui';
import type { RenderStats } from '../api/types';
import { useFF } from '../lib/store';
import { formatCoord, formatZoom, zoomAt, type ViewLike } from '../lib/view';

export default function Studio() {
  const { t, label, params, color, setParams, spec, resetView, status, setStatus, openExport, addBookmark, notify, settings, setSettings } = useFF();
  const [supersample, setSupersample] = useState(settings.supersample || 1);
  const [panelWidth, setPanelWidth] = useState(320);
  const [fullscreen, setFullscreen] = useState(false);
  const [coordsOn, setCoordsOn] = useState(true);
  const [stats, setStats] = useState<RenderStats | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fullRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => setStatus({ render: 'idle', coords: null }), [setStatus]);
  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const onView = useCallback((v: ViewLike, record: boolean) => setParams({ center_x: v.center_x, center_y: v.center_y, span: v.span }, record), [setParams]);

  const zoomBy = (factor: number) => {
    const r = stageRef.current?.getBoundingClientRect();
    const w = r?.width || 800;
    const h = r?.height || 600;
    const v = zoomAt({ center_x: params.center_x, center_y: params.center_y, span: params.span, rotation: params.rotation }, factor, w / 2, h / 2, w, h);
    onView(v, true);
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void fullRef.current?.requestFullscreen?.();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = ((e.target as HTMLElement)?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '0') resetView();
      else if (e.key.toLowerCase() === 'f') toggleFullscreen();
      else if (e.key.toLowerCase() === 'b') {
        addBookmark();
        notify(t('studio.bookmarkSaved'), 'ok');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const startResize = (e: React.PointerEvent) => {
    e.preventDefault();
    const x0 = e.clientX;
    const w0 = panelWidth;
    const onMove = (ev: PointerEvent) => setPanelWidth(Math.max(260, Math.min(480, w0 + (x0 - ev.clientX))));
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const s = spec(params.fractal);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-ff-line bg-ff-panel px-2">
        <IconButton icon={ZoomIn} label={t('common.zoomIn')} onClick={() => zoomBy(2)} />
        <IconButton icon={ZoomOut} label={t('common.zoomOut')} onClick={() => zoomBy(0.5)} />
        <IconButton icon={RotateCcw} label={t('studio.resetView')} onClick={resetView} />
        <IconButton icon={fullscreen ? Minimize2 : Maximize2} label={fullscreen ? t('common.exitFullscreen') : t('common.fullscreen')} onClick={toggleFullscreen} />
        <div className="mx-1 h-5 w-px bg-ff-line" />
        <IconButton icon={Grid3x3} label={t('studio.axes')} active={settings.showAxes} onClick={() => setSettings({ showAxes: !settings.showAxes })} />
        <IconButton icon={Crosshair} label={t('studio.coords')} active={coordsOn} onClick={() => setCoordsOn((v) => !v)} />
        <div className="mx-1 h-5 w-px bg-ff-line" />
        <Button variant="ghost" size="xs" icon={Bookmark} onClick={() => {
          addBookmark();
          notify(t('studio.bookmarkSaved'), 'ok');
        }}>{t('studio.bookmark')}</Button>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden font-mono text-[10px] text-ff-mute lg:inline">
            {s ? label(s.name) : params.fractal} · {formatZoom(params.span)} · {params.max_iter} it
          </span>
          <Chip tone={status.render === 'rendering' ? 'cyan' : status.render === 'done' ? 'ok' : status.render === 'error' ? 'err' : 'neutral'}>
            {t(`status.${status.render}`)}
          </Chip>
          <Button variant="primary" size="xs" icon={Download} onClick={openExport}>{t('common.export')}</Button>
        </div>
      </div>

      <div ref={fullRef} className="flex min-h-0 flex-1 bg-ff-work">
        <div ref={stageRef} className="relative min-w-0 flex-1">
          <FractalCanvas params={params} color={color} onView={onView} reportStatus supersample={supersample}
            previewScale={settings.previewScale} showAxes={settings.showAxes} onStats={(st) => setStats(st)}>
            {coordsOn && status.coords ? (
              <div className="pointer-events-none absolute bottom-2 left-2 border border-ff-line/80 bg-ff-bg/85 px-2 py-1 font-mono text-[10px] leading-tight text-ff-dim">
                <div>Re {formatCoord(status.coords.x, 12)}</div>
                <div>Im {formatCoord(status.coords.y, 12)}</div>
              </div>
            ) : null}
            <div className="pointer-events-none absolute bottom-2 right-2 border border-ff-line/80 bg-ff-bg/85 px-2 py-1 text-right font-mono text-[10px] leading-tight text-ff-mute">
              <div className="text-ff-dim">{s ? label(s.name) : ''}</div>
              <div>{status.width}×{status.height} · {status.time ? `${Math.round(status.time)} ms` : '—'}{stats?.cached ? ' · cache' : ''}</div>
              {stats && stats.kind !== 'mask' ? <div>{t('studio.insideFraction')}: {(stats.inside_fraction * 100).toFixed(2)}%</div> : null}
            </div>
          </FractalCanvas>
        </div>
        <div role="separator" aria-orientation="vertical" onPointerDown={startResize}
          className="w-[3px] shrink-0 cursor-col-resize bg-ff-line transition-colors hover:bg-ff-accent/70" />
        <aside className="flex shrink-0 flex-col border-l border-ff-line bg-ff-panel" style={{ width: panelWidth }}>
          <div className="min-h-0 flex-1">
            <StudioInspector supersample={supersample} onSupersample={(v) => {
              setSupersample(v);
              setSettings({ supersample: v });
            }} />
          </div>
          <div className="shrink-0 border-t border-ff-line">
            <StudioSidePanels />
          </div>
        </aside>
      </div>
    </div>
  );
}
