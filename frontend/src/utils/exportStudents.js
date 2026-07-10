import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import i18n from '../i18n';
import { LEVELS } from './mockData';

const COLORS = {
  navy: [28, 47, 112],
  blue: [6, 166, 241],
  green: [16, 175, 19],
  purple: [116, 63, 144],
  red: [255, 93, 93],
};

const today = () => new Date().toISOString().split('T')[0];
const tr = (key, options) => i18n.t(key, options);
const locale = () => (i18n.language || '').startsWith('en') ? 'en-US' : 'id-ID';
const empty = (value) => value || '-';
const levelInfo = (value) => LEVELS.find(level => level.value === value);
const levelLabel = (value) => tr(`levels.${value}`, { defaultValue: levelInfo(value)?.label || value || '-' });
const trackLabel = (value) => levelInfo(value)?.track || '-';
const dayLabel = (value) => value ? tr(`days.${value}`, { defaultValue: value }) : '-';
const frequencyLabel = (value) => value === 'TWICE' ? tr('twice') : tr('once');
const statusLabel = (value) => value === 'active' ? tr('active') : tr('inactive');
const yesNo = (value) => value ? tr('yes') : tr('no');
const ptmLabel = (value) => value ? tr('completed') : tr('ptmPending');

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(locale(), { day: '2-digit', month: 'short', year: 'numeric' });
};

const summary = (students) => ({
  total: students.length,
  active: students.filter(s => s.status === 'active').length,
  inactive: students.filter(s => s.status !== 'active').length,
  laptop: students.filter(s => s.rentLaptop).length,
  ptmDone: students.filter(s => s.ptmDone).length,
  ptmPending: students.filter(s => !s.ptmDone).length,
  teachers: new Set(students.map(s => s.teacherName).filter(Boolean)).size,
});

const columns = () => ({
  no: tr('exportColNo'),
  name: tr('exportColName'),
  nickname: tr('exportColNickname'),
  lms: tr('exportColLms'),
  category: tr('exportColCategory'),
  level: tr('exportColLevel'),
  track: tr('exportColTrack'),
  language: tr('exportColLanguage'),
  teacher: tr('exportColTeacher'),
  schedule1: tr('exportColSchedule1'),
  schedule2: tr('exportColSchedule2'),
  frequency: tr('exportColFrequency'),
  laptop: tr('exportColLaptop'),
  projectType: tr('exportColProjectType'),
  projectTitle: tr('exportColProjectTitle'),
  projectLink: tr('exportColProjectLink'),
  scratch: tr('exportColScratch'),
  google: tr('exportColGoogle'),
  coSpace: tr('exportColCoSpace'),
  ptm: tr('ptmShort'),
  ptmSchedule: tr('ptmSchedule'),
  status: tr('exportColStatus'),
  notesCount: tr('exportColNotesCount'),
});

const fullRows = (students) => {
  const c = columns();
  return students.map((student, index) => ({
    [c.no]: index + 1,
    [c.name]: empty(student.name),
    [c.nickname]: empty(student.nickname),
    [c.lms]: empty(student.lmsUsername),
    [c.category]: empty(student.category),
    [c.level]: levelLabel(student.level),
    [c.track]: trackLabel(student.level),
    [c.language]: empty(student.language),
    [c.teacher]: empty(student.teacherName),
    [c.schedule1]: student.lessonDay1 ? `${dayLabel(student.lessonDay1)} ${student.lessonTime1 || ''}`.trim() : '-',
    [c.schedule2]: student.lessonDay2 ? `${dayLabel(student.lessonDay2)} ${student.lessonTime2 || ''}`.trim() : '-',
    [c.frequency]: frequencyLabel(student.frequency),
    [c.laptop]: yesNo(student.rentLaptop),
    [c.projectType]: empty(student.projectType),
    [c.projectTitle]: empty(student.projectTitle),
    [c.projectLink]: empty(student.projectLink),
    [c.scratch]: empty(student.scratchAccount),
    [c.google]: empty(student.googleAccount),
    [c.coSpace]: empty(student.coSpaceNo),
    [c.ptm]: ptmLabel(student.ptmDone),
    [c.ptmSchedule]: formatDate(student.ptmSchedule),
    [c.status]: statusLabel(student.status),
    [c.notesCount]: student.progressNotes?.length || 0,
  }));
};

const pdfRows = (students) => {
  const c = columns();
  return fullRows(students).map(row => [
    row[c.no],
    row[c.name],
    row[c.lms],
    row[c.category],
    row[c.level],
    row[c.track],
    row[c.teacher],
    row[c.schedule1],
    row[c.laptop],
    row[c.ptm],
    row[c.status],
    row[c.notesCount],
  ]);
};

const addPdfHeader = (doc, students) => {
  const stats = summary(students);

  doc.setFillColor(...COLORS.navy);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 58, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont(undefined, 'bold');
  doc.text(tr('exportSummaryTitle'), 32, 28);
  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.text(`${tr('exportDataStudents')} | ${tr('exportedAt')}: ${new Date().toLocaleString(locale())}`, 32, 44);

  const cards = [
    [tr('totalStudents'), stats.total, COLORS.blue],
    [tr('active'), stats.active, COLORS.green],
    [tr('ptmCompleted'), stats.ptmDone, COLORS.purple],
    [tr('laptopRental'), stats.laptop, COLORS.red],
  ];

  cards.forEach(([label, value, color], index) => {
    const x = 32 + (index * 128);
    doc.setDrawColor(...color);
    doc.setFillColor(248, 251, 255);
    doc.roundedRect(x, 70, 112, 38, 6, 6, 'FD');
    doc.setTextColor(...color);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text(String(value), x + 10, 91);
    doc.setTextColor(105, 105, 105);
    doc.setFontSize(8);
    doc.text(label, x + 10, 102);
  });
};

// Prosedur export: membuat PDF tabel siswa yang siap dibagikan.
export const exportStudentsToPDF = (students) => {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  addPdfHeader(doc, students);
  const c = columns();

  autoTable(doc, {
    startY: 126,
    head: [[c.no, tr('studentName'), 'LMS', c.category, c.level, c.track, c.teacher, tr('schedule'), tr('laptop'), c.ptm, c.status, tr('notes')]],
    body: students.length ? pdfRows(students) : [['-', tr('exportNoData'), '-', '-', '-', '-', '-', '-', '-', '-', '-', '-']],
    styles: { fontSize: 7.2, cellPadding: 4, valign: 'middle', overflow: 'linebreak' },
    headStyles: { fillColor: COLORS.navy, textColor: 255, fontStyle: 'bold', halign: 'center' },
    alternateRowStyles: { fillColor: [245, 249, 255] },
    columnStyles: {
      0: { cellWidth: 28, halign: 'center' },
      1: { cellWidth: 110 },
      2: { cellWidth: 64 },
      3: { cellWidth: 48, halign: 'center' },
      4: { cellWidth: 90 },
      5: { cellWidth: 82 },
      6: { cellWidth: 74 },
      7: { cellWidth: 72 },
      8: { cellWidth: 44, halign: 'center' },
      9: { cellWidth: 52, halign: 'center' },
      10: { cellWidth: 52, halign: 'center' },
      11: { cellWidth: 36, halign: 'center' },
    },
    didDrawPage: () => {
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(120);
      doc.text(
        tr('exportPage', { page: doc.internal.getCurrentPageInfo().pageNumber, total: pageCount }),
        doc.internal.pageSize.getWidth() - 82,
        doc.internal.pageSize.getHeight() - 18
      );
    },
  });

  doc.save(`timedoor_students_${today()}.pdf`);
};

const makeSummarySheet = (students) => {
  const stats = summary(students);
  return XLSX.utils.aoa_to_sheet([
    [tr('exportSummaryTitle')],
    [tr('exportSummaryLabel')],
    [],
    [tr('exportedAt'), new Date().toLocaleString(locale())],
    [tr('totalStudents'), stats.total],
    [tr('activeStudents'), stats.active],
    [tr('inactiveStudents'), stats.inactive],
    [tr('ptmCompleted'), stats.ptmDone],
    [tr('pendingPtm'), stats.ptmPending],
    [tr('laptopRental'), stats.laptop],
    [tr('teacherCountInData'), stats.teachers],
  ]);
};

const makeDataSheet = (students) => {
  const sheet = XLSX.utils.json_to_sheet(fullRows(students), { header: Object.values(columns()) });
  sheet['!cols'] = [
    { wch: 6 }, { wch: 28 }, { wch: 16 }, { wch: 16 }, { wch: 12 },
    { wch: 26 }, { wch: 20 }, { wch: 10 }, { wch: 22 }, { wch: 18 },
    { wch: 18 }, { wch: 14 }, { wch: 13 }, { wch: 18 }, { wch: 24 },
    { wch: 36 }, { wch: 18 }, { wch: 24 }, { wch: 14 }, { wch: 12 },
    { wch: 14 }, { wch: 12 }, { wch: 14 },
  ];
  if (sheet['!ref']) sheet['!autofilter'] = { ref: XLSX.utils.encode_range(XLSX.utils.decode_range(sheet['!ref'])) };
  return sheet;
};

// Prosedur export: membuat workbook .xlsx dengan sheet ringkasan dan data lengkap.
export const exportStudentsToExcel = (students) => {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, makeSummarySheet(students), tr('summarySheet'));
  XLSX.utils.book_append_sheet(workbook, makeDataSheet(students), tr('dataSheet'));
  XLSX.writeFile(workbook, `timedoor_students_${today()}.xlsx`);
};
