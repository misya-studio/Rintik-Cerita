import { jsPDF } from 'jspdf';
import { Story } from '../types/story';

interface LoadedImage {
  dataUrl: string;
  width: number;
  height: number;
}

function loadImageAsDataUrl(src: string): Promise<LoadedImage | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      try {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || 600) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.88),
          width: w,
          height: h,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [228, 91, 71];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [
    Number.isFinite(r) ? r : 228,
    Number.isFinite(g) ? g : 91,
    Number.isFinite(b) ? b : 71,
  ];
}

function fitRect(imgW: number, imgH: number, boxX: number, boxY: number, boxW: number, boxH: number) {
  const imgRatio = imgW / Math.max(1, imgH);
  const boxRatio = boxW / Math.max(1, boxH);
  let drawW = boxW;
  let drawH = boxH;
  if (imgRatio > boxRatio) {
    drawH = boxW / imgRatio;
  } else {
    drawW = boxH * imgRatio;
  }
  return {
    x: boxX + (boxW - drawW) / 2,
    y: boxY + (boxH - drawH) / 2,
    w: drawW,
    h: drawH,
  };
}

function sanitizeFilename(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function normalizePdfText(text: string): string {
  return text
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...');
}

/**
 * Exports a complete storybook as a warm A4 landscape printable PDF
 * (cover + illustrated two-page spreads + closing moral message page).
 * Runs 100% client-side so it works seamlessly on GitHub Pages.
 */
export async function exportStoryToPdf(story: Story): Promise<void> {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageW = doc.internal.pageSize.getWidth(); // 297
  const pageH = doc.internal.pageSize.getHeight(); // 210
  const [accentR, accentG, accentB] = hexToRgb(story.accentColor);

  const paintPaperBg = () => {
    doc.setFillColor(250, 248, 243); // #FAF8F3
    doc.rect(0, 0, pageW, pageH, 'F');
    doc.setDrawColor(229, 221, 208); // #E5DDD0
    doc.setLineWidth(0.5);
    doc.roundedRect(8, 8, pageW - 16, pageH - 16, 4, 4, 'S');
  };

  // Preload cover + all page illustrations in parallel
  const [logoImg, coverImg, ...pageImgs] = await Promise.all([
    loadImageAsDataUrl('./assets/aistudio/Rintik_Lab_e482ad43.jpeg'),
    loadImageAsDataUrl(story.coverImage),
    ...story.pages.map((p) => loadImageAsDataUrl(p.imageUrl)),
  ]);

  // ---------- COVER PAGE ----------
  paintPaperBg();

  // Top accent strip
  doc.setFillColor(accentR, accentG, accentB);
  doc.roundedRect(16, 15, pageW - 32, 3, 1.5, 1.5, 'F');

  // Brand lockup top-left
  if (logoImg) {
    doc.addImage(logoImg.dataUrl, 'JPEG', 18, 24, 11, 11);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(35, 31, 26);
    doc.text('Rintik Cerita', 32, 29);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(110, 101, 90);
    doc.text('Rintiklab.my.id', 32, 33.5);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(35, 31, 26);
    doc.text('Rintik Cerita  ·  Rintiklab.my.id', 18, 30);
  }

  // Category / age metadata top-right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(accentR, accentG, accentB);
  doc.text(
    normalizePdfText(`${story.category}  ·  ${story.ageRange}  ·  ${story.pages.length} halaman`),
    pageW - 18,
    30,
    { align: 'right' },
  );

  // Left side: Cover artwork
  const coverBoxX = 18;
  const coverBoxY = 44;
  const coverBoxW = 148;
  const coverBoxH = 122;
  doc.setFillColor(255, 254, 250);
  doc.setDrawColor(226, 217, 201);
  doc.setLineWidth(0.5);
  doc.roundedRect(coverBoxX - 2, coverBoxY - 2, coverBoxW + 4, coverBoxH + 4, 3, 3, 'FD');

  if (coverImg) {
    const fitted = fitRect(coverImg.width, coverImg.height, coverBoxX, coverBoxY, coverBoxW, coverBoxH);
    doc.addImage(coverImg.dataUrl, 'JPEG', fitted.x, fitted.y, fitted.w, fitted.h);
  }

  // Right side: Cover Typography
  const infoX = 180;
  const infoW = pageW - infoX - 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(35, 31, 26);
  const titleLines = doc.splitTextToSize(normalizePdfText(story.title), infoW) as string[];
  doc.text(titleLines, infoX, 74);

  let cursorY = 74 + titleLines.length * 10.5 + 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(accentR, accentG, accentB);
  const subtitleLines = doc.splitTextToSize(normalizePdfText(story.subtitle), infoW) as string[];
  doc.text(subtitleLines, infoX, cursorY);

  cursorY += subtitleLines.length * 6.5 + 8;
  doc.setDrawColor(229, 221, 208);
  doc.line(infoX, cursorY, infoX + 36, cursorY);
  cursorY += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(92, 83, 73);
  const summaryLines = doc.splitTextToSize(normalizePdfText(story.summary), infoW) as string[];
  doc.text(summaryLines, infoX, cursorY, { lineHeightFactor: 1.5 });

  // Author footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(110, 101, 90);
  doc.text(normalizePdfText(`Karya: ${story.author}`), infoX, 166);

  doc.setFontSize(8.5);
  doc.setTextColor(140, 129, 117);
  doc.text('Buku Cerita Digital Siap Cetak  ·  Rintiklab.my.id', pageW / 2, pageH - 14, {
    align: 'center',
  });

  // ---------- STORY PAGES (Two-column Open Book Spread) ----------
  story.pages.forEach((page, idx) => {
    doc.addPage('a4', 'landscape');
    paintPaperBg();

    // Inner book card white paper
    doc.setFillColor(255, 254, 250);
    doc.setDrawColor(226, 217, 201);
    doc.setLineWidth(0.4);
    doc.roundedRect(14, 16, pageW - 28, pageH - 36, 4, 4, 'FD');

    // Subtle spine divider line
    const spineX = 172;
    doc.setDrawColor(236, 229, 216);
    doc.setLineWidth(0.5);
    doc.line(spineX, 20, spineX, pageH - 24);

    // Left page: full illustration
    const imgBoxX = 20;
    const imgBoxY = 26;
    const imgBoxW = 144;
    const imgBoxH = 146;
    const imgData = pageImgs[idx];
    if (imgData) {
      const fitted = fitRect(imgData.width, imgData.height, imgBoxX, imgBoxY, imgBoxW, imgBoxH);
      doc.setDrawColor(226, 217, 201);
      doc.setLineWidth(0.35);
      doc.rect(fitted.x - 0.8, fitted.y - 0.8, fitted.w + 1.6, fitted.h + 1.6, 'S');
      doc.addImage(imgData.dataUrl, 'JPEG', fitted.x, fitted.y, fitted.w, fitted.h);
    }

    // Right page: Chapter header + large calm story prose
    const textX = spineX + 12;
    const textW = pageW - textX - 22;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(accentR, accentG, accentB);
    doc.text(normalizePdfText(page.chapterTitle), textX, 38);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(140, 129, 117);
    doc.text(`Hal. ${page.pageNumber}`, pageW - 22, 38, { align: 'right' });

    doc.setDrawColor(236, 229, 216);
    doc.line(textX, 43, pageW - 22, 43);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(14.5);
    doc.setTextColor(35, 31, 26);
    const bodyLines = doc.splitTextToSize(normalizePdfText(page.text), textW) as string[];
    const textHeight = bodyLines.length * 8.2;
    const startY = Math.max(66, 102 - textHeight / 2);
    doc.text(bodyLines, textX, startY, { lineHeightFactor: 1.55 });

    // Bottom page footer
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(140, 129, 117);
    doc.text(normalizePdfText(story.title), 18, pageH - 12);
    doc.text(`${page.pageNumber} / ${story.pages.length}`, pageW / 2, pageH - 12, {
      align: 'center',
    });
    doc.text('Rintik Cerita', pageW - 18, pageH - 12, { align: 'right' });
  });

  // ---------- CLOSING / MORAL PAGE ----------
  doc.addPage('a4', 'landscape');
  paintPaperBg();

  doc.setFillColor(accentR, accentG, accentB);
  doc.roundedRect(pageW / 2 - 26, 48, 52, 3, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(35, 31, 26);
  doc.text('Cerita Selesai!', pageW / 2, 68, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(110, 101, 90);
  doc.text(normalizePdfText(`Terima kasih sudah membaca "${story.title}".`), pageW / 2, 80, {
    align: 'center',
  });

  // Moral message card
  const boxW = 190;
  const boxX = (pageW - boxW) / 2;
  doc.setFillColor(255, 254, 250);
  doc.setDrawColor(226, 217, 201);
  doc.setLineWidth(0.5);
  doc.roundedRect(boxX, 96, boxW, 48, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 118, 110);
  doc.text('Pesan Cerita', pageW / 2, 110, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(58, 51, 44);
  const moralLines = doc.splitTextToSize(normalizePdfText(story.moralMessage), boxW - 28) as string[];
  doc.text(moralLines, pageW / 2, 122, { align: 'center', lineHeightFactor: 1.5 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(140, 129, 117);
  doc.text(
    'Dirancang untuk momen membaca hangat bersama keluarga  ·  Rintiklab.my.id',
    pageW / 2,
    172,
    { align: 'center' },
  );

  doc.save(`rintik-cerita-${sanitizeFilename(story.title) || story.id}.pdf`);
}
