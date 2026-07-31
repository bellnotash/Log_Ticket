const ATTENDANCE_KEY = 'dms_support_attendance_v2';

export const ATTENDANCE_SESSIONS = [
  { id: 'morning', label: 'Buổi sáng', start: '09:00' },
  { id: 'afternoon', label: 'Buổi chiều', start: '14:00' }
];

export const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const loadAttendance = () => {
  try {
    localStorage.removeItem('dms_support_attendance_v1');
    const parsed = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || '[]');
    return Array.isArray(parsed)
      ? parsed.filter((item) => item.distributorCode && ATTENDANCE_SESSIONS.some((session) => session.id === item.session))
      : [];
  } catch {
    return [];
  }
};

export const saveAttendance = (records) => {
  try {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
    return true;
  } catch (error) {
    console.error('Lỗi khi lưu dữ liệu điểm danh:', error);
    return false;
  }
};

export const getTrackingStartDate = (records, now = new Date()) => {
  if (!records.length) return getLocalDateKey(now);
  return records.reduce((earliest, item) => item.date < earliest ? item.date : earliest, records[0].date);
};

export const getExpectedSessions = (trackingStart, now = new Date()) => {
  let expected = 0;
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const trackingDate = new Date(`${trackingStart}T00:00:00`);
  const startDate = trackingDate > monthStart ? trackingDate : monthStart;
  const cursor = new Date(startDate);
  while (cursor <= now) {
    const date = new Date(cursor);
    if (date.getDay() !== 0 && date.getDay() !== 6) {
      if (getLocalDateKey(date) < getLocalDateKey(now)) expected += 2;
      else {
        const minutes = now.getHours() * 60 + now.getMinutes();
        if (minutes >= 9 * 60) expected += 1;
        if (minutes >= 14 * 60) expected += 1;
      }
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return expected;
};

export const getAttendanceSummary = (records, tickets, distributorCode, now = new Date()) => {
  const monthPrefix = getLocalDateKey(now).slice(0, 7);
  const todayKey = getLocalDateKey(now);
  const trackingStart = getTrackingStartDate(records, now);
  const monthRecords = records.filter((item) => item.distributorCode === distributorCode && item.date.startsWith(monthPrefix));
  const attendedSessions = monthRecords.length;
  const expectedSessions = getExpectedSessions(trackingStart, now);
  const attendanceRate = expectedSessions ? Math.min(1, attendedSessions / expectedSessions) : (attendedSessions ? 1 : 0);
  const workdaysWithTickets = new Set(
    tickets
      .filter((ticket) => ticket.distributorCode === distributorCode && getLocalDateKey(new Date(ticket.createdAt)).startsWith(monthPrefix))
      .map((ticket) => getLocalDateKey(new Date(ticket.createdAt)))
  ).size;
  const attendedDays = new Set(monthRecords.map((item) => item.date)).size;
  const activityRate = attendedDays ? Math.min(1, workdaysWithTickets / attendedDays) : 0;
  const score = Math.round(attendanceRate * 80 + activityRate * 20);

  return {
    todayRecords: monthRecords.filter((item) => item.date === todayKey),
    todayTicketCount: tickets.filter((ticket) => ticket.distributorCode === distributorCode && getLocalDateKey(new Date(ticket.createdAt)) === todayKey).length,
    attendedSessions,
    expectedSessions,
    score,
    rating: score >= 90 ? 'Tốt' : score >= 75 ? 'Khá' : score >= 50 ? 'Cần cải thiện' : 'Chưa đạt'
  };
};
