'use client';

import { useCallback } from 'react';

interface Props {
  letter: string;
  setLetter: (l: string) => void;
  onBack: () => void;
  onRegenerate: (tone: 'Firm' | 'Collaborative' | 'Urgent') => void;
  currentTone: string;
}

export default function Step4GeneratedLetter({ letter, setLetter, onBack, onRegenerate, currentTone }: Props) {
  const wordCount = letter.trim().split(/\s+/).filter(Boolean).length;

  const copyToClipboard = useCallback(async () => {
    await navigator.clipboard.writeText(letter);
    alert('Copied to clipboard!');
  }, [letter]);

  const downloadDocx = useCallback(async () => {
    const { Document, Packer, Paragraph, TextRun } = await import('docx');
    const paragraphs = letter.split('\n').map(
      (line) =>
        new Paragraph({
          children: [new TextRun({ text: line, size: 24, font: 'Times New Roman' })],
          spacing: { after: 120 },
        })
    );
    const doc = new Document({ sections: [{ children: paragraphs }] });
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Repair_Request_Letter.docx';
    a.click();
    URL.revokeObjectURL(url);
  }, [letter]);

  const downloadPdf = useCallback(async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    const lines = doc.splitTextToSize(letter, 170);
    let y = 20;
    for (const line of lines) {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(11);
      doc.text(line, 20, y);
      y += 6;
    }
    doc.save('Repair_Request_Letter.pdf');
  }, [letter]);

  const emailDraft = useCallback(() => {
    const subject = encodeURIComponent('Repair Request - Home Inspection Findings');
    const body = encodeURIComponent(letter);
    window.open(`mailto:?subject=${subject}&body=${body}`);
  }, [letter]);

  const tones: Array<'Firm' | 'Collaborative' | 'Urgent'> = ['Firm', 'Collaborative', 'Urgent'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#1B2A4A]">Step 4: Your Negotiation Letter</h2>
        <span className="text-sm text-gray-500">{wordCount} words</span>
      </div>

      {/* Export buttons */}
      <div className="flex flex-wrap gap-2">
        <button onClick={copyToClipboard} className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition">📋 Copy</button>
        <button onClick={downloadDocx} className="px-4 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition">📄 Download .docx</button>
        <button onClick={downloadPdf} className="px-4 py-2 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition">📕 Download PDF</button>
        <button onClick={emailDraft} className="px-4 py-2 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition">✉️ Email Draft</button>
      </div>

      {/* Regenerate with different tone */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm text-gray-500">Regenerate with tone:</span>
        {tones.filter((t) => t !== currentTone).map((tone) => (
          <button
            key={tone}
            onClick={() => onRegenerate(tone)}
            className="px-3 py-1.5 text-xs border border-[#C9A84C] text-[#C9A84C] rounded-full hover:bg-[#C9A84C]/10 transition"
          >
            {tone}
          </button>
        ))}
      </div>

      {/* Editable letter */}
      <textarea
        value={letter}
        onChange={(e) => setLetter(e.target.value)}
        rows={24}
        className="w-full px-6 py-4 border border-gray-300 rounded-lg font-serif text-sm leading-relaxed focus:ring-2 focus:ring-[#1B2A4A] focus:border-transparent"
      />

      <div className="flex justify-between pt-4">
        <button onClick={onBack} className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">
          ← Back to Customize
        </button>
      </div>
    </div>
  );
}
