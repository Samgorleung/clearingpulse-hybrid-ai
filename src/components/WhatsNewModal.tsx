import React, { useEffect } from 'react';
import { CHANGELOG_RELEASES } from '../data/changelog';
import { X, Sparkles, Layers, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface WhatsNewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WhatsNewModal: React.FC<WhatsNewModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getCategoryIcon = (category: string) => {
    if (category === 'Ergonomics & UI') return <Layers className="h-3.5 w-3.5 text-emerald-400" />;
    if (category === 'Architecture & Security') {
      return <ShieldCheck className="h-3.5 w-3.5 text-sky-400" />;
    }
    return <Sparkles className="h-3.5 w-3.5 text-amber-400" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="whats-new-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4 bg-slate-950/70">
          <div>
            <h2 id="whats-new-title" className="text-base font-semibold text-slate-100">
              ClearingPulse Release History & Changelog
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Synced with root <span className="font-mono text-slate-300">CHANGELOG.md</span> · Semantic Versioning
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close release notes modal"
            className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-100 hover:border-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Release Timeline */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {CHANGELOG_RELEASES.map((release) => (
            <section
              key={release.version}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-emerald-400">
                    {release.version}
                  </span>
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <h3 className="text-sm font-semibold text-slate-100">
                    {release.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  {release.isLatest && (
                    <span className="text-emerald-400 font-semibold">Latest</span>
                  )}
                  {release.isLatest && <span aria-hidden="true">·</span>}
                  <span>{release.date}</span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-300">{release.summary}</p>

              <div className="space-y-3.5">
                {release.sections.map((section) => (
                  <div key={section.category} className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                      {getCategoryIcon(section.category)}
                      <span>{section.category}</span>
                    </div>
                    <ul className="space-y-1.5 pl-1">
                      {section.items.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-400"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-slate-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/70 px-6 py-3">
          <span className="font-mono text-[11px] text-slate-400">
            Hybrid Web AI + Firebase Firestore Scaffolding
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
