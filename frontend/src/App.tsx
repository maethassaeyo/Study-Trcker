import { useState, useEffect } from 'react';
import axios from 'axios';
import { LayoutDashboard, Timer, BookOpen, CheckCircle2, Menu, X, Book } from 'lucide-react';
import Pomodoro from './components/Pomodoro';
import ExamCountdown from './components/ExamCountdown';
import ChapterChecklist from './components/ChapterChecklist';
import ReadingLog from './components/ReadingLog';
import StreakCalendar from './components/StreakCalendar';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState<any>({ logs: [], settings: { exams: [] }, subjects: [] });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API_BASE}/data`);
      if (res.data) {
        // Migration: If we have old 'chapters' format, we should handle it, 
        // but for now let's assume 'subjects' is the primary data.
        const updatedData = { ...res.data };
        if (res.data.chapters && !res.data.subjects) {
           updatedData.subjects = [{ id: 'default', name: 'วิชาทั่วไป', chapters: res.data.chapters }];
        }
        setData(updatedData);
      }
    } catch (err) {
      console.error('Failed to fetch data', err);
    }
  };

  const addLog = async (content: string) => {
    try {
      await axios.post(`${API_BASE}/log`, { content });
      await fetchData();
    } catch (err) {
      console.error('Failed to add log', err);
      alert('บันทึกข้อมูลล้มเหลว กรุณาตรวจสอบว่าเซิร์ฟเวอร์ทำงานอยู่');
    }
  };

  const updateSettings = async (settings: any) => {
    try {
      await axios.post(`${API_BASE}/settings`, settings);
      fetchData();
    } catch (err) {
      console.error('Failed to update settings', err);
    }
  };

  const updateSubjects = async (subjects: any) => {
    try {
      await axios.post(`${API_BASE}/chapters`, subjects);
      fetchData();
    } catch (err) {
      console.error('Failed to update subjects', err);
    }
  };

  const NavButtons = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <button 
        className={`sidebar-btn ${activeTab === 'dashboard' ? 'active' : ''}`} 
        onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }}
      >
        <LayoutDashboard size={20} /> แผงควบคุม
      </button>
      <button 
        className={`sidebar-btn ${activeTab === 'focus' ? 'active' : ''}`} 
        onClick={() => { setActiveTab('focus'); setIsMobileMenuOpen(false); }}
      >
        <Timer size={20} /> โหมดสมาธิ
      </button>
      <button 
        className={`sidebar-btn ${activeTab === 'chapters' ? 'active' : ''}`} 
        onClick={() => { setActiveTab('chapters'); setIsMobileMenuOpen(false); }}
      >
        <BookOpen size={20} /> รายวิชา/บทเรียน
      </button>
    </div>
  );

  const totalChapters = data.subjects?.reduce((acc: number, s: any) => acc + s.chapters.length, 0) || 0;
  const completedChapters = data.subjects?.reduce((acc: number, s: any) => acc + s.chapters.filter((c: any) => c.isRead).length, 0) || 0;
  const progressPercent = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

  return (
    <div className="app-container">
      {/* Desktop Sidebar */}
      <div className="sidebar desktop-only">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', padding: '0 8px' }}>
          <Book size={28} color="var(--accent)" />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 'bold', margin: 0, letterSpacing: '-0.5px' }}>Study Tracker</h1>
        </div>
        <NavButtons />
        
        <div style={{ marginTop: 'auto', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>กำลังใจวันนี้</div>
          <div style={{ fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--text-primary)' }}>"ความสำเร็จเริ่มต้นจากการลงมือทำ"</div>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="mobile-header mobile-only">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Book size={20} color="var(--accent)" />
          <h1 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', margin: 0 }}>Study Tracker</h1>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} style={{ background: 'none', color: 'white' }}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-menu-overlay mobile-only">
          <NavButtons />
        </div>
      )}

      <div className="main-content">
        {activeTab === 'dashboard' && (
          <div className="dashboard-layout">
            <div className="col-span-1">
              <ExamCountdown exams={data?.settings?.exams || []} onUpdate={(exams) => updateSettings({ exams })} />
            </div>
            
            <div className="col-span-2">
              <StreakCalendar logs={data?.logs || []} />
            </div>

            <div className="col-span-2">
              <ReadingLog logs={data?.logs || []} onAdd={addLog} />
            </div>

            <div className="col-span-1">
              <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <div style={{ background: 'rgba(206, 147, 216, 0.1)', padding: '10px', borderRadius: '12px' }}>
                    <CheckCircle2 size={32} color="#ce93d8" />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>ความคืบหน้ารวม</h3>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>สรุปภาพรวมบทเรียน</p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '1.2rem', fontWeight: 'bold' }}>
                  <span>{progressPercent}%</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 'normal' }}>
                    {completedChapters}/{totalChapters} บท
                  </span>
                </div>
                <div style={{ background: '#333', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{ 
                    background: 'linear-gradient(90deg, #ce93d8, #ba68c8)', 
                    height: '100%', 
                    width: `${progressPercent}%`,
                    transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}></div>
                </div>
                <p style={{ marginTop: '20px', fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                  {totalChapters - completedChapters} บทที่เหลืออยู่... ลุยต่อ!
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'focus' && (
          <div style={{ maxWidth: '600px', margin: '40px auto' }}>
            <Pomodoro />
          </div>
        )}

        {activeTab === 'chapters' && (
          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <ChapterChecklist subjects={data?.subjects || []} onUpdate={updateSubjects} />
          </div>
        )}
      </div>

      <style>{`
        .sidebar-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          width: 100%;
          text-align: left;
          background: none;
          color: var(--text-secondary);
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
        }
        .sidebar-btn:hover {
          background: rgba(255, 255, 255, 0.04);
          color: var(--text-primary);
        }
        .sidebar-btn.active {
          background: var(--accent-soft);
          color: var(--accent);
        }
        .desktop-only { display: flex; }
        .mobile-only { display: none; }

        @media (max-width: 768px) {
          .desktop-only { display: none !important; }
          .mobile-only { display: flex; }
          .mobile-header {
            background: var(--bg-secondary);
            padding: 16px 20px;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid var(--border);
            position: sticky;
            top: 0;
            z-index: 100;
          }
          .mobile-menu-overlay {
            position: fixed;
            top: 60px;
            left: 0;
            right: 0;
            bottom: 0;
            background: var(--bg-primary);
            z-index: 99;
            padding: 24px;
            flex-direction: column;
            gap: 12px;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
