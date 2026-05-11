import React, { useState, useEffect } from 'react';
import { AlarmClock, Plus, Trash2, Calendar } from 'lucide-react';
import { differenceInDays, differenceInHours, differenceInMinutes, parseISO, format } from 'date-fns';
import { th } from 'date-fns/locale';

interface Exam {
  id: string;
  name: string;
  date: string;
}

interface Props {
  exams: Exam[];
  onUpdate: (exams: Exam[]) => void;
}

const ExamCountdown: React.FC<Props> = ({ exams = [], onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDate, setNewDate] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleAdd = () => {
    if (!newName || !newDate) return;
    const updated = [...exams, { id: Date.now().toString(), name: newName, date: newDate }];
    onUpdate(updated);
    setNewName('');
    setNewDate('');
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    onUpdate(exams.filter(e => e.id !== id));
  };

  const getTimeLeft = (examDate: string) => {
    const target = parseISO(examDate);
    if (target < currentTime) return { days: 0, hours: 0, minutes: 0 };
    return {
      days: differenceInDays(target, currentTime),
      hours: differenceInHours(target, currentTime) % 24,
      minutes: differenceInMinutes(target, currentTime) % 60
    };
  };

  return (
    <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlarmClock size={20} color="var(--warning)" />
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>นับถอยหลังวันสอบ</h3>
        </div>
        <button onClick={() => setIsAdding(!isAdding)} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', padding: '6px', borderRadius: '8px' }}>
          <Plus size={18} />
        </button>
      </div>

      {isAdding && (
        <div className="card" style={{ background: '#333', marginBottom: '20px', padding: '16px', border: '1px solid var(--border)' }}>
          <input 
            type="text" 
            placeholder="ชื่อการสอบ..." 
            value={newName} 
            onChange={(e) => setNewName(e.target.value)} 
            style={{ width: '100%', marginBottom: '10px', fontSize: '0.9rem' }}
          />
          <input 
            type="date" 
            value={newDate} 
            onChange={(e) => setNewDate(e.target.value)} 
            style={{ width: '100%', marginBottom: '12px', fontSize: '0.9rem' }}
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-primary" onClick={handleAdd} style={{ flex: 1, fontSize: '0.85rem' }}>เพิ่ม</button>
            <button onClick={() => setIsAdding(false)} style={{ flex: 1, background: '#444', color: 'white', borderRadius: '8px', fontSize: '0.85rem' }}>ยกเลิก</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
        {exams.slice().sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime()).map(exam => {
          const t = getTimeLeft(exam.date);
          return (
            <div key={exam.id} style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                   <div style={{ background: 'rgba(251, 192, 45, 0.1)', padding: '6px', borderRadius: '8px' }}>
                      <Calendar size={16} color="var(--warning)" />
                   </div>
                   <div>
                      <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{exam.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {format(parseISO(exam.date), 'dd MMM yyyy', { locale: th })}
                      </div>
                   </div>
                </div>
                <button onClick={() => handleDelete(exam.id)} style={{ background: 'none', color: 'rgba(255,255,255,0.2)' }}>
                  <Trash2 size={14} />
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--warning)' }}>{t.days}</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginLeft: '4px' }}>วัน</span>
                  </div>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                  {String(t.hours).padStart(2, '0')}ชม. {String(t.minutes).padStart(2, '0')}นาที
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {exams.length === 0 && !isAdding && (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', fontStyle: 'italic' }}>
          ไม่มีการสอบที่บันทึกไว้
        </div>
      )}
    </div>
  );
};

export default ExamCountdown;
