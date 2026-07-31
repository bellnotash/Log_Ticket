import React, { useMemo, useState } from 'react';
import { Building2, CalendarCheck2, Check, ChevronLeft, ChevronRight, Circle, TicketCheck, X } from 'lucide-react';
import { DISTRIBUTORS } from '../constants/distributors';
import { ATTENDANCE_SESSIONS, getAttendanceSummary, getLocalDateKey, getTrackingStartDate } from '../utils/attendance';

const formatTime = (iso) => new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
const formatShortDay = (date) => `${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()]} ${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;

const getSessionState = (dateKey, session, record, trackingStart) => {
  if (record) return 'present';
  if (dateKey < trackingStart) return 'no-data';
  const todayKey = getLocalDateKey();
  if (dateKey < todayKey) return 'absent';
  if (dateKey > todayKey) return 'pending';
  const [hour, minute] = session.start.split(':').map(Number);
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes() >= hour * 60 + minute ? 'absent' : 'pending';
};

export const AttendancePanel = ({ records, tickets, selectedCode, onCheckIn }) => {
  const [weekOffset, setWeekOffset] = useState(0);
  const todayKey = getLocalDateKey();
  const trackingStart = getTrackingStartDate(records);
  const todayLabel = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  const weekDays = useMemo(() => {
    const today = new Date();
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) + weekOffset * 7);
    return Array.from({ length: 5 }, (_, index) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index));
  }, [weekOffset]);

  const summaries = useMemo(
    () => Object.fromEntries(DISTRIBUTORS.map((item) => [item.code, getAttendanceSummary(records, tickets, item.code)])),
    [records, tickets]
  );
  const findRecord = (date, code, session) => records.find((item) => item.date === date && item.distributorCode === code && item.session === session);

  return (
    <section className="attendance-card" aria-labelledby="attendance-title">
      <div className="attendance-header compact">
        <div className="attendance-icon"><Building2 size={21} /></div>
        <div><span className="eyebrow">Theo dõi nhà phân phối</span><h2 id="attendance-title">Điểm danh hôm nay <small>· {todayLabel}</small></h2></div>
        <div className="attendance-legend"><span><i className="present" /> Có mặt</span><span><i className="absent" /> Nghỉ</span><span><i className="pending" /> Chưa đến ca</span><span><i className="no-data" /> Chưa theo dõi</span></div>
      </div>

      <div className="attendance-roster-wrap">
        <table className="attendance-roster">
          <thead><tr><th>Nhà phân phối</th><th>Điểm danh</th><th>Ticket</th><th>Buổi sáng · 09:00</th><th>Buổi chiều · 14:00</th><th>Đánh giá</th></tr></thead>
          <tbody>
            {DISTRIBUTORS.map((distributor) => {
              const summary = summaries[distributor.code];
              return (
                <tr key={distributor.code} className={selectedCode === distributor.code ? 'selected' : ''}>
                  <td><span className="roster-code">{distributor.code}</span><strong>{distributor.name}</strong></td>
                  <td><strong>{summary.attendedSessions}/{summary.expectedSessions}</strong> buổi</td>
                  <td><TicketCheck size={14} /><strong>{summary.todayTicketCount}</strong></td>
                  {ATTENDANCE_SESSIONS.map((session) => {
                    const record = summary.todayRecords.find((item) => item.session === session.id);
                    return <td key={session.id}>{record ? (
                      <span className="roster-present"><Check size={14} /> Có mặt · {formatTime(record.checkedInAt)}</span>
                    ) : (
                      <button type="button" className="roster-check-btn" onClick={() => onCheckIn(distributor.code, session.id)}><CalendarCheck2 size={14} /> Điểm danh</button>
                    )}</td>;
                  })}
                  <td><span className={`attendance-rating ${summary.score >= 75 ? 'good' : ''}`}>{summary.score} · {summary.rating}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="weekly-history-head">
        <div><span className="eyebrow">Theo dõi nhanh</span><h3>Lịch sử 5 ngày làm việc</h3></div>
        <div className="week-navigation">
          <button type="button" onClick={() => setWeekOffset((value) => value - 1)} aria-label="Tuần trước"><ChevronLeft size={16} /></button>
          <span>{formatShortDay(weekDays[0])} – {formatShortDay(weekDays[4])}</span>
          <button type="button" onClick={() => setWeekOffset((value) => value + 1)} disabled={weekOffset >= 0} aria-label="Tuần sau"><ChevronRight size={16} /></button>
          {weekOffset !== 0 && <button type="button" className="week-current" onClick={() => setWeekOffset(0)}>Tuần này</button>}
        </div>
      </div>

      <div className="week-matrix-wrap">
        <table className="week-matrix">
          <thead><tr><th>NPP</th>{weekDays.map((date) => <th key={getLocalDateKey(date)} className={getLocalDateKey(date) === todayKey ? 'today' : ''}>{formatShortDay(date)}</th>)}</tr></thead>
          <tbody>
            {DISTRIBUTORS.map((distributor) => (
              <tr key={distributor.code}>
                <td><strong>{distributor.name}</strong><span>{distributor.code}</span></td>
                {weekDays.map((date) => {
                  const dateKey = getLocalDateKey(date);
                  return (
                    <td key={dateKey} className={dateKey === todayKey ? 'today' : ''}>
                      <div className="week-sessions">
                        {ATTENDANCE_SESSIONS.map((session) => {
                          const record = findRecord(dateKey, distributor.code, session.id);
                          const state = getSessionState(dateKey, session, record, trackingStart);
                          return <span key={session.id} className={state} title={record ? `${session.label}: ${formatTime(record.checkedInAt)}` : state === 'absent' ? `${session.label}: nghỉ` : state === 'no-data' ? 'Thời điểm chưa bắt đầu theo dõi' : `${session.label}: chưa đến ca`}>
                            {state === 'present' ? <Check size={12} /> : state === 'absent' ? <X size={12} /> : <Circle size={10} />}{session.id === 'morning' ? 'S' : 'C'}
                          </span>;
                        })}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="attendance-rule">S = sáng · C = chiều. Điểm tháng: 80% số buổi tham gia + 20% ngày có ticket.</div>
    </section>
  );
};
