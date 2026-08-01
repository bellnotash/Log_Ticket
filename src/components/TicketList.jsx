import React, { useState, useMemo, useEffect, useDeferredValue } from 'react';
import { STATUS_LOGGED, STATUS_UNLOGGED, RECORDERS } from '../constants/distributors';
import { 
  Search, 
  Edit3, 
  Trash2, 
  Clock, 
  FileText,
  Check
} from 'lucide-react';
import { getLocalDateKey } from '../utils/attendance';
import { DateRangePicker } from './DateRangePicker';

export const TicketList = ({ 
  tickets, 
  distributors,
  onToggleStatus, 
  onEditTicket, 
  onDeleteTicket,
  onFilteredTicketsChange
}) => {
  const PAGE_SIZE = 5;
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'UNLOGGED' | 'LOGGED'
  const [nppFilter, setNppFilter] = useState('ALL');
  const [recorderFilter, setRecorderFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const distributorOptions = useMemo(() => {
    const options = new Map(distributors.map((item) => [item.code, item]));
    tickets.forEach((ticket) => {
      if (ticket.distributorCode && !options.has(ticket.distributorCode)) {
        options.set(ticket.distributorCode, { code: ticket.distributorCode, name: ticket.distributorName || 'NPP đã xóa' });
      }
    });
    return [...options.values()];
  }, [distributors, tickets]);
  const recorderOptions = useMemo(
    () => [...new Set([...RECORDERS.map((item) => item.name), ...tickets.map((ticket) => ticket.recorder)].filter(Boolean))],
    [tickets]
  );

  // Filtered tickets with memoization
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      // Status Filter
      if (statusFilter === 'UNLOGGED' && t.status !== STATUS_UNLOGGED) return false;
      if (statusFilter === 'LOGGED' && t.status !== STATUS_LOGGED) return false;

      // NPP Filter
      if (nppFilter !== 'ALL' && t.distributorCode !== nppFilter) return false;
      if (recorderFilter !== 'ALL' && t.recorder !== recorderFilter) return false;

      if (dateFrom || dateTo) {
        const ticketDate = getLocalDateKey(new Date(t.createdAt));
        const start = dateFrom || dateTo;
        const end = dateTo || dateFrom;
        const rangeStart = start <= end ? start : end;
        const rangeEnd = start <= end ? end : start;
        if (ticketDate < rangeStart || ticketDate > rangeEnd) return false;
      }

      // Search term filter
      if (deferredSearchTerm.trim()) {
        const query = deferredSearchTerm.toLowerCase().trim();
        const code = (t.distributorCode || '').toLowerCase();
        const name = (t.distributorName || '').toLowerCase();
        const fullName = (t.distributorFullName || '').toLowerCase();
        const content = (t.content || '').toLowerCase();
        const recorder = (t.recorder || '').toLowerCase();
        const note = (t.note || '').toLowerCase();

        return (
          code.includes(query) ||
          name.includes(query) ||
          fullName.includes(query) ||
          content.includes(query) ||
          recorder.includes(query) ||
          note.includes(query)
        );
      }

      return true;
    });
  }, [tickets, statusFilter, nppFilter, recorderFilter, deferredSearchTerm, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / PAGE_SIZE));
  const displayedTickets = useMemo(
    () => filteredTickets.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filteredTickets, currentPage]
  );

  useEffect(() => setCurrentPage(1), [statusFilter, nppFilter, recorderFilter, deferredSearchTerm, dateFrom, dateTo]);
  useEffect(() => onFilteredTicketsChange(filteredTickets), [filteredTickets, onFilteredTicketsChange]);
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const formatDisplayTime = (isoString) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return isoString;
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      return `${hours}:${minutes} ${day}/${month}`;
    } catch {
      return isoString;
    }
  };

  return (
    <div className="panel-card ticket-list-card">
      <div className="list-heading">
        <div>
          <span className="eyebrow">Quản lý công việc</span>
          <h2>Danh sách ticket</h2>
        </div>
        <span className="result-count">{filteredTickets.length} kết quả</span>
      </div>
      <div className="list-controls">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="form-input search-input"
            placeholder="Tìm mã NPP, tên, nội dung hoặc người ghi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-controls">
          <select 
            className="form-input" 
            aria-label="Lọc theo nhà phân phối"
            value={nppFilter}
            onChange={(e) => setNppFilter(e.target.value)}
          >
            <option value="ALL">Tất cả NPP ({distributorOptions.length})</option>
            {distributorOptions.map(d => (
              <option key={d.code} value={d.code}>{d.code} - {d.name}</option>
            ))}
          </select>

          <select
            className="form-input"
            aria-label="Lọc theo người ghi"
            value={recorderFilter}
            onChange={(e) => setRecorderFilter(e.target.value)}
          >
            <option value="ALL">Tất cả người ghi</option>
            {recorderOptions.map((recorder) => (
              <option key={recorder} value={recorder}>{recorder}</option>
            ))}
          </select>

          <div className="filter-tabs">
            <button
              className={`filter-tab ${statusFilter === 'ALL' ? 'active' : ''}`}
              onClick={() => setStatusFilter('ALL')}
            >
              Tất cả ({tickets.length})
            </button>
            <button
              className={`filter-tab ${statusFilter === 'UNLOGGED' ? 'active' : ''}`}
              onClick={() => setStatusFilter('UNLOGGED')}
            >
              Chưa log ({tickets.filter(t => t.status === STATUS_UNLOGGED).length})
            </button>
            <button
              className={`filter-tab ${statusFilter === 'LOGGED' ? 'active' : ''}`}
              onClick={() => setStatusFilter('LOGGED')}
            >
              Đã log ({tickets.filter(t => t.status === STATUS_LOGGED).length})
            </button>
          </div>
        </div>
      </div>

      <DateRangePicker
        start={dateFrom}
        end={dateTo}
        onChange={(start, end) => { setDateFrom(start); setDateTo(end); }}
      />

      <div className="table-wrapper">
        <table className="ticket-table">
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Mã NPP</th>
              <th>Tên NPP</th>
              <th>Nội dung Ticket</th>
              <th>Người ghi</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredTickets.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <div className="empty-state">
                    <FileText className="empty-icon" />
                    <p>Không tìm thấy ticket nào phù hợp</p>
                  </div>
                </td>
              </tr>
            ) : (
              displayedTickets.map((ticket) => {
                const isLogged = ticket.status === STATUS_LOGGED;
                return (
                  <tr key={ticket.id} className={isLogged ? 'logged-row' : 'unlogged-row'}>
                    <td className="time-cell" data-label="Thời gian">
                      {formatDisplayTime(ticket.createdAt)}
                    </td>
                    <td className="npp-cell-code" data-label="Mã NPP">
                      {ticket.distributorCode}
                    </td>
                    <td className="npp-cell-name" data-label="Tên NPP">
                      {ticket.distributorName}
                    </td>
                    <td className="content-cell" data-label="Nội dung">
                      <div className="ticket-content-text">{ticket.content}</div>
                      
                      {ticket.note && (
                        <div className="ticket-note-text">
                          Ghi chú: {ticket.note}
                        </div>
                      )}
                    </td>
                    <td data-label="Người ghi">
                      <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {ticket.recorder}
                      </span>
                    </td>
                    <td data-label="Trạng thái">
                      <div className="status-toggle" role="group" aria-label={`Trạng thái log của ticket ${ticket.distributorName}`}>
                        <button type="button" className={!isLogged ? 'active unlogged' : ''} onClick={() => isLogged && onToggleStatus(ticket.id)} aria-pressed={!isLogged}>
                          <Clock size={12} /> Chưa log
                        </button>
                        <button type="button" className={isLogged ? 'active logged' : ''} onClick={() => !isLogged && onToggleStatus(ticket.id)} aria-pressed={isLogged}>
                          <Check size={12} /> Đã log
                        </button>
                      </div>
                    </td>
                    <td className="actions-cell" data-label="Thao tác">
                      <div className="actions-wrap">
                      <button
                        onClick={() => onEditTicket(ticket)}
                        className="btn btn-ghost btn-sm"
                        title="Chỉnh sửa Ticket"
                      >
                        <Edit3 size={14} />
                      </button>

                      <button
                        onClick={() => onDeleteTicket(ticket.id)}
                        className="btn btn-danger btn-sm"
                        title="Xóa Ticket"
                      >
                        <Trash2 size={14} />
                      </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {filteredTickets.length > PAGE_SIZE && (
        <div className="pagination" aria-label="Phân trang ticket">
          <span>Hiển thị {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredTickets.length)} / {filteredTickets.length}</span>
          <div>
            <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage === 1}>Trước</button>
            {Array.from({ length: totalPages }, (_, index) => index + 1)
              .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
              .map((page, index, pages) => (
                <React.Fragment key={page}>
                  {index > 0 && page - pages[index - 1] > 1 && <span className="pagination-gap">…</span>}
                  <button type="button" className={page === currentPage ? 'active' : ''} onClick={() => setCurrentPage(page)}>{page}</button>
                </React.Fragment>
              ))}
            <button type="button" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={currentPage === totalPages}>Sau</button>
          </div>
        </div>
      )}
    </div>
  );
};
