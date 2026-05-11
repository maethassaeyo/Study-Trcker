import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, BookOpen, X } from 'lucide-react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  addMonths, 
  subMonths,
  getDay,
  subDays
} from 'date-fns';
import { th } from 'date-fns/locale';

interface Log {
  id: number;
  content: string;
  timestamp: string;
}

interface Props {
  logs: Log[];
}

const StreakCalendar: React.FC<Props> = ({ logs }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getIntensity = (date: Date) => {
    if (!logs) return 0;
    const logsOnDay = logs.filter(log => {
      try {
        return isSameDay(new Date(log.timestamp), date);
      } catch (e) {
        return false;
      }
    });
    if (logsOnDay.length === 0) return 0;
    if (logsOnDay.length === 1) return 1;
    if (logsOnDay.length < 3) return 2;
    return 3;
  };

  const getIntensityColor = (level: number) => {
    switch (level) {
      case 1: return '#1b5e20';
      case 2: return '#2e7d32';
      case 3: return '#4caf50';
      default: return 'transparent';
    }
  };

  const calculateStreak = () => {
    if (!logs || logs.length === 0) return 0;
    let streak = 0;
    let checkDate = new Date();
    
    while (true) {
      const hasLog = logs.some(log => isSameDay(new Date(log.timestamp), checkDate));
      if (hasLog) {
        streak++;
        checkDate = subDays(checkDate, 1);
      } else {
        if (streak === 0) {
          checkDate = subDays(checkDate, 1);
          const hasLogYesterday = logs.some(log => isSameDay(new Date(log.timestamp), checkDate));
          if (hasLogYesterday) {
            checkDate = subDays(checkDate, 1);
            streak++;
            continue;
          }
        }
        break;
      }
    }
    return streak;
  };

  const dayNames = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  const startDay = getDay(monthStart);

  const selectedLogs = selectedDay 
    ? logs.filter(log => isSameDay(new Date(log.timestamp), selectedDay))
    : [];

  return (
    <div className="card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalendarIcon size={20} color="#ff7043" />
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>ปฏิทินการอ่าน</h3>
          </div>
          <div style={{ background: 'rgba(255,112,67,0.1)', color: '#ff7043', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>
            ต่อเนื่อง {calculateStreak()} วัน 🔥
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button onClick={prevMonth} style={{ background: '#333', color: 'white', padding: '4px', borderRadius: '6px' }}><ChevronLeft size={18}/></button>
          <span style={{ fontWeight: '600', minWidth: '90px', textAlign: 'center', fontSize: '0.85rem' }}>
            {format(currentMonth, 'MMMM yyyy', { locale: th })}
          </span>
          <button onClick={nextMonth} style={{ background: '#333', color: 'white', padding: '4px', borderRadius: '6px' }}><ChevronRight size={18}/></button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center', marginBottom: '8px' }}>
        {dayNames.map(d => (
          <div key={d} style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>{d}</div>
        ))}
        
        {Array.from({ length: startDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {days.map(day => {
          const intensity = getIntensity(day);
          const isToday = isSameDay(day, new Date());
          const isSelected = selectedDay && isSameDay(day, selectedDay);
          return (
            <div 
              key={day.toString()} 
              title={format(day, 'dd MMMM yyyy', { locale: th })}
              onClick={() => setSelectedDay(day)}
              style={{ 
                aspectRatio: '1/1', 
                background: getIntensityColor(intensity), 
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                border: isSelected ? '2px solid white' : isToday ? '2px solid var(--accent)' : intensity > 0 ? 'none' : '1px solid #333',
                color: intensity > 0 ? 'white' : 'var(--text-secondary)',
                position: 'relative',
                cursor: 'pointer'
              }}
            >
              {format(day, 'd')}
              {intensity > 0 && (
                <div style={{ 
                  position: 'absolute', 
                  bottom: '2px', 
                  width: '3px', 
                  height: '3px', 
                  borderRadius: '50%', 
                  background: 'white' 
                }} />
              )}
            </div>
          );
        })}
      </div>

      {selectedDay && (
        <div style={{ marginTop: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '16px', border: '1px solid var(--border)', position: 'relative' }}>
          <button 
            onClick={() => setSelectedDay(null)} 
            style={{ position: 'absolute', right: '12px', top: '12px', background: 'none', color: 'var(--text-secondary)' }}
          >
            <X size={16} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <BookOpen size={16} color="var(--accent)" />
            <h4 style={{ margin: 0, fontSize: '0.9rem' }}>บันทึกวันที่ {format(selectedDay, 'dd MMM yyyy', { locale: th })}</h4>
          </div>
          {selectedLogs.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {selectedLogs.map(log => (
                <div key={log.id} style={{ fontSize: '0.85rem', color: 'var(--text-primary)', borderLeft: '2px solid var(--accent)', paddingLeft: '10px' }}>
                  {log.content}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>ไม่มีบันทึกในวันนี้</p>
          )}
        </div>
      )}
    </div>
  );
};

export default StreakCalendar;
