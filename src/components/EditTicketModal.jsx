import React, { useState, useEffect } from 'react';
import { STATUS_LOGGED, STATUS_UNLOGGED, RECORDERS } from '../constants/distributors';
import { X, Save } from 'lucide-react';

export const EditTicketModal = ({ ticket, distributors, onClose, onSave }) => {
  const [distributorCode, setDistributorCode] = useState(ticket?.distributorCode || '');
  const [recorder, setRecorder] = useState(ticket?.recorder || '');
  const [content, setContent] = useState(ticket?.content || '');
  const [note, setNote] = useState(ticket?.note || '');
  const [status, setStatus] = useState(ticket?.status || STATUS_UNLOGGED);

  useEffect(() => {
    if (ticket) {
      setDistributorCode(ticket.distributorCode);
      setRecorder(ticket.recorder);
      setContent(ticket.content || '');
      setNote(ticket.note || '');
      setStatus(ticket.status || STATUS_UNLOGGED);
    }
  }, [ticket]);

  if (!ticket) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) {
      alert('Vui lòng nhập nội dung ticket!');
      return;
    }

    const selectedDistributor = distributors.find(d => d.code === distributorCode) || {
      code: distributorCode,
      name: ticket.distributorName,
      fullName: ticket.distributorFullName
    };

    onSave({
      ...ticket,
      distributorCode: selectedDistributor.code,
      distributorName: selectedDistributor.name,
      distributorFullName: selectedDistributor.fullName,
      recorder,
      content: content.trim(),
      note: note.trim(),
      status,
      loggedAt: status === STATUS_LOGGED && !ticket.loggedAt ? new Date().toISOString() : (status === STATUS_UNLOGGED ? null : ticket.loggedAt)
    });

    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Chỉnh sửa Ticket</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Nhà Phân Phối (NPP)</label>
                <select 
                  className="form-input"
                  value={distributorCode}
                  onChange={(e) => setDistributorCode(e.target.value)}
                >
                  {!distributors.some((d) => d.code === distributorCode) && (
                    <option value={distributorCode}>{distributorCode} - {ticket.distributorName} (đã xóa)</option>
                  )}
                  {distributors.map(d => (
                    <option key={d.code} value={d.code}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Người ghi</label>
                <select 
                  className="form-input"
                  value={recorder}
                  onChange={(e) => setRecorder(e.target.value)}
                >
                  {RECORDERS.map(r => (
                    <option key={r.id} value={r.name}>{r.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Nội dung ticket *</label>
              <textarea
                className="form-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Ghi chú</label>
              <input
                type="text"
                className="form-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Trạng thái log hệ thống công ty</label>
              <select
                className="form-input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value={STATUS_UNLOGGED}>Chưa log</option>
                <option value={STATUS_LOGGED}>Đã log</option>
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn btn-primary">
              <Save size={16} />
              Cập nhật Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
