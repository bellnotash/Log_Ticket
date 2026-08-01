import React, { useState, useEffect, useMemo } from 'react';
import { 
  loadTickets, 
  saveTickets, 
  loadLastSelectedDistributor, 
  saveLastSelectedDistributor, 
  loadLastSelectedRecorder, 
  saveLastSelectedRecorder,
  exportBackupJSON,
  importBackupJSON,
  getTicketStorageUsage,
  clearAllAppData,
  loadDistributors,
  saveDistributors
} from './utils/storage';
import { exportTicketsToExcel } from './utils/excel';
import { DEFAULT_DISTRIBUTORS, STATUS_LOGGED, STATUS_UNLOGGED } from './constants/distributors';
import { Header } from './components/Header';
import { DistributorSelector } from './components/DistributorSelector';
import { RecorderSelector } from './components/RecorderSelector';
import { QuickTicketForm } from './components/QuickTicketForm';
import { TicketList } from './components/TicketList';
import { EditTicketModal } from './components/EditTicketModal';
import { ToastContainer } from './components/Toast';
import { AttendancePanel } from './components/AttendancePanel';
import { DistributorManager } from './components/DistributorManager';
import { getLocalDateKey, loadAttendance, saveAttendance } from './utils/attendance';
import './styles/app.css';

export function App() {
  const [tickets, setTickets] = useState([]);
  const [selectedDistributorCode, setSelectedDistributorCode] = useState('10KF1062');
  const [selectedRecorder, setSelectedRecorder] = useState('Thiên');
  const [editingTicket, setEditingTicket] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [activePage, setActivePage] = useState('tickets');
  const [distributors, setDistributors] = useState(DEFAULT_DISTRIBUTORS);
  const [filteredTicketsForExport, setFilteredTicketsForExport] = useState([]);

  // Load initial data on mount
  useEffect(() => {
    const initialTickets = loadTickets();
    setTickets(initialTickets);

    const initialDistributors = loadDistributors(DEFAULT_DISTRIBUTORS);
    setDistributors(initialDistributors);
    const lastNpp = loadLastSelectedDistributor(initialDistributors[0]?.code || '');
    setSelectedDistributorCode(initialDistributors.some((item) => item.code === lastNpp) ? lastNpp : initialDistributors[0]?.code || '');

    const lastRecorder = loadLastSelectedRecorder('Thiên');
    setSelectedRecorder(lastRecorder);
    setAttendance(loadAttendance());
  }, []);

  // Toast Helper
  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Handle Distributor Change
  const handleSelectDistributor = (code) => {
    setSelectedDistributorCode(code);
    saveLastSelectedDistributor(code);
  };

  // Handle Recorder Change
  const handleSelectRecorder = (recorderName) => {
    setSelectedRecorder(recorderName);
    saveLastSelectedRecorder(recorderName);
  };

  // Handle New Ticket Creation
  const handleSaveTicket = (formData) => {
    const currentDistributor = distributors.find(d => d.code === selectedDistributorCode) || distributors[0];
    if (!currentDistributor) {
      addToast('Hãy thêm ít nhất một nhà phân phối trước khi tạo ticket.', 'warning');
      return;
    }

    const newTicket = {
      id: `t_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
      distributorCode: currentDistributor.code,
      distributorName: currentDistributor.name,
      distributorFullName: currentDistributor.fullName,
      recorder: selectedRecorder,
      content: formData.content,
      note: formData.note,
      status: STATUS_UNLOGGED,
      loggedAt: null
    };

    const updatedTickets = [newTicket, ...tickets];
    if (saveTickets(updatedTickets)) {
      setTickets(updatedTickets);
      addToast(`Đã lưu ticket mới cho NPP ${currentDistributor.name}!`, 'success');
    } else {
      addToast('Bộ nhớ trình duyệt đã đầy. Hãy xuất Excel hoặc sao lưu JSON rồi xóa bớt ticket.', 'error');
    }
  };

  // Handle Toggle Log Status (Chưa log <-> Đã log)
  const handleToggleStatus = (ticketId) => {
    const currentTicket = tickets.find((ticket) => ticket.id === ticketId);
    if (!currentTicket) return;
    const isNowLogged = currentTicket.status !== STATUS_LOGGED;

    const updatedTickets = tickets.map((t) => {
      if (t.id === ticketId) {
        const newStatus = isNowLogged ? STATUS_LOGGED : STATUS_UNLOGGED;
        const loggedAt = isNowLogged ? new Date().toISOString() : null;
        return {
          ...t,
          status: newStatus,
          loggedAt
        };
      }
      return t;
    });

    if (saveTickets(updatedTickets)) {
      setTickets(updatedTickets);
      addToast(
        isNowLogged ? 'Đã đánh dấu ĐÃ LOG lên hệ thống công ty!' : 'Đã HỦY LOG ticket!',
        isNowLogged ? 'success' : 'info'
      );
    } else {
      addToast('Không thể cập nhật vì bộ nhớ trình duyệt đã đầy.', 'error');
    }
  };

  // Handle Delete Ticket
  const handleDeleteTicket = (ticketId) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa ticket này không? Hành động này không thể hoàn tác.')) {
      const updatedTickets = tickets.filter(t => t.id !== ticketId);
      if (saveTickets(updatedTickets)) {
        setTickets(updatedTickets);
        addToast('Đã xóa ticket thành công.', 'warning');
      }
    }
  };

  // Handle Edit Save
  const handleSaveEdit = (updatedTicket) => {
    const updatedTickets = tickets.map(t => t.id === updatedTicket.id ? updatedTicket : t);
    if (saveTickets(updatedTickets)) {
      setTickets(updatedTickets);
      addToast('Đã cập nhật thông tin ticket!', 'success');
    } else {
      addToast('Không thể cập nhật vì bộ nhớ trình duyệt đã đầy.', 'error');
    }
  };

  // Handle Export Excel
  const handleExportExcel = () => {
    if (filteredTicketsForExport.length === 0) {
      addToast('Không có ticket phù hợp với bộ lọc để xuất Excel!', 'warning');
      return;
    }
    exportTicketsToExcel(filteredTicketsForExport);
    addToast(`Đã xuất ${filteredTicketsForExport.length} ticket theo bộ lọc!`, 'success');
  };

  // Handle Export JSON Backup
  const handleExportBackup = () => {
    if (tickets.length === 0) {
      addToast('Chưa có dữ liệu ticket để sao lưu!', 'warning');
      return;
    }
    exportBackupJSON(tickets);
    addToast('Đã tải xuống file sao lưu JSON!', 'success');
  };

  // Handle Import JSON Backup
  const handleImportBackup = async (file) => {
    try {
      const importedData = await importBackupJSON(file);
      if (window.confirm(`Tìm thấy ${importedData.length} ticket trong file sao lưu. Bạn có muốn khôi phục và ghi đè danh sách hiện tại không?`)) {
        if (saveTickets(importedData)) {
          setTickets(importedData);
          setFilteredTicketsForExport(importedData);
          addToast(`Khôi phục thành công ${importedData.length} ticket!`, 'success');
        } else {
          addToast('File sao lưu vượt quá dung lượng lưu trữ của trình duyệt.', 'error');
        }
      }
    } catch (err) {
      addToast(err.message || 'Lỗi khi nạp dữ liệu từ JSON', 'error');
    }
  };

  const storageUsage = useMemo(() => getTicketStorageUsage(), [tickets, attendance]);

  const handleClearData = () => {
    const confirmed = window.confirm(
      'CẢNH BÁO: Thao tác này sẽ xóa toàn bộ ticket và lịch sử điểm danh trên trình duyệt, không thể hoàn tác.\n\nHãy xuất Excel hoặc sao lưu JSON trước khi tiếp tục.\n\nBạn có chắc chắn muốn xóa tất cả dữ liệu không?'
    );
    if (!confirmed) return;
    clearAllAppData();
    setTickets([]);
    setFilteredTicketsForExport([]);
    setAttendance([]);
    setEditingTicket(null);
    setSelectedDistributorCode('10KF1062');
    setSelectedRecorder('Thiên');
    setDistributors(DEFAULT_DISTRIBUTORS);
    addToast('Đã xóa toàn bộ dữ liệu trên trình duyệt.', 'warning');
  };

  const handleCheckIn = (distributorCode, session) => {
    const today = getLocalDateKey();
    const distributor = distributors.find((item) => item.code === distributorCode);
    if (attendance.some((item) => item.date === today && item.distributorCode === distributorCode && item.session === session)) {
      addToast(`${distributor?.name || distributorCode} đã điểm danh buổi này.`, 'info');
      return;
    }
    const updatedAttendance = [
      ...attendance,
      { id: `a_${Date.now()}`, date: today, distributorCode, session, checkedInAt: new Date().toISOString() }
    ];
    if (saveAttendance(updatedAttendance)) {
      setAttendance(updatedAttendance);
      addToast(`Điểm danh thành công cho NPP ${distributor?.name || distributorCode}!`, 'success');
    } else {
      addToast('Không thể điểm danh vì bộ nhớ trình duyệt đã đầy.', 'error');
    }
  };

  const handleSaveDistributor = (originalCode, distributor) => {
    const duplicated = distributors.some((item) => item.code === distributor.code && item.code !== originalCode);
    if (duplicated) return { ok: false, message: 'Mã NPP này đã tồn tại.' };

    const updatedDistributors = originalCode
      ? distributors.map((item) => item.code === originalCode ? distributor : item)
      : [...distributors, distributor];
    if (!saveDistributors(updatedDistributors)) return { ok: false, message: 'Không thể lưu vì bộ nhớ trình duyệt đã đầy.' };

    setDistributors(updatedDistributors);
    if (originalCode && originalCode !== distributor.code) {
      const updatedAttendance = attendance.map((item) => item.distributorCode === originalCode ? { ...item, distributorCode: distributor.code } : item);
      if (saveAttendance(updatedAttendance)) setAttendance(updatedAttendance);
      if (selectedDistributorCode === originalCode) handleSelectDistributor(distributor.code);
    }
    addToast(originalCode ? 'Đã cập nhật thông tin NPP.' : 'Đã thêm nhà phân phối mới.', 'success');
    return { ok: true };
  };

  const handleDeleteDistributor = (distributor) => {
    if (distributors.length === 1) {
      addToast('Cần giữ lại ít nhất một nhà phân phối.', 'warning');
      return;
    }
    const ticketCount = tickets.filter((ticket) => ticket.distributorCode === distributor.code).length;
    const attendanceCount = attendance.filter((item) => item.distributorCode === distributor.code).length;
    const confirmed = window.confirm(
      `Xóa NPP ${distributor.code} - ${distributor.name}?\n\n${ticketCount} ticket lịch sử vẫn được giữ nguyên. ${attendanceCount} lượt điểm danh của NPP này sẽ bị xóa.\n\nThao tác không thể hoàn tác.`
    );
    if (!confirmed) return;

    const updatedDistributors = distributors.filter((item) => item.code !== distributor.code);
    const updatedAttendance = attendance.filter((item) => item.distributorCode !== distributor.code);
    if (!saveDistributors(updatedDistributors) || !saveAttendance(updatedAttendance)) {
      addToast('Không thể cập nhật dữ liệu NPP.', 'error');
      return;
    }
    setDistributors(updatedDistributors);
    setAttendance(updatedAttendance);
    if (selectedDistributorCode === distributor.code) handleSelectDistributor(updatedDistributors[0].code);
    addToast(`Đã xóa NPP ${distributor.name}.`, 'warning');
  };

  return (
    <div className="app-container">
      <Header
        storageUsage={storageUsage}
        exportCount={filteredTicketsForExport.length}
        onExportExcel={handleExportExcel}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onClearData={handleClearData}
      />

      <nav className="app-tabs" aria-label="Điều hướng chức năng">
        <button className={activePage === 'tickets' ? 'active' : ''} onClick={() => setActivePage('tickets')}>Quản lý ticket</button>
        <button className={activePage === 'attendance' ? 'active' : ''} onClick={() => setActivePage('attendance')}>Điểm danh NPP</button>
        <button className={activePage === 'distributors' ? 'active' : ''} onClick={() => setActivePage('distributors')}>Quản lý NPP</button>
      </nav>

      {activePage === 'tickets' ? <main className="main-layout">
        {/* Left Side: Quick Entry Panel */}
        <section className="panel-card entry-panel">
          <DistributorSelector
            distributors={distributors}
            selectedCode={selectedDistributorCode}
            onSelect={handleSelectDistributor}
          />

          <RecorderSelector
            selectedRecorder={selectedRecorder}
            onSelect={handleSelectRecorder}
          />

          <QuickTicketForm
            onSaveTicket={handleSaveTicket}
          />
        </section>

        {/* Right Side: Ticket History & Status Table */}
        <section className="tickets-panel">
          <TicketList
            tickets={tickets}
            distributors={distributors}
            onToggleStatus={handleToggleStatus}
            onEditTicket={(ticket) => setEditingTicket(ticket)}
            onDeleteTicket={handleDeleteTicket}
            onFilteredTicketsChange={setFilteredTicketsForExport}
          />
        </section>
      </main> : activePage === 'attendance' ? (
        <main className="attendance-page">
          <AttendancePanel
            records={attendance}
            tickets={tickets}
            distributors={distributors}
            selectedCode={selectedDistributorCode}
            onCheckIn={handleCheckIn}
          />
        </main>
      ) : (
        <DistributorManager distributors={distributors} tickets={tickets} onSave={handleSaveDistributor} onDelete={handleDeleteDistributor} />
      )}

      {/* Edit Modal */}
      {editingTicket && (
        <EditTicketModal
          ticket={editingTicket}
          distributors={distributors}
          onClose={() => setEditingTicket(null)}
          onSave={handleSaveEdit}
        />
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}

export default App;
