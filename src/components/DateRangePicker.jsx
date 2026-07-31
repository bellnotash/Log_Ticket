import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const toDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDate = (key) => {
  if (!key) return '';
  const [year, month, day] = key.split('-');
  return `${day}/${month}/${year}`;
};

const buildMonthDays = (monthDate) => {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1))
  ];
};

const Month = ({ monthDate, start, end, onSelect }) => (
  <div className="calendar-month">
    <h4>Tháng {monthDate.getMonth() + 1}, {monthDate.getFullYear()}</h4>
    <div className="calendar-weekdays">{WEEKDAYS.map((day) => <span key={day}>{day}</span>)}</div>
    <div className="calendar-days">
      {buildMonthDays(monthDate).map((date, index) => {
        if (!date) return <span key={`blank-${index}`} />;
        const key = toDateKey(date);
        const inRange = start && end && key >= start && key <= end;
        const isEdge = key === start || key === end;
        const isToday = key === toDateKey(new Date());
        return (
          <button
            key={key}
            type="button"
            className={`${inRange ? 'in-range' : ''} ${isEdge ? 'range-edge' : ''} ${isToday ? 'today' : ''}`}
            onClick={() => onSelect(key)}
            aria-label={`Chọn ngày ${formatDate(key)}`}
          >
            {date.getDate()}
          </button>
        );
      })}
    </div>
  </div>
);

export const DateRangePicker = ({ start, end, onChange }) => {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => start ? new Date(`${start}T00:00:00`) : new Date());
  const pickerRef = useRef(null);
  const secondMonth = useMemo(() => new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1), [viewDate]);

  useEffect(() => {
    const closeOnOutside = (event) => {
      if (!pickerRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const selectDate = (key) => {
    if (!start || end) {
      onChange(key, '');
      return;
    }
    if (key < start) onChange(key, start);
    else onChange(start, key);
  };

  const setPreset = (days) => {
    const last = new Date();
    const first = new Date();
    first.setDate(last.getDate() - days + 1);
    onChange(toDateKey(first), toDateKey(last));
    setViewDate(first);
  };

  const displayValue = start
    ? `${formatDate(start)}${end ? ` - ${formatDate(end)}` : ' - Chọn ngày kết thúc'}`
    : 'Chọn ngày hoặc khoảng ngày';

  return (
    <div className="range-picker" ref={pickerRef}>
      <button type="button" className={`range-picker-trigger ${start ? 'active' : ''}`} onClick={() => setOpen((value) => !value)}>
        <span>{displayValue}</span><CalendarDays size={16} />
      </button>
      {open && (
        <div className="range-calendar-popover">
          <div className="calendar-nav">
            <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}><ChevronLeft size={19} /></button>
            <span>{start && !end ? 'Chọn ngày kết thúc' : 'Chọn ngày bắt đầu'}</span>
            <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}><ChevronRight size={19} /></button>
          </div>
          <div className="calendar-months">
            <Month monthDate={viewDate} start={start} end={end} onSelect={selectDate} />
            <Month monthDate={secondMonth} start={start} end={end} onSelect={selectDate} />
          </div>
          <div className="calendar-footer">
            <div>
              <button type="button" onClick={() => setPreset(1)}>Hôm nay</button>
              <button type="button" onClick={() => setPreset(7)}>7 ngày gần nhất</button>
              <button type="button" onClick={() => setPreset(30)}>30 ngày gần nhất</button>
            </div>
            <button type="button" className="calendar-clear" onClick={() => onChange('', '')}>Xóa</button>
            <button type="button" className="calendar-close" onClick={() => setOpen(false)}>Đóng</button>
          </div>
        </div>
      )}
    </div>
  );
};
