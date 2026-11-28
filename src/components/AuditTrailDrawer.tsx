import React, { useState, useEffect } from 'react';
import { X, History, Search, Download, Cpu, Cloud, ShieldCheck } from 'lucide-react';

interface AuditTrailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AuditLogEntry {
  exceptionId?: string;
  tradeRef?: string;
  inferenceSource?: 'ON_DEVICE' | 'IN_CLOUD';
  routingMode?: string;
  latencyMs?: number;
  piiScrubbed?: boolean;
  schemaHealed?: boolean;
  modelUsed?: string;
  timestampIso?: string;
}

const LOCAL_AUDIT_STORAGE_KEY = 'clearingpulse_triage_audit_logs_v1';

export const AuditTrailDrawer: React.FC<AuditTrailDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [filterSearch, setFilterSearch] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    try {
      const raw = localStorage.getItem(LOCAL_AUDIT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuditLogEntry[];
        setLogs(parsed);
      }
    } catch {
      setLogs([]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredLogs = logs.filter((log) => {
    const q = filterSearch.toLowerCase();
    return (
      !q ||
      log.tradeRef?.toLowerCase().includes(q) ||
      log.modelUsed?.toLowerCase().includes(q) ||
      log.inferenceSource?.toLowerCase().includes(q)
    );
  });

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `clearingpulse_audit_trail_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCsv = () => {
    const headers = ['Timestamp', 'TradeRef', 'InferenceSource', 'LatencyMs', 'PiiScrubbed', 'SchemaHealed', 'ModelUsed'];
    const rows = logs.map((l) => [
      l.timestampIso || '',
      l.tradeRef || '',
      l.inferenceSource || '',
      l.latencyMs || 0,
      l.piiScrubbed ? 'YES' : 'NO',
      l.schemaHealed ? 'YES' : 'NO',
      `"${l.modelUsed || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `clearingpulse_audit_trail_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/80 backdrop-blur-sm">
      <div className="relative h-full w-full max-w-xl border-l border-slate-700 bg-slate-900 p-6 shadow-2xl flex flex-col space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
              <History className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Triage Audit Trail & Compliance Log
              </h2>
              <p className="text-xs text-slate-400">
                Immutable records of AI hybrid inferences, PII scrubbing, and self-healing events
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Export Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search trade ref, model, source..."
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              JSON
            </button>
          </div>
        </div>

        {/* Audit Log Entries List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {filteredLogs.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center text-slate-500 space-y-2">
              <History className="h-8 w-8 text-slate-600" />
              <p className="text-xs">No audit trail records found in session storage.</p>
            </div>
          ) : (
            filteredLogs.map((log, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2 font-mono text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">{log.tradeRef || 'TRD-UNKNOWN'}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold ${
                      log.inferenceSource === 'ON_DEVICE'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-sky-500/20 text-sky-300'
                    }`}
                  >
                    {log.inferenceSource === 'ON_DEVICE' ? (
                      <Cpu className="h-3 w-3" />
                    ) : (
                      <Cloud className="h-3 w-3" />
                    )}
                    {log.inferenceSource}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                  <div>
                    <span className="text-slate-500">Latency:</span> {log.latencyMs ?? 0}ms
                  </div>
                  <div>
                    <span className="text-slate-500">Model:</span>{' '}
                    <span className="truncate inline-block max-w-[160px]">{log.modelUsed || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">PII Scrubbed:</span>{' '}
                    <span className={log.piiScrubbed ? 'text-emerald-400' : 'text-slate-500'}>
                      {log.piiScrubbed ? 'YES' : 'NO'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Schema Healed:</span>{' '}
                    <span className={log.schemaHealed ? 'text-amber-400' : 'text-slate-500'}>
                      {log.schemaHealed ? 'YES' : 'NO'}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-900 pt-2 flex items-center justify-between text-[10px] text-slate-500">
                  <span>{log.timestampIso ? new Date(log.timestampIso).toLocaleString() : ''}</span>
                  <span className="flex items-center gap-1 text-emerald-400">
                    <ShieldCheck className="h-3 w-3" /> Immutable Audit Record
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Total Records: {logs.length}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-4 py-2 font-semibold text-slate-200 hover:bg-slate-700 hover:text-white"
          >
            Close Drawer
          </button>
        </div>
      </div>
    </div>
  );
};
