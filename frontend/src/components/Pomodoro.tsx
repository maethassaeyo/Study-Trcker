import React, { useState, useEffect } from 'react';
import { Timer, Coffee, Play, Pause, RotateCcw } from 'lucide-react';

const Pomodoro: React.FC = () => {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else if (minutes > 0) {
          setMinutes(minutes - 1);
          setSeconds(59);
        } else {
          // Timer finished
          const nextIsBreak = !isBreak;
          setIsBreak(nextIsBreak);
          setMinutes(nextIsBreak ? 5 : 25);
          setSeconds(0);
          setIsActive(false);
          alert(nextIsBreak ? "ได้เวลาพักแล้ว!" : "กลับไปลุยต่อกันเลย!");
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, minutes, seconds, isBreak]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setMinutes(25);
    setSeconds(0);
  };

  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
        {isBreak ? <Coffee size={32} color="#4caf50" /> : <Timer size={32} color="#e53935" />}
        <h2 style={{ margin: 0 }}>{isBreak ? 'โหมดพักผ่อน' : 'โหมดสมาธิ'}</h2>
      </div>
      
      <div style={{ fontSize: '4rem', fontWeight: 'bold', margin: '20px 0', fontFamily: 'monospace' }}>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
        <button className="btn-primary" onClick={toggleTimer} style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: isActive ? '#f44336' : '#4caf50' }}>
          {isActive ? <Pause size={20} /> : <Play size={20} />}
          {isActive ? 'หยุด' : 'เริ่ม'}
        </button>
        <button onClick={resetTimer} style={{ padding: '10px', borderRadius: '6px', background: '#444', color: 'white' }}>
          <RotateCcw size={20} />
        </button>
      </div>
      
      <p style={{ color: 'var(--text-secondary)', marginTop: '15px' }}>
        {isBreak ? 'พักผ่อนสักนิดก่อนเริ่มใหม่...' : 'จดจ่อกับการอ่านหนังสือ 25 นาที'}
      </p>
    </div>
  );
};

export default Pomodoro;
