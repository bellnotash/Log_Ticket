import * as XLSX from 'xlsx';

export const exportTicketsToExcel = (tickets) => {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const filename = `ticket_support_${dateStr}.xlsx`;

  // Prepare formatted rows
  const dataRows = tickets.map((t, index) => ({
    'STT': index + 1,
    'Thời gian tạo': formatDate(t.createdAt),
    'Mã NPP': t.distributorCode || '',
    'Tên NPP': t.distributorName || '',
    'Tên đầy đủ công ty': t.distributorFullName || '',
    'Nội dung ticket': t.content || '',
    'Ghi chú': t.note || '',
    'Người ghi': t.recorder || '',
    'Trạng thái log': t.status || 'Chưa log',
    'Thời gian log': t.loggedAt ? formatDate(t.loggedAt) : ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataRows);

  // Auto column widths
  const colWidths = [
    { wch: 6 },  // STT
    { wch: 20 }, // Thời gian tạo
    { wch: 12 }, // Mã NPP
    { wch: 18 }, // Tên NPP
    { wch: 38 }, // Tên đầy đủ
    { wch: 40 }, // Nội dung ticket
    { wch: 25 }, // Ghi chú
    { wch: 16 }, // Người ghi
    { wch: 14 }, // Trạng thái log
    { wch: 20 }  // Thời gian log
  ];
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Danh sách Ticket');

  XLSX.writeFile(workbook, filename);
};

const formatDate = (isoString) => {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds} ${day}/${month}/${year}`;
  } catch {
    return isoString;
  }
};
