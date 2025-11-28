// Script to generate sample PDF files from markdown
// Run with: npx tsx scripts/generate-pdfs.ts

import { jsPDF } from 'jspdf';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplesDir = path.join(__dirname, '..', 'samples');

// Sample SOW data for generating PDFs
const sampleSOWs = [
  {
    filename: 'SOW_001_XYZ_Corp.pdf',
    sowNumber: '001',
    client: 'XYZ Corporation',
    effectiveDate: 'December 1st, 2025',
    endDate: 'May 31st, 2026',
    duration: '6 months',
    rates: [
      { profile: 'UX/UI Engineer', rate: 62 },
      { profile: 'Backend Engineer', rate: 75 },
    ],
    scope: [
      'Development of Custom Software Platforms',
      'Systems Design and Architecture',
      'Quality Assurance',
    ],
  },
  {
    filename: 'SOW_002_ABC_Tech.pdf',
    sowNumber: '002',
    client: 'ABC Technologies Inc.',
    effectiveDate: 'January 15th, 2026',
    endDate: 'April 14th, 2026',
    duration: '3 months',
    rates: [
      { profile: 'Full Stack Developer', rate: 80 },
      { profile: 'Mobile Developer', rate: 85 },
      { profile: 'DevOps Engineer', rate: 90 },
    ],
    scope: [
      'Full Stack Development',
      'Mobile Application Development',
      'DevOps and CI/CD',
    ],
  },
  {
    filename: 'SOW_003_Acme_Inc.pdf',
    sowNumber: '003',
    client: 'Acme Industries Inc.',
    effectiveDate: 'February 1st, 2025',
    endDate: 'January 31st, 2026',
    duration: '12 months',
    rates: [
      { profile: 'Technical Architect', rate: 120 },
      { profile: 'Senior Backend Engineer', rate: 95 },
      { profile: 'Data Engineer', rate: 100 },
      { profile: 'ML Engineer', rate: 110 },
      { profile: 'DevOps Engineer', rate: 90 },
    ],
    scope: [
      'Enterprise Application Development',
      'Data Engineering',
      'Machine Learning & AI',
      'Cloud Migration',
      'Security & Compliance',
    ],
  },
  {
    filename: 'SOW_004_XYZ_Corp_Renewal.pdf',
    sowNumber: '004',
    client: 'XYZ Corporation',
    effectiveDate: 'June 1st, 2026',
    endDate: 'November 30th, 2026',
    duration: '6 months',
    rates: [
      { profile: 'UX/UI Engineer', rate: 68 },
      { profile: 'Backend Engineer', rate: 82 },
      { profile: 'Data Analyst', rate: 70 },
    ],
    scope: [
      'Development of Custom Software Platforms',
      'Systems Design and Architecture',
      'Quality Assurance',
      'Analytics and Reporting',
    ],
  },
  {
    filename: 'SOW_005_StartUp_Labs.pdf',
    sowNumber: '005',
    client: 'StartUp Labs LLC',
    effectiveDate: 'November 1st, 2025',
    endDate: 'January 31st, 2026',
    duration: '3 months',
    rates: [
      { profile: 'Full Stack Developer', rate: 70 },
      { profile: 'QA Engineer', rate: 55 },
    ],
    scope: [
      'MVP Development',
      'Product Launch Support',
    ],
  },
];

function generatePDF(sow: typeof sampleSOWs[0]): void {
  const doc = new jsPDF();
  let y = 20;
  const lineHeight = 7;
  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();

  // Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(`STATEMENT OF WORK ${sow.sowNumber}`, pageWidth / 2, y, { align: 'center' });
  y += lineHeight * 2;

  // Parties section
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('PARTIES', margin, y);
  y += lineHeight;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`This Statement of Work ("SOW") is entered into by and between:`, margin, y);
  y += lineHeight;
  doc.text(`Client: ${sow.client} ("Client")`, margin, y);
  y += lineHeight;
  doc.text(`Provider: BairesDev LLC ("BairesDev")`, margin, y);
  y += lineHeight * 2;

  // Effective Date
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('EFFECTIVE DATE', margin, y);
  y += lineHeight;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`This SOW is effective as of ${sow.effectiveDate}.`, margin, y);
  y += lineHeight * 2;

  // Term
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('TERM', margin, y);
  y += lineHeight;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`The engagement shall continue for a minimum period of ${sow.duration},`, margin, y);
  y += lineHeight;
  doc.text(`ending on ${sow.endDate}.`, margin, y);
  y += lineHeight * 2;

  // Scope
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('SCOPE OF WORK', margin, y);
  y += lineHeight;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('BairesDev shall provide the following services to Client:', margin, y);
  y += lineHeight;
  
  sow.scope.forEach((item, index) => {
    doc.text(`${index + 1}. ${item}`, margin + 5, y);
    y += lineHeight;
  });
  y += lineHeight;

  // Rates
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('TEAM COMPOSITION AND RATES', margin, y);
  y += lineHeight;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('BairesDev shall assign the following profiles to this engagement:', margin, y);
  y += lineHeight * 1.5;
  
  // Table header
  doc.setFont('helvetica', 'bold');
  doc.text('Profile', margin, y);
  doc.text('Hourly Rate (USD)', margin + 80, y);
  y += lineHeight;
  
  // Table rows
  doc.setFont('helvetica', 'normal');
  sow.rates.forEach((rate) => {
    doc.text(rate.profile, margin, y);
    doc.text(`$${rate.rate}/hour`, margin + 80, y);
    y += lineHeight;
  });
  y += lineHeight;

  // Working Arrangements
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('WORKING ARRANGEMENTS', margin, y);
  y += lineHeight;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('- Team members shall work on a full-time basis (8-9 working hours per day)', margin, y);
  y += lineHeight;
  doc.text('- Working days per month: Approximately 20 days', margin, y);
  y += lineHeight;
  doc.text('- BairesDev will be compensated on an hourly basis', margin, y);
  y += lineHeight * 2;

  // Signatures
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('SIGNATURES', margin, y);
  y += lineHeight * 2;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`For Client (${sow.client}):`, margin, y);
  y += lineHeight * 3;
  doc.text('Name: _________________________', margin, y);
  y += lineHeight;
  doc.text('Date: _________________________', margin, y);
  y += lineHeight * 2;
  
  doc.text('For BairesDev LLC:', margin, y);
  y += lineHeight * 3;
  doc.text('Name: _________________________', margin, y);
  y += lineHeight;
  doc.text('Date: _________________________', margin, y);
  y += lineHeight * 2;

  // Reference
  doc.setFontSize(8);
  doc.text(`SOW Reference: SOW-${sow.sowNumber}`, margin, doc.internal.pageSize.getHeight() - 10);

  // Save
  const outputPath = path.join(samplesDir, sow.filename);
  const pdfOutput = doc.output('arraybuffer');
  fs.writeFileSync(outputPath, Buffer.from(pdfOutput));
  console.log(`Generated: ${sow.filename}`);
}

// Generate all PDFs
console.log('Generating sample SOW PDFs...\n');
sampleSOWs.forEach(generatePDF);
console.log('\nDone! Check the samples/ directory.');
