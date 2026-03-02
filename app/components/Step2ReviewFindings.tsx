'use client';

import { Finding, CATEGORY_ICONS, SEVERITY_COLORS } from '../types';

interface Props {
  findings: Finding[];
  setFindings: (f: Finding[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function Step2ReviewFindings({ findings, setFindings, onNext, onBack }: Props) {
  const toggleFinding = (id: string) => {
    setFindings(findings.map((f) => (f.id === id ? { ...f, selected: !f.selected } : f)));
  };

  const selectBySeverity = (severity: string) => {
    setFindings(findings.map((f) => (f.severity === severity ? { ...f, selected: true } : f)));
  };

  const updateDescription = (id: string, description: string) => {
    setFindings(findings.map((f) => (f.id === id ? { ...f, description } : f)));
  };

  const selectedCount = findings.filter((f) => f.selected).length;

  // Group by category
  const grouped = findings.reduce<Record<string, Finding[]>>((acc, f) => {
    if (!acc[f.category]) acc[f.category] = [];
    acc[f.category].push(f);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#1B2A4A]">Step 2: Review Findings</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => selectBySeverity('Critical')} className="px-3 py-1.5 text-xs font-medium bg-red-100 text-red-800 rounded-full hover:bg-red-200 transition">
            Select All Critical
          </button>
          <button onClick={() => selectBySeverity('Major')} className="px-3 py-1.5 text-xs font-medium bg-orange-100 text-orange-800 rounded-full hover:bg-orange-200 transition">
            Select All Major
          </button>
          <button onClick={() => setFindings(findings.map((f) => ({ ...f, selected: true })))} className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition">
            Select All
          </button>
          <button onClick={() => setFindings(findings.map((f) => ({ ...f, selected: false })))} className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-500 rounded-full hover:bg-gray-200 transition">
            Clear
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-500">{selectedCount} of {findings.length} findings selected for negotiation</p>

      <div className="space-y-6">
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category}>
            <h3 className="text-lg font-semibold text-[#1B2A4A] mb-3 flex items-center gap-2">
              <span>{CATEGORY_ICONS[category] || '📋'}</span>
              {category}
              <span className="text-xs text-gray-400 font-normal">({items.length})</span>
            </h3>
            <div className="space-y-2">
              {items.map((finding) => (
                <div
                  key={finding.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer ${
                    finding.selected ? 'border-[#C9A84C] bg-[#C9A84C]/5' : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                  onClick={() => toggleFinding(finding.id)}
                >
                  <input
                    type="checkbox"
                    checked={finding.selected}
                    onChange={() => toggleFinding(finding.id)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-[#C9A84C] focus:ring-[#C9A84C]"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${SEVERITY_COLORS[finding.severity]}`}>
                        {finding.severity}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={finding.description}
                      onChange={(e) => { e.stopPropagation(); updateDescription(finding.id, e.target.value); }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full text-sm text-gray-700 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#C9A84C] focus:outline-none py-0.5"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-4">
        <button onClick={onBack} className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">
          ← Back
        </button>
        <button
          onClick={onNext}
          disabled={selectedCount === 0}
          className="px-8 py-3 bg-[#1B2A4A] text-white rounded-lg hover:bg-[#1B2A4A]/90 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
        >
          Customize Letter →
        </button>
      </div>
    </div>
  );
}
