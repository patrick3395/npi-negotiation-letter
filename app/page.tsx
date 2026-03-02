'use client';

import { useState, useEffect, useCallback } from 'react';
import { AppState, Finding, ReportInfo, LetterSettings } from './types';
import ProgressBar from './components/ProgressBar';
import Step1ImportReport from './components/Step1ImportReport';
import Step2ReviewFindings from './components/Step2ReviewFindings';
import Step3Customize from './components/Step3Customize';
import Step4GeneratedLetter from './components/Step4GeneratedLetter';

const STORAGE_KEY = 'npi-negotiation-draft';

const defaultState: AppState = {
  step: 1,
  reportInfo: { buyerName: '', sellerName: '', propertyAddress: '', closingDate: '', reportText: '' },
  findings: [],
  letterSettings: { tone: 'Collaborative', globalRequestType: 'repair', customParagraph: '', estimatedCostRange: '' },
  generatedLetter: '',
};

export default function Home() {
  const [state, setState] = useState<AppState>(defaultState);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setState(JSON.parse(saved));
    } catch { /* ignore */ }
    setHydrated(true);
  }, []);

  // Auto-save
  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, hydrated]);

  const update = useCallback(<K extends keyof AppState>(key: K, value: AppState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  }, []);

  const setReportInfo = (reportInfo: ReportInfo) => update('reportInfo', reportInfo);
  const setFindings = (findings: Finding[]) => update('findings', findings);
  const setLetterSettings = (letterSettings: LetterSettings) => update('letterSettings', letterSettings);

  // Step 1 → 2: parse report
  const parseReport = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('text', state.reportInfo.reportText);
      const res = await fetch('/api/parse-report', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const findings: Finding[] = data.findings.map((f: Omit<Finding, 'selected' | 'requestType'>) => ({
        ...f,
        selected: f.severity === 'Critical' || f.severity === 'Major',
        requestType: 'repair' as const,
      }));
      update('findings', findings);
      update('step', 2);
    } catch (err: unknown) {
      alert('Error analyzing report: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  // Step 3 → 4: generate letter (streaming)
  const generateLetter = async (toneOverride?: 'Firm' | 'Collaborative' | 'Urgent') => {
    setLoading(true);
    update('generatedLetter', '');
    update('step', 4);

    const settings = toneOverride ? { ...state.letterSettings, tone: toneOverride } : state.letterSettings;
    if (toneOverride) update('letterSettings', settings);

    try {
      const selectedFindings = state.findings.filter((f) => f.selected);
      const res = await fetch('/api/generate-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ findings: selectedFindings, reportInfo: state.reportInfo, letterSettings: settings }),
      });

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No response stream');
      const decoder = new TextDecoder();
      let letter = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const data = JSON.parse(line.slice(6));
              letter += data.text;
              update('generatedLetter', letter);
            } catch { /* skip malformed */ }
          }
        }
      }
    } catch (err: unknown) {
      alert('Error generating letter: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-[#1B2A4A] text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#1B2A4A] text-white py-4 px-6 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-wide">Noble Property Inspections</h1>
            <p className="text-[#C9A84C] text-sm font-medium">AI Negotiation Letter Generator</p>
          </div>
          <button
            onClick={() => { localStorage.removeItem(STORAGE_KEY); setState(defaultState); }}
            className="text-xs text-gray-400 hover:text-white transition"
          >
            Reset
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <ProgressBar currentStep={state.step} />

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8">
          {state.step === 1 && (
            <Step1ImportReport
              reportInfo={state.reportInfo}
              setReportInfo={setReportInfo}
              onNext={parseReport}
              loading={loading}
            />
          )}
          {state.step === 2 && (
            <Step2ReviewFindings
              findings={state.findings}
              setFindings={setFindings}
              onNext={() => update('step', 3)}
              onBack={() => update('step', 1)}
            />
          )}
          {state.step === 3 && (
            <Step3Customize
              findings={state.findings}
              setFindings={setFindings}
              letterSettings={state.letterSettings}
              setLetterSettings={setLetterSettings}
              onNext={() => generateLetter()}
              onBack={() => update('step', 2)}
              loading={loading}
            />
          )}
          {state.step === 4 && (
            <Step4GeneratedLetter
              letter={state.generatedLetter}
              setLetter={(l) => update('generatedLetter', l)}
              onBack={() => update('step', 3)}
              onRegenerate={(tone) => generateLetter(tone)}
              currentTone={state.letterSettings.tone}
            />
          )}
        </div>
      </main>
    </div>
  );
}
