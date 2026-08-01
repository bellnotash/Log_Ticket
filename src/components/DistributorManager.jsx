import React, { useState } from 'react';
import { Building2, Edit3, Plus, Save, Trash2, X } from 'lucide-react';

const EMPTY_FORM = { code: '', name: '', fullName: '' };

export const DistributorManager = ({ distributors, tickets, onSave, onDelete }) => {
  const [editingCode, setEditingCode] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  const startCreate = () => {
    setEditingCode('');
    setForm(EMPTY_FORM);
    setError('');
  };

  const startEdit = (distributor) => {
    setEditingCode(distributor.code);
    setForm({ code: distributor.code, name: distributor.name, fullName: distributor.fullName || '' });
    setError('');
  };

  const closeForm = () => {
    setEditingCode(null);
    setForm(EMPTY_FORM);
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalized = {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      fullName: form.fullName.trim()
    };
    if (!normalized.code || !normalized.name) {
      setError('Mã NPP và tên NPP là bắt buộc.');
      return;
    }
    const result = onSave(editingCode, normalized);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    closeForm();
  };

  return (
    <main className="distributor-manager-page">
      <section className="panel-card distributor-manager-card">
        <div className="manager-heading">
          <div className="manager-title">
            <div className="attendance-icon"><Building2 size={21} /></div>
            <div><span className="eyebrow">Danh mục hệ thống</span><h2>Quản lý nhà phân phối</h2><p>Thêm mới hoặc cập nhật thông tin NPP dùng trong ticket và điểm danh.</p></div>
          </div>
          {editingCode === null && <button type="button" className="btn btn-primary" onClick={startCreate}><Plus size={16} /> Thêm NPP</button>}
        </div>

        {editingCode !== null && (
          <form className="npp-manager-form" onSubmit={handleSubmit}>
            <div className="form-group"><label className="form-label">Mã NPP *</label><input className="form-input" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} placeholder="Ví dụ: 10KF1062" /></div>
            <div className="form-group"><label className="form-label">Tên NPP *</label><input className="form-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Tên gọi ngắn" /></div>
            <div className="form-group form-span-2"><label className="form-label">Tên công ty đầy đủ</label><input className="form-input" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} placeholder="Tên pháp lý hoặc mô tả đầy đủ" /></div>
            {error && <p className="manager-form-error">{error}</p>}
            <div className="manager-form-actions"><button type="button" className="btn btn-secondary" onClick={closeForm}><X size={15} /> Hủy</button><button type="submit" className="btn btn-primary"><Save size={15} /> {editingCode ? 'Lưu thay đổi' : 'Thêm NPP'}</button></div>
          </form>
        )}

        <div className="npp-manager-list">
          <div className="npp-manager-list-head"><span>Thông tin NPP</span><span>Ticket</span><span>Thao tác</span></div>
          {distributors.map((distributor) => {
            const ticketCount = tickets.filter((ticket) => ticket.distributorCode === distributor.code).length;
            return (
              <article className="npp-manager-row" key={distributor.code}>
                <div><span className="roster-code">{distributor.code}</span><strong>{distributor.name}</strong><p>{distributor.fullName || 'Chưa có tên công ty đầy đủ'}</p></div>
                <span className="npp-ticket-count">{ticketCount} ticket</span>
                <div className="npp-manager-actions"><button type="button" className="btn btn-ghost btn-sm" onClick={() => startEdit(distributor)} title="Sửa NPP"><Edit3 size={15} /></button><button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(distributor)} title="Xóa NPP"><Trash2 size={15} /></button></div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
