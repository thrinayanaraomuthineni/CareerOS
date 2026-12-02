import { jsPDF } from 'jspdf';
import type { ResumeData, ResumeSectionId } from '../types/domain';
import { DEFAULT_RESUME_SECTION_ORDER } from '../domain/resumeEngine';

/**
 * Generates and downloads a clean, multi-page, ATS-friendly vector PDF resume
 * supporting Classic, Modern, and Minimal templates.
 */
export function downloadResumePdf(resume: ResumeData): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 48;
  const maxWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 52;

  const template = resume.templateId ?? 'classic';
  const fontFamily = template === 'classic' ? 'times' : 'helvetica';
  const accentColor: [number, number, number] =
    template === 'modern'
      ? [37, 99, 235] // Electric blue
      : template === 'minimal'
      ? [51, 65, 85] // Slate 700
      : [15, 23, 42]; // Deep navy

  let y = 52;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > bottomLimit) {
      doc.addPage();
      y = 52;
    }
  };

  // Top accent bar for Modern template
  if (template === 'modern') {
    doc.setFillColor(...accentColor);
    doc.rect(0, 0, pageWidth, 8, 'F');
  }

  // Header
  const align = template === 'classic' ? 'center' : 'left';
  const headerX = template === 'classic' ? pageWidth / 2 : marginX;

  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(template === 'minimal' ? 20 : 22);
  doc.setTextColor(15, 23, 42);
  doc.text(resume.fullName.trim() || 'Student Resume', headerX, y, { align });
  y += 18;

  if (resume.headline.trim()) {
    doc.setFont(fontFamily, template === 'classic' ? 'italic' : 'normal');
    doc.setFontSize(11);
    doc.setTextColor(...accentColor);
    doc.text(resume.headline.trim(), headerX, y, { align });
    y += 16;
  }

  const contactItems = [
    resume.location.trim(),
    resume.email.trim(),
    resume.phone.trim(),
    resume.website.trim(),
  ].filter(Boolean);

  if (contactItems.length > 0) {
    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const contactLine = contactItems.join('   •   ');
    const wrappedContact = doc.splitTextToSize(contactLine, maxWidth);
    doc.text(wrappedContact, headerX, y, { align });
    y += wrappedContact.length * 13 + 6;
  }

  // Header divider
  doc.setDrawColor(template === 'modern' ? 191 : 203, template === 'modern' ? 219 : 213, template === 'modern' ? 254 : 225);
  doc.setLineWidth(template === 'minimal' ? 0.6 : 1);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 18;

  const drawSectionHeading = (title: string) => {
    ensureSpace(34);
    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...accentColor);
    doc.text(title.toUpperCase(), marginX, y);
    y += 5;
    if (template !== 'minimal') {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.75);
      doc.line(marginX, y, pageWidth - marginX, y);
    }
    y += 14;
  };

  const drawWrappedParagraph = (text: string, fontSize = 10, color: [number, number, number] = [30, 41, 59], indent = 0) => {
    if (!text.trim()) return;
    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines: string[] = doc.splitTextToSize(text.trim(), maxWidth - indent);
    for (const line of lines) {
      ensureSpace(15);
      doc.text(line, marginX + indent, y);
      y += 14;
    }
  };

  const drawBulletList = (items: string[]) => {
    const cleanItems = items.map((i) => i.trim()).filter(Boolean);
    for (const item of cleanItems) {
      doc.setFont(fontFamily, 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      const lines: string[] = doc.splitTextToSize(item, maxWidth - 14);
      ensureSpace(lines.length * 14 + 4);
      doc.text('•', marginX + 2, y);
      for (const line of lines) {
        doc.text(line, marginX + 14, y);
        y += 14;
      }
      y += 2;
    }
  };

  const order: ResumeSectionId[] =
    resume.sectionOrder && resume.sectionOrder.length > 0
      ? resume.sectionOrder
      : DEFAULT_RESUME_SECTION_ORDER;

  for (const section of order) {
    if (section === 'summary' && resume.summary.trim()) {
      drawSectionHeading('About');
      drawWrappedParagraph(resume.summary, 10, [30, 41, 59]);
      y += 8;
    } else if (section === 'education') {
      const valid = resume.education.filter(
        (e) => e.institution.trim() || e.qualification.trim()
      );
      if (valid.length > 0) {
        drawSectionHeading('Education');
        for (const edu of valid) {
          ensureSpace(34);
          doc.setFont(fontFamily, 'bold');
          doc.setFontSize(10.5);
          doc.setTextColor(15, 23, 42);
          doc.text(edu.qualification.trim() || edu.institution.trim(), marginX, y);
          if (edu.year.trim()) {
            doc.setFont(fontFamily, 'normal');
            doc.setFontSize(9.5);
            doc.setTextColor(100, 116, 139);
            doc.text(edu.year.trim(), pageWidth - marginX, y, { align: 'right' });
          }
          y += 14;
          if (edu.qualification.trim() && edu.institution.trim()) {
            doc.setFont(fontFamily, 'normal');
            doc.setFontSize(10);
            doc.setTextColor(51, 65, 85);
            doc.text(edu.institution.trim(), marginX, y);
            y += 13;
          }
          if (edu.details?.trim()) {
            drawWrappedParagraph(edu.details, 9.5, [71, 85, 105]);
          }
          y += 6;
        }
      }
    } else if (section === 'skills' && resume.skills.length > 0) {
      drawSectionHeading('Skills');
      drawWrappedParagraph(resume.skills.join('  •  '), 10, [30, 41, 59]);
      y += 8;
    } else if (section === 'projects') {
      const valid = resume.projects.filter((p) => p.title.trim());
      if (valid.length > 0) {
        drawSectionHeading('Academic & Personal Projects');
        for (const proj of valid) {
          ensureSpace(38);
          doc.setFont(fontFamily, 'bold');
          doc.setFontSize(10.5);
          doc.setTextColor(15, 23, 42);
          doc.text(proj.title.trim(), marginX, y);
          doc.setFont(fontFamily, 'normal');
          doc.setFontSize(9);
          doc.setTextColor(100, 116, 139);
          doc.text(`${proj.category} Project`, pageWidth - marginX, y, { align: 'right' });
          y += 14;
          if (proj.description.trim()) {
            drawWrappedParagraph(proj.description, 10, [51, 65, 85]);
          }
          const metaParts = [
            proj.skills?.trim() ? `Skills: ${proj.skills.trim()}` : '',
            proj.link?.trim() ? `Link: ${proj.link.trim()}` : '',
          ].filter(Boolean);
          if (metaParts.length > 0) {
            drawWrappedParagraph(metaParts.join('  |  '), 9, [71, 85, 105]);
          }
          y += 6;
        }
      }
    } else if (section === 'experience') {
      const valid = resume.experience.filter(
        (e) => e.role.trim() || e.organization.trim()
      );
      if (valid.length > 0) {
        drawSectionHeading('Internships & Experience');
        for (const exp of valid) {
          ensureSpace(36);
          doc.setFont(fontFamily, 'bold');
          doc.setFontSize(10.5);
          doc.setTextColor(15, 23, 42);
          const titleLine = [exp.role.trim(), exp.organization.trim()]
            .filter(Boolean)
            .join(' — ');
          doc.text(titleLine, marginX, y);
          if (exp.duration.trim()) {
            doc.setFont(fontFamily, 'normal');
            doc.setFontSize(9.5);
            doc.setTextColor(100, 116, 139);
            doc.text(exp.duration.trim(), pageWidth - marginX, y, { align: 'right' });
          }
          y += 14;
          if (exp.description.trim()) {
            drawWrappedParagraph(exp.description, 10, [51, 65, 85]);
          }
          y += 6;
        }
      }
    } else if (section === 'achievements' && resume.achievements.length > 0) {
      drawSectionHeading('Achievements & Awards');
      drawBulletList(resume.achievements);
      y += 6;
    } else if (section === 'certifications' && resume.certifications.length > 0) {
      drawSectionHeading('Certifications & Courses');
      drawBulletList(resume.certifications);
      y += 6;
    } else if (section === 'extracurriculars' && resume.extracurriculars.length > 0) {
      drawSectionHeading('Extracurricular Activities');
      drawBulletList(resume.extracurriculars);
      y += 6;
    }
  }

  const safeBaseName =
    (resume.fullName.trim() || 'student')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'student';
  const fileName = `${safeBaseName}-resume.pdf`;
  doc.save(fileName);
  return fileName;
}
