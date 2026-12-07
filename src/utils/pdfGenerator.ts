import { jsPDF } from 'jspdf';
import type { ApplicationField, OcrExtractedData, SchemeMatch } from '../shared/types';

function cleanPdfText(input: string): string {
  // jsPDF built-in Helvetica handles Latin/ASCII reliably; strip unsupported control chars
  const trimmed = (input || '').replace(/\s+/g, ' ').trim();
  return trimmed || '____________________________';
}

export function generateFilledApplicationPdf(params: {
  schemeMatch: SchemeMatch | null;
  fields: ApplicationField[];
  ocrData: OcrExtractedData | null;
  districtNote?: string;
}): void {
  const { schemeMatch, fields, ocrData, districtNote } = params;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 48;

  // Civic Indigo Header Band
  doc.setFillColor(19, 32, 67);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('HAQDAR — CITIZEN WELFARE APPLICATION DRAFT', margin, 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    'Prepared for submission at BDO Office / Common Service Centre (CSC) / DLSA Front Office',
    margin,
    60
  );
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, pageWidth - margin, 60, {
    align: 'right',
  });

  y = 114;
  doc.setTextColor(19, 32, 67);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  const title = schemeMatch?.scheme_name || 'Government Welfare Scheme Application';
  const titleLines = doc.splitTextToSize(title, contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 16 + 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  if (schemeMatch?.department) {
    const deptLines = doc.splitTextToSize(`Department: ${schemeMatch.department}`, contentWidth);
    doc.text(deptLines, margin, y);
    y += deptLines.length * 13;
  }
  if (schemeMatch?.official_source_citation) {
    const citeLines = doc.splitTextToSize(
      `Reference Circular: ${schemeMatch.official_source_citation} (${schemeMatch.document_date || 'Latest'})`,
      contentWidth
    );
    doc.text(citeLines, margin, y);
    y += citeLines.length * 13;
  }
  if (districtNote) {
    doc.text(`Local Block / District: ${cleanPdfText(districtNote)}`, margin, y);
    y += 14;
  }

  y += 10;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  // Section 1: Applicant Details
  doc.setTextColor(19, 32, 67);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('1. APPLICANT DETAILS (AUTO-FILLED FROM VERIFIED ID)', margin, y);
  y += 16;

  if (ocrData?.document_type) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(6, 95, 70);
    doc.text(`Source Document Scanned: ${ocrData.document_type}`, margin, y);
    y += 16;
  }

  fields.forEach((field) => {
    if (y > 720) {
      doc.addPage();
      y = 52;
    }
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(250, 249, 246);
    doc.rect(margin, y - 12, contentWidth, 26, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`${field.label}:`, margin + 10, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(field.value.trim() ? 15 : 185, field.value.trim() ? 23 : 28, field.value.trim() ? 42 : 28);
    const valStr = field.value.trim() || '[ To be filled by applicant ]';
    doc.text(doc.splitTextToSize(valStr, contentWidth - 200)[0] || valStr, margin + 195, y + 4);
    y += 30;
  });

  // Section 2: Required Enclosures
  y += 10;
  if (y > 680) {
    doc.addPage();
    y = 52;
  }
  doc.setTextColor(19, 32, 67);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('2. REQUIRED SUPPORTING DOCUMENTS TO ATTACH', margin, y);
  y += 18;

  const docs = schemeMatch?.required_documents?.length
    ? schemeMatch.required_documents
    : [
        'Aadhaar Card / Voter ID photocopy',
        'Ration Card / Income or Land Record photocopy',
        'Bank Passbook first page (Aadhaar-seeded)',
        '2 Passport-size photographs',
      ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  docs.forEach((item) => {
    if (y > 750) {
      doc.addPage();
      y = 52;
    }
    doc.rect(margin, y - 8, 9, 9);
    const lines = doc.splitTextToSize(item, contentWidth - 20);
    doc.text(lines, margin + 18, y);
    y += lines.length * 14 + 6;
  });

  // Section 3: Office & Declaration
  y += 12;
  if (y > 680) {
    doc.addPage();
    y = 52;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(19, 32, 67);
  doc.text('3. SUBMISSION OFFICE & CITIZEN DECLARATION', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const officeLines = doc.splitTextToSize(
    `Where to Submit: ${schemeMatch?.where_to_go || 'Local Block Development Office (BDO) or Common Service Centre (CSC)'}`,
    contentWidth
  );
  doc.text(officeLines, margin, y);
  y += officeLines.length * 13 + 10;

  const decl =
    'I hereby declare that the above information is true and correct to the best of my knowledge. I understand that official government welfare applications and legal aid are free of cost.';
  const declLines = doc.splitTextToSize(decl, contentWidth);
  doc.text(declLines, margin, y);
  y += declLines.length * 13 + 34;

  doc.setDrawColor(100, 116, 139);
  doc.line(margin, y, margin + 170, y);
  doc.line(pageWidth - margin - 170, y, pageWidth - margin, y);
  y += 14;
  doc.setFontSize(9);
  doc.text('Date & Place', margin, y);
  doc.text('Applicant Signature / Thumb Impression', pageWidth - margin - 170, y);

  // Footer Notice
  doc.setFillColor(255, 247, 237);
  doc.rect(margin, 770, contentWidth, 42, 'F');
  doc.setTextColor(154, 52, 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    'CITIZEN SAFEGUARD: Never pay bribes or middleman fees. Never share bank OTPs or PINs.',
    margin + 10,
    787
  );
  doc.setFont('helvetica', 'normal');
  doc.text(
    'Free Legal Aid (NALSA / DLSA): Dial 15100   |   Women Helpline: 181   |   Emergency: 112',
    margin + 10,
    801
  );

  const safeSlug = (schemeMatch?.scheme_id || 'haqdar-application').replace(/[^a-z0-9-_]/gi, '-');
  doc.save(`${safeSlug}-draft-form.pdf`);
}

export function generateOfflineChecklistPdf(params: {
  schemeName: string;
  office: string;
  districtNote: string;
  documents: string[];
  checkedMap: Record<string, boolean>;
  citation: string;
}): void {
  const { schemeName, office, districtNote, documents, checkedMap, citation } = params;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;

  doc.setFillColor(19, 32, 67);
  doc.rect(0, 0, pageWidth, 80, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('HAQDAR — OFFLINE VISIT CHECKLIST', margin, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Carry this sheet when visiting your local government office or CSC.', margin, 58);

  let y = 110;
  doc.setTextColor(19, 32, 67);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const titleLines = doc.splitTextToSize(schemeName, contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 18 + 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(51, 65, 85);
  const officeLines = doc.splitTextToSize(
    `Office to Visit: ${office}${districtNote ? ` (${districtNote})` : ''}`,
    contentWidth
  );
  doc.text(officeLines, margin, y);
  y += officeLines.length * 15 + 16;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(19, 32, 67);
  doc.text('Documents Checklist:', margin, y);
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  documents.forEach((item) => {
    const isChecked = Boolean(checkedMap[item]);
    doc.setDrawColor(19, 32, 67);
    doc.rect(margin, y - 10, 12, 12);
    if (isChecked) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(4, 120, 87);
      doc.text('X', margin + 2.5, y);
    }
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(19, 32, 67);
    const lines = doc.splitTextToSize(item, contentWidth - 24);
    doc.text(lines, margin + 22, y);
    y += lines.length * 16 + 10;
  });

  y += 18;
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  const citeLines = doc.splitTextToSize(`Source: ${citation}`, contentWidth);
  doc.text(citeLines, margin, y);

  doc.setFillColor(236, 253, 245);
  doc.rect(margin, 765, contentWidth, 42, 'F');
  doc.setTextColor(6, 95, 70);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('No middleman fees or bribes required for official applications.', margin + 12, 783);
  doc.setFont('helvetica', 'normal');
  doc.text('Free Legal Aid Helpline (NALSA / DLSA): 15100 | Emergency: 112', margin + 12, 798);

  doc.save('haqdar-document-checklist.pdf');
}

export function buildWhatsAppSummaryText(params: {
  schemeName: string;
  benefitSummary: string;
  office: string;
  districtNote: string;
  documents: string[];
  checkedMap: Record<string, boolean>;
  citation: string;
}): string {
  const { schemeName, benefitSummary, office, districtNote, documents, checkedMap, citation } =
    params;

  const docLines = documents
    .map((d) => `${checkedMap[d] ? '[Ready]' : '[Pending]'} ${d}`)
    .join('\n');

  return [
    `*HaqDar Citizen Checklist*`,
    `Scheme: ${schemeName}`,
    benefitSummary ? `Benefit: ${benefitSummary}` : '',
    `Where to Go: ${office}${districtNote ? ` (${districtNote})` : ''}`,
    '',
    '*Documents Required:*',
    docLines,
    '',
    `Source: ${citation}`,
    'Note: Government scheme applications and NALSA Legal Aid (15100) are free. Never pay bribes or share bank OTPs.',
  ]
    .filter((line) => line !== '')
    .join('\n');
}
