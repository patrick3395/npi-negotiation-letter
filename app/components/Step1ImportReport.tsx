'use client';

import { ReportInfo } from '../types';
import { DEMO_REPORT } from '../demo-report';
import { useRef } from 'react';

interface Props {
  reportInfo: ReportInfo;
  setReportInfo: (info: ReportInfo) => void;
  onNext: () => void;
  loading: boolean;
}

export default function Step1ImportReport({ reportInfo, setReportInfo, onNext, loading }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const update = (field: keyof ReportInfo, value: string) => {
    setReportInfo({ ...reportInfo, [field]: value });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type === 'application/pdf') {
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await fetch('/api/parse-report', { method: 'POST', body: formData });
        const data = await res.json();
        if (data.error) {
          alert('Error parsing PDF: ' + data.error);
        }
        // The PDF route also parses findings, but we just need the text for step 1
        // We'll re-parse in onNext. For now just note the file was uploaded.
        update('reportText', `[PDF uploaded: ${file.name}]`);
      } catch {
        alert('Failed to upload PDF');
      }
    } else {
      const text = await file.text();
      update('reportText', text);
    }
  };

  const loadDemo = () => {
    setReportInfo({
      buyerName: 'John & Sarah Mitchell',
      sellerName: 'Robert Thompson',
      propertyAddress: '4821 Oakwood Lane, Cedar Park, TX 78613',
      closingDate: '2026-03-28',
      reportText: DEMO_REPORT,
    });
  };

  const canProceed = reportInfo.buyerName && reportInfo.sellerName && reportInfo.propertyAddress && reportInfo.closingDate && reportInfo.reportText.length > 50;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#1B2A4A]">Step 1: Import Inspection Report</h2>
        <button
          onClick={loadDemo}
          className="px-4 py-2 text-sm bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C] rounded-lg hover:bg-[#C9A84C]/20 transition font-medium"
        >
          📋 Load Demo Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Buyer Name</label>
          <input
            type="text"
            value={reportInfo.buyerName}
            onChange={(e) => update('buyerName', e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B2A4A] focus:border-transparent"
            placeholder="John & Jane Doe"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seller Name</label>
          <input
            type="text"
            value={reportInfo.sellerName}
            onChange={(e) => update('sellerName', e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B2A4A] focus:border-transparent"
            placeholder="Robert Smith"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Property Address</label>
          <input
            type="text"
            value={reportInfo.propertyAddress}
            onChange={(e) => update('propertyAddress', e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B2A4A] focus:border-transparent"
            placeholder="123 Main St, Austin, TX"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Closing Date</label>
          <input
            type="date"
            value={reportInfo.closingDate}
            onChange={(e) => update('closingDate', e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B2A4A] focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Inspection Report</label>
        <div className="flex gap-3 mb-2">
          <button
            onClick={() => fileRef.current?.click()}
            className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
          >
            📎 Upload PDF
          </button>
          <input ref={fileRef} type="file" accept=".pdf,.txt" className="hidden" onChange={handleFileUpload} />
          <span className="text-sm text-gray-400 self-center">or paste report text below</span>
        </div>
        <textarea
          value={reportInfo.reportText}
          onChange={(e) => update('reportText', e.target.value)}
          rows={12}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B2A4A] focus:border-transparent font-mono text-sm"
          placeholder="Paste your inspection report text here..."
        />
      </div>

      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={!canProceed || loading}
          className="px-8 py-3 bg-[#1B2A4A] text-white rounded-lg hover:bg-[#1B2A4A]/90 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              Analyzing Report...
            </span>
          ) : (
            'Analyze Report →'
          )}
        </button>
      </div>
    </div>
  );
}
