import React, { useState, useRef } from 'react';
import { PenLine, Save } from 'lucide-react';

export const QuickTicketForm = ({ onSaveTicket }) => {
  const [content, setContent] = useState('');
  const [note, setNote] = useState('');
  const contentInputRef = useRef(null);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    
    if (!content.trim()) {
      alert('Vui lòng nhập nội dung ticket!');
      contentInputRef.current?.focus();
      return;
    }

    onSaveTicket({
      content: content.trim(),
      note: note.trim()
    });

    // Reset inputs, keep NPP & Recorder intact
    setContent('');
    setNote('');

    // Refocus content input for immediate next entry
    setTimeout(() => {
      contentInputRef.current?.focus();
    }, 50);
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div>
      <div className="section-title">
        <PenLine size={16} />
        <span>Thông tin ticket</span>
      </div>

      <form onSubmit={handleSubmit} className="quick-form" onKeyDown={handleKeyDown}>
        <div className="form-group">
          <label className="form-label">
            <span>
              Nội dung ticket <span className="form-label-required">*</span>
            </span>
            <span className="shortcut-badge">Bắt buộc</span>
          </label>
          <textarea
            ref={contentInputRef}
            className="form-textarea"
            placeholder="Mô tả nhanh lỗi hoặc thắc mắc (VD: Không đồng bộ tồn kho, không tạo được đơn...)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            <span>Ghi chú bổ sung</span>
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="Nhập ghi chú thêm nếu cần..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-full">
          <Save size={18} />
            <span>Lưu ticket</span>
          <span className="shortcut-badge" style={{ marginLeft: 'auto', background: 'rgba(0,0,0,0.2)' }}>
            Ctrl + Enter
          </span>
        </button>
      </form>
    </div>
  );
};
