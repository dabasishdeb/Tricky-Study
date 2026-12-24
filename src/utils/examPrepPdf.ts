import { jsPDF } from 'jspdf';
import type { ProcessedDocument } from './documentProcessor';

export interface ExamPrepQuestion {
  num: string;
  question: string;
  answer: string;
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
  highlight?: string;
  note?: string;
}

export interface ExamPrepChapter {
  priority: number;
  label: string;
  title: string;
  topics: string;
  marks: string;
  questions: ExamPrepQuestion[];
}

export interface ExamPrepDocument {
  courseCode: string;
  title: string;
  subtitle: string;
  institution: string;
  aboutBullets: string[];
  chapters: ExamPrepChapter[];
  tips: string[];
  studyAdvice: string;
}

function cleanText(raw: string): string {
  return raw
    .replace(/([A-Z])\s+(?=[A-Z]\b)/g, '$1')
    .replace(/\s+/g, ' ')
    .replace(/\u200B|\u200C|\u200D/g, '')
    .trim();
}

export function buildExamPrepFromDoc(doc: ProcessedDocument, lang: 'en' | 'bn' = 'en'): ExamPrepDocument {
  const isBn = lang === 'bn';
  const cleanedTitle = cleanText(doc.title) || (isBn ? 'পরীক্ষার প্রস্তুতি গাইড' : 'Exam Preparation Guide');
  const groupSize = Math.max(1, Math.ceil(doc.pages.length / Math.min(6, Math.max(1, doc.pages.length))));
  const chapters: ExamPrepChapter[] = [];

  for (let i = 0; i < doc.pages.length; i += groupSize) {
    const slice = doc.pages.slice(i, i + groupSize);
    const chNum = chapters.length + 1;
    const firstPage = slice[0].page;
    const lastPage = slice[slice.length - 1].page;

    const questions: ExamPrepQuestion[] = slice.slice(0, 6).map((p, qIdx) => {
      const text = cleanText(p.text);
      const sentences = text
        .split(/(?<=[.!?।])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 20);

      const lead = sentences[0] || text.slice(0, 220) || (isBn ? `পৃষ্ঠা ${p.page}-এর মূল ধারণা।` : `Key concept from Page ${p.page}.`);
      const fullExplanation = sentences.slice(0, 2).join(' ') || lead;
      const rest = sentences.slice(2, 7);
      const anchorTerm = doc.keyTerms[(qIdx + i) % Math.max(1, doc.keyTerms.length)] || cleanedTitle;
      const realLifeExample = isBn
        ? `বাস্তব উদাহরণ: দৈনন্দিন জীবনে "${anchorTerm}" তখনই দেখা যায় যখন একটি সিস্টেমে ধাপে ধাপে ইনপুট থেকে ফলাফল তৈরি হয় (যেমন অনলাইন অর্ডার বা ক্লাস রুটিন)।`
        : `Real-Life Example: Think of "${anchorTerm}" like a daily system (e.g., an online order or class schedule) where inputs follow clear rules to produce a reliable output.`;
      const mnemonicTrick = isBn
        ? `মনে রাখার কৌশল: "${anchorTerm}" শব্দটি দিয়ে এই পৃষ্ঠার মূল সংজ্ঞা, কারণ ও ফলাফল একসাথে মনে রাখুন।`
        : `Memory Trick: Anchor "${anchorTerm}" to the three-step chain on Page ${p.page}: Definition → How it works → Why it matters.`;

      return {
        num: `Q${qIdx + 1}`,
        question: isBn
          ? `পৃষ্ঠা ${p.page}-এর মূল ধারণা ব্যাখ্যা করুন: ${lead.slice(0, 75)}${lead.length > 75 ? '...' : ''}`
          : `Explain the core concept from Page ${p.page}: ${lead.slice(0, 75)}${lead.length > 75 ? '...' : ''}`,
        answer: fullExplanation,
        bullets: [
          ...rest,
          realLifeExample,
          mnemonicTrick,
        ],
        note: isBn ? `সূত্র রেফারেন্স: পৃষ্ঠা ${p.page}` : `Source reference: Page ${p.page}`,
      };
    });

    const pageRange = firstPage === lastPage
      ? (isBn ? `পৃষ্ঠা ${firstPage}` : `Page ${firstPage}`)
      : (isBn ? `পৃষ্ঠা ${firstPage}–${lastPage}` : `Pages ${firstPage}–${lastPage}`);
    chapters.push({
      priority: chNum,
      label: isBn ? `অংশ-${chNum}: সেকশন ${chNum}` : `Part-A: Section ${chNum}`,
      title: isBn ? `${pageRange} — মূল ধারণা` : `${pageRange} — Key Concepts`,
      topics: doc.keyTerms.slice((chNum - 1) * 2, (chNum - 1) * 2 + 3).join(', ') || cleanedTitle,
      marks: '15–20',
      questions,
    });
  }

  return {
    courseCode: cleanedTitle.toUpperCase(),
    title: isBn ? 'অধ্যায়ভিত্তিক চূড়ান্ত পরীক্ষার প্রস্তুতি' : 'Chapter-wise Final Exam Preparation',
    subtitle: isBn ? 'সাজানো স্টাডি গাইড ও পরীক্ষার উত্তর — সহজ বাংলা' : 'Structured Study Guide & Exam Answers — Easy English',
    institution: isBn ? 'Tricky Study | আপলোডকৃত ডকুমেন্ট থেকে তৈরি' : 'Tricky Study | Generated from Uploaded Document',
    aboutBullets: isBn
      ? [
          `আপনার আপলোড করা ফাইল থেকে তৈরি: ${doc.fileName} (${doc.pages.length} পৃষ্ঠা)।`,
          'দ্রুত রিভিশনের জন্য উত্তরগুলো পরিষ্কার ও পরীক্ষামুখী ফরম্যাটে সাজানো হয়েছে।',
          'তাত্ত্বিক উত্তরগুলো সংক্ষিপ্ত, তথ্যবহুল এবং বুলেট পয়েন্টসহ দেওয়া হয়েছে।',
          'অধ্যায়গুলো গুরুত্ব অনুযায়ী সূচিপত্রে সাজানো ও ক্লিকেবল নেভিগেশন বাটনযুক্ত।',
        ]
      : [
          `Generated directly from your uploaded file: ${doc.fileName} (${doc.pages.length} page${doc.pages.length === 1 ? '' : 's'}).`,
          'Answers are structured in clear, exam-ready format for quick revision.',
          'Theory answers are concise and informative with bullet breakdowns.',
          'Chapters are indexed in priority order with clickable navigation buttons.',
        ],
    chapters,
    tips: isBn
      ? [
          'সেকশন ১ থেকে শুরু করে অগ্রাধিকার অনুযায়ী প্রতিটি প্রশ্নোত্তর পড়ুন।',
          'মূল সংজ্ঞা এবং গুরুত্বপূর্ণ পরিভাষাগুলো আগে মুখস্থ করুন।',
          'দ্রুত রিভিশনের জন্য সূচিপত্র ও Back to Index বাটন ব্যবহার করুন।',
        ]
      : [
          'Review each Q&A section in priority order starting from Section 1.',
          'Focus on key definitions and bold lead terms first.',
          'Use the clickable Index and Back to Index buttons for rapid revision.',
        ],
    studyAdvice: isBn
      ? 'বুলেট পয়েন্ট না দেখে প্রতিটি উত্তর নিজে মনে করার অনুশীলন করুন। পূর্ণ প্রস্তুতির জন্য ফ্ল্যাশকার্ড ও কুইজ মোড ব্যবহার করুন।'
      : 'Practice recalling each answer without looking at the bullet points. Combine this guide with Flashcards and timed Quiz mode for full exam readiness.',
  };
}

export function createExamPrepPDFDoc(data: ExamPrepDocument): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentW = pageW - margin * 2;
  const footerY = pageH - 30;

  // First compute chapter start pages (Page 1 = Cover/Index)
  const chapterPages: number[] = [];
  let estimatedPage = 2;
  for (const ch of data.chapters) {
    chapterPages.push(estimatedPage);
    let y = 100;
    for (const q of ch.questions) {
      const approxH = 90 + (q.bullets?.length || 0) * 16 + (q.note ? 28 : 0);
      if (y + approxH > footerY - 30) {
        estimatedPage += 1;
        y = 60;
      }
      y += approxH + 14;
    }
    estimatedPage += 1;
  }
  const revisionPageNum = estimatedPage;

  // === PAGE 1: COVER + ABOUT + INDEX ===
  doc.setFillColor(0, 0, 0);
  doc.rect(margin, 38, contentW, 3, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(data.courseCode.slice(0, 60), pageW / 2, 68, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(0, 0, 0);
  doc.text(data.title, pageW / 2, 98, { align: 'center' });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text(data.subtitle, pageW / 2, 120, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(data.institution, pageW / 2, 140, { align: 'center' });

  // Hairline rule
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.7);
  doc.line(margin, 158, pageW - margin, 158);

  // ABOUT THESE NOTES box
  let y = 176;
  const aboutH = 28 + data.aboutBullets.length * 16;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(1);
  doc.rect(margin, y, contentW, aboutH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(0, 0, 0);
  doc.text('ABOUT THESE NOTES', margin + 12, y + 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  let by = y + 34;
  for (const bullet of data.aboutBullets) {
    const wrapped = doc.splitTextToSize(`• ${bullet}`, contentW - 24);
    doc.text(wrapped[0], margin + 12, by);
    by += 16;
  }

  // INDEX black banner
  y = y + aboutH + 22;
  doc.setFillColor(0, 0, 0);
  doc.rect(margin, y, contentW, 24, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text('INDEX — Study in this priority order (tap a button to jump)', margin + 10, y + 16);

  // INDEX table header
  y += 30;
  const colPriority = 48;
  const colChapter = 140;
  const colMarks = 54;
  const colPage = 66;
  const colTopics = contentW - colPriority - colChapter - colMarks - colPage;

  doc.setFillColor(229, 231, 235);
  doc.rect(margin, y, contentW, 22, 'F');
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.6);
  doc.rect(margin, y, contentW, 22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(0, 0, 0);
  doc.text('Priority', margin + colPriority / 2, y + 14, { align: 'center' });
  doc.text('Chapter', margin + colPriority + 8, y + 14);
  doc.text('Important Topics', margin + colPriority + colChapter + 8, y + 14);
  doc.text('Marks', margin + colPriority + colChapter + colTopics + colMarks / 2, y + 14, { align: 'center' });
  doc.text('Page', margin + contentW - colPage / 2, y + 14, { align: 'center' });
  y += 22;

  const drawIndexRow = (priority: string, chTitle: string, topics: string, marks: string, targetPage: number) => {
    const rowH = 34;
    if (y + rowH > footerY - 20) return;
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.5);
    doc.rect(margin, y, contentW, rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(0, 0, 0);
    doc.text(priority, margin + colPriority / 2, y + 20, { align: 'center' });

    doc.setFontSize(8.8);
    doc.text(doc.splitTextToSize(chTitle, colChapter - 12)[0], margin + colPriority + 8, y + 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(doc.splitTextToSize(topics, colTopics - 12).slice(0, 2), margin + colPriority + colChapter + 8, y + 14);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(marks, margin + colPriority + colChapter + colTopics + colMarks / 2, y + 20, { align: 'center' });

    // Blue clickable button: Open p.X
    const btnX = margin + contentW - colPage + 6;
    const btnY = y + 8;
    const btnW = colPage - 12;
    const btnH = 18;
    doc.setFillColor(29, 78, 216);
    doc.roundedRect(btnX, btnY, btnW, btnH, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(255, 255, 255);
    doc.text(`Open p.${targetPage}`, btnX + btnW / 2, btnY + 12, { align: 'center' });
    doc.link(btnX, btnY, btnW, btnH, { pageNumber: targetPage });

    y += rowH;
  };

  data.chapters.forEach((ch, idx) => {
    drawIndexRow(String(ch.priority), ch.title, ch.topics, ch.marks, chapterPages[idx]);
  });
  drawIndexRow('–', 'Final Revision Priority & Tips', 'Priority table, corrections and study advice', '', revisionPageNum);

  // Caption
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Chapters are arranged by exam priority. Every page has a "Back to Index" button at the bottom.', margin, y + 16);

  // PDF Bookmarks (Outline)
  const outline = doc.outline;
  outline.add(null, 'Cover & Index', { pageNumber: 1 });

  // === CHAPTER CONTENT PAGES ===
  data.chapters.forEach((ch) => {
    doc.addPage();
    const chStartPage = doc.getNumberOfPages();
    const chBookmark = outline.add(null, `${ch.label} — ${ch.title}`, { pageNumber: chStartPage });
    let cy = 44;

    // Black Chapter Banner
    doc.setFillColor(0, 0, 0);
    doc.rect(margin, cy, contentW, 26, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text(`${ch.label} — ${ch.title}`, margin + 10, cy + 17);
    cy += 38;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    doc.text(`Important – ${ch.marks} Marks`, margin, cy);
    cy += 16;

    for (const q of ch.questions) {
      const qLines = doc.splitTextToSize(`${q.num}. ${q.question}`, contentW - 22);
      const qBoxH = Math.max(24, qLines.length * 14 + 10);
      const ansLines = doc.splitTextToSize(q.answer, contentW - 8);
      const bulletCount = q.bullets?.length || 0;
      const needed = qBoxH + 22 + ansLines.length * 13 + bulletCount * 16 + (q.note ? 28 : 0);

      if (cy + needed > footerY - 26) {
        doc.addPage();
        cy = 48;
      }

      // Left-bordered gray question bar
      outline.add(chBookmark, `${q.num}. ${q.question.slice(0, 60)}`, { pageNumber: doc.getNumberOfPages() });
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, cy, contentW, qBoxH, 'F');
      doc.setFillColor(0, 0, 0);
      doc.rect(margin, cy, 3.5, qBoxH, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(0, 0, 0);
      doc.text(qLines, margin + 11, cy + 16);
      cy += qBoxH + 14;

      // ANSWER label
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(0, 0, 0);
      doc.text('ANSWER', margin, cy);
      cy += 14;

      // Answer text
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.8);
      doc.setTextColor(15, 23, 42);
      doc.text(ansLines, margin, cy);
      cy += ansLines.length * 13 + 6;

      // Bullet points
      if (q.bullets && q.bullets.length > 0) {
        for (const b of q.bullets) {
          const bLines = doc.splitTextToSize(`• ${b}`, contentW - 18);
          if (cy + bLines.length * 13 > footerY - 24) {
            doc.addPage();
            cy = 48;
          }
          doc.text(bLines, margin + 10, cy);
          cy += bLines.length * 13 + 3;
        }
      }

      // Note box
      if (q.note) {
        cy += 4;
        doc.setDrawColor(148, 163, 184);
        doc.setLineDashPattern([3, 2], 0);
        doc.rect(margin, cy, contentW, 20);
        doc.setLineDashPattern([], 0);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        doc.text(q.note, margin + 8, cy + 13);
        cy += 28;
      }

      cy += 10;
    }
  });

  // === LAST PAGE: FINAL REVISION PRIORITY ===
  doc.addPage();
  outline.add(null, 'Final Revision Priority & Exam Tips', { pageNumber: doc.getNumberOfPages() });
  let ry = 44;
  doc.setFillColor(0, 0, 0);
  doc.rect(margin, ry, contentW, 26, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text('Final Revision Priority & Exam Tips', margin + 10, ry + 17);
  ry += 44;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(0, 0, 0);
  doc.text('Important corrections and exam tips', margin, ry);
  ry += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  data.tips.forEach((tip, i) => {
    const lines = doc.splitTextToSize(`${i + 1}. ${tip}`, contentW - 10);
    doc.text(lines, margin + 4, ry);
    ry += lines.length * 14 + 6;
  });

  ry += 10;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(1);
  const adviceLines = doc.splitTextToSize(data.studyAdvice, contentW - 24);
  const adviceH = 26 + adviceLines.length * 14;
  doc.rect(margin, ry, contentW, adviceH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('STUDY ADVICE', margin + 12, ry + 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(adviceLines, margin + 12, ry + 32);

  // === FOOTERS WITH < Back to Index ON EVERY PAGE ===
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(71, 85, 105);
    doc.text(data.title, pageW / 2, footerY + 4, { align: 'center' });
    doc.text(`Page ${p} of ${totalPages}`, pageW - margin, footerY + 4, { align: 'right' });

    if (p > 1) {
      const btnW = 74;
      const btnH = 18;
      doc.setFillColor(29, 78, 216);
      doc.roundedRect(margin, footerY - 9, btnW, btnH, 3, 3, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('< Back to Index', margin + btnW / 2, footerY + 3, { align: 'center' });
      doc.link(margin, footerY - 9, btnW, btnH, { pageNumber: 1 });
    }
  }

  return doc;
}

export function downloadExamPrepPDF(filename: string, processed: ProcessedDocument, lang: 'en' | 'bn' = 'en'): void {
  const prep = buildExamPrepFromDoc(processed, lang);
  const pdf = createExamPrepPDFDoc(prep);
  pdf.save(filename);
}
