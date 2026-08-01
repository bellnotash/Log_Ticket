const TICKETS_KEY = 'dms_support_tickets_v1';
const LAST_DISTRIBUTOR_KEY = 'dms_support_last_npp';
const LAST_RECORDER_KEY = 'dms_support_last_recorder';
const DISTRIBUTORS_KEY = 'dms_support_distributors_v1';
export const STORAGE_SAFE_LIMIT_BYTES = 5 * 1024 * 1024;

const removeLegacyReferenceCode = ({ referenceCode, ...ticket }) => ticket;

export const loadTickets = () => {
  try {
    const data = localStorage.getItem(TICKETS_KEY);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed.map(removeLegacyReferenceCode) : [];
  } catch (error) {
    console.error('Lỗi khi đọc tickets từ localStorage:', error);
    return [];
  }
};

export const saveTickets = (tickets) => {
  try {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
    return true;
  } catch (error) {
    console.error('Lỗi khi lưu tickets vào localStorage:', error);
    return false;
  }
};

export const getTicketStorageUsage = () => {
  let appData = '';
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith('dms_support_')) appData += key + (localStorage.getItem(key) || '');
  }
  const bytes = new Blob([appData]).size;
  return {
    bytes,
    limit: STORAGE_SAFE_LIMIT_BYTES,
    percent: Math.min(100, (bytes / STORAGE_SAFE_LIMIT_BYTES) * 100)
  };
};

export const loadDistributors = (defaults) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(DISTRIBUTORS_KEY) || 'null');
    return Array.isArray(parsed) && parsed.length ? parsed : defaults;
  } catch {
    return defaults;
  }
};

export const saveDistributors = (distributors) => {
  try {
    localStorage.setItem(DISTRIBUTORS_KEY, JSON.stringify(distributors));
    return true;
  } catch (error) {
    console.error('Lỗi khi lưu danh sách NPP:', error);
    return false;
  }
};

export const clearAllAppData = () => {
  const keys = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith('dms_support_')) keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
};

export const loadLastSelectedDistributor = (defaultCode = '10KF1062') => {
  try {
    return localStorage.getItem(LAST_DISTRIBUTOR_KEY) || defaultCode;
  } catch {
    return defaultCode;
  }
};

export const saveLastSelectedDistributor = (code) => {
  try {
    localStorage.setItem(LAST_DISTRIBUTOR_KEY, code);
  } catch (error) {
    console.error('Lỗi khi lưu NPP gần nhất:', error);
  }
};

export const loadLastSelectedRecorder = (defaultRecorder = 'Thiên') => {
  try {
    return localStorage.getItem(LAST_RECORDER_KEY) || defaultRecorder;
  } catch {
    return defaultRecorder;
  }
};

export const saveLastSelectedRecorder = (recorder) => {
  try {
    localStorage.setItem(LAST_RECORDER_KEY, recorder);
  } catch (error) {
    console.error('Lỗi khi lưu người ghi gần nhất:', error);
  }
};

export const exportBackupJSON = (tickets) => {
  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `ticket_support_backup_${dateStr}.json`;
  const dataStr = JSON.stringify(tickets, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importBackupJSON = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (Array.isArray(parsed)) {
          resolve(parsed.map(removeLegacyReferenceCode));
        } else {
          reject(new Error('Định dạng file sao lưu không hợp lệ (Phải là một danh sách JSON).'));
        }
      } catch (err) {
        reject(new Error('Không thể đọc file JSON. Vui lòng kiểm tra lại định dạng file.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc file.'));
    reader.readAsText(file);
  });
};
