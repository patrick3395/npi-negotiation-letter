'use client';

import { Finding, LetterSettings, CATEGORY_ICONS } from '../types';

interface Props {
  findings: Finding[];
  setFindings: (f: Finding[]) => void;
  letterSettings: LetterSettings;
  setLetterSettings: (s: LetterSettings) => void;
  onNext: () => void;
  onBack: () => void;
  loading: boolean;
}

const REQUEST_TYPES = [
  { value: 'repair', label: 'Repair before closing', icon: '🔨' },
  { value: 'credit', label: 'Credit in lieu of repair', icon: '💰' },
  { value: 'reduction', label: 'Price reduction', icon: '📉' },
] as const;

const TONES = [
  { value: 'Collaborative', label: 'Collaborative', desc: 'Professional and focused on agreement', icon: '🤝' },
  { value: 'Firm', label: 'Firm', desc: 'Assertive with contractual emphasis', icon: '📋' },
  { value: 'Urgent', label: 'Urgent', desc: 'Time-sensitive, emphasizes closing date', icon: '⏰' },
] as const;

export default function Step3Customize({ findings, setFindings, letterSettings, setLetterSettings, onNext, onBack, loading }: Props) {
  const selectedFindings = findings.filter((f) => f.selected);

  const updateSetting = <K extends keyof LetterSettings>(key: K, value: LetterSettings[K]) => {
    setLetterSettings({ ...letterSettings, [key]: value });
  };

  const updateFindingRequestType = (id: string, requestType: 'repair' | 'credit' | 'reduction') => {
    setFindings(findings.map((f) => (f.id === id ? { ...f, requestType } : f)));
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-[#1B2A4A]">Step 3: Customize Letter</h2>

      {/* Tone */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">Letter Tone</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TONES.map((tone) => (
            <button
              key={tone.value}
              onClick={() => updateSetting('tone', tone.value)}
              className={`p-4 rounded-lg border-2 text-left transition ${
                letterSettings.tone === tone.value
                  ? 'border-[#C9A84C] bg-[#C9A84C]/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-lg mb-1">{tone.icon} {tone.label}</div>
              <div className="text-xs text-gray-500">{tone.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Global Request Type */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">Request Type</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {REQUEST_TYPES.map((rt) => (
            <button
              key={rt.value}
              onClick={() => updateSetting('globalRequestType', rt.value)}
              className={`p-3 rounded-lg border-2 text-sm transition ${
                letterSettings.globalRequestType === rt.value
                  ? 'border-[#C9A84C] bg-[#C9A84C]/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {rt.icon} {rt.label}
            </button>
          ))}
          <button
            onClick={() => updateSetting('globalRequestType', 'per-item')}
            className={`p-3 rounded-lg border-2 text-sm transition ${
              letterSettings.globalRequestType === 'per-item'
                ? 'border-[#C9A84C] bg-[#C9A84C]/5'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            🎯 Per item
          </button>
        </div>
      </div>

      {/* Per-item request types */}
      {letterSettings.globalRequestType === 'per-item' && (
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Per-Item Request Type</label>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {selectedFindings.map((f) => (
              <div key={f.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50">
                <span className="text-sm">{CATEGORY_ICONS[f.category]}</span>
                <span className="flex-1 text-sm text-gray-700 truncate">{f.description}</span>
                <select
                  value={f.requestType}
                  onChange={(e) => updateFindingRequestType(f.id, e.target.value as 'repair' | 'credit' | 'reduction')}
                  className="text-xs border border-gray-300 rounded px-2 py-1"
                >
                  <option value="repair">Repair</option>
                  <option value="credit">Credit</option>
                  <option value="reduction">Price reduction</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Estimated cost */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">Estimated Repair Cost Range (optional)</label>
        <input
          type="text"
          value={letterSettings.estimatedCostRange}
          onChange={(e) => updateSetting('estimatedCostRange', e.target.value)}
          className="w-full max-w-md px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B2A4A] focus:border-transparent"
          placeholder="$8,000 - $12,000"
        />
      </div>

      {/* Custom paragraph */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">Custom Paragraph (optional)</label>
        <textarea
          value={letterSettings.customParagraph}
          onChange={(e) => updateSetting('customParagraph', e.target.value)}
          rows={3}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B2A4A] focus:border-transparent text-sm"
          placeholder="Add any additional context or requests..."
        />
      </div>

      <div className="flex justify-between pt-4">
        <button onClick={onBack} className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">
          ← Back
        </button>
        <button
          onClick={onNext}
          disabled={loading}
          className="px-8 py-3 bg-[#1B2A4A] text-white rounded-lg hover:bg-[#1B2A4A]/90 transition disabled:opacity-50 font-semibold"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              Generating...
            </span>
          ) : (
            'Generate Letter →'
          )}
        </button>
      </div>
    </div>
  );
}
