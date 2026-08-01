import React, { useRef } from 'react';
import { 
  ClipboardList, 
  FileSpreadsheet, 
  Download, 
  Upload, 
  Database,
  Trash2
} from 'lucide-react';

export const Header = ({ 
  storageUsage,
  exportCount,
  onExportExcel, 
  onExportBackup, 
  onImportBackup,
  onClearData
}) => {
  const fileInputRef = useRef(null);
  const usedKilobytes = storageUsage.bytes / 1024;
  const usedLabel = usedKilobytes < 1024
    ? `${usedKilobytes.toFixed(1)} KB`
    : `${(usedKilobytes / 1024).toFixed(2)} MB`;
  const storageLevel = storageUsage.percent >= 90 ? 'danger' : storageUsage.percent >= 75 ? 'warning' : 'safe';

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportBackup(file);
      // Reset input value
      e.target.value = '';
    }
  };

  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="header-brand-icon">
          <ClipboardList size={24} />
        </div>
        <div>
          <h1 className="header-title">Sổ Ghi Log Ticket Support DMS</h1>
          <p className="header-subtitle">Công cụ ghi nhận & theo dõi ticket nhanh dành cho Support triển khai</p>
        </div>
      </div>

      <div className="header-content">
        <div
          className={`storage-meter ${storageLevel}`}
          title={`Dữ liệu ticket đang dùng ${usedLabel} trên ngưỡng an toàn 5 MB của bộ nhớ trình duyệt`}
          aria-label={`Bộ nhớ ticket: ${storageUsage.percent.toFixed(1)} phần trăm`}
        >
          <Database size={15} />
          <div className="storage-meter-content">
            <div className="storage-meter-label">
              <span>Bộ nhớ</span>
              <strong>{usedLabel} / 5 MB</strong>
            </div>
            <div className="storage-meter-track" aria-hidden="true">
              <span style={{ width: `${Math.max(1, storageUsage.percent)}%` }} />
            </div>
          </div>
        </div>

        <div className="header-actions">
        <button 
          onClick={onExportExcel} 
          className="btn btn-success btn-sm"
          title={`Xuất ${exportCount} ticket đang khớp với bộ lọc`}
        >
          <FileSpreadsheet size={16} />
          Xuất Excel ({exportCount})
        </button>

        <button 
          onClick={onExportBackup} 
          className="btn btn-secondary btn-sm"
          title="Tải file JSON dự phòng dữ liệu"
        >
          <Download size={16} />
          Sao lưu JSON
        </button>

        <button 
          onClick={() => fileInputRef.current?.click()} 
          className="btn btn-secondary btn-sm"
          title="Nhập dữ liệu từ file JSON dự phòng"
        >
          <Upload size={16} />
          Nạp JSON
        </button>

        <button onClick={onClearData} className="btn btn-clear-data btn-sm" title="Xóa toàn bộ ticket và lịch sử điểm danh">
          <Trash2 size={16} />
          Xóa dữ liệu
        </button>

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept=".json" 
          className="hidden-file-input" 
        />
        </div>
      </div>
    </header>
  );
};
