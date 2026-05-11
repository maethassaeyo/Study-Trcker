import React, { useState } from 'react';
import { FileText, Plus, History } from 'lucide-react';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

interface Log {
  id: number;
  content: string;
  timestamp: string;
}

interface Props {
  logs: Log[];
  onAdd: (content: string) => void;
}

const ReadingLog: React.FC<Props> = ({ logs, onAdd }) => {
  const [content, setContent] = useState('');

  const handleSubmit = () => {
    if (!content.trim()) return;
    onAdd(content);
    setContent('');
  };

  return (
    <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
        <FileText size={20} color="var(--accent)" />
        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>บันทึกการอ่าน (วันนี้)</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
        <textarea 
          placeholder="วันนี้อ่านอะไรไปบ้าง? (เช่น ชีววิทยา บทที่ 5 หน้า 20-40)" 
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ minHeight: '100px', width: '100%', resize: 'none', border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}
        />
        <button className="btn-primary" onClick={handleSubmit} style={{ width: '100%', padding: '12px' }}>
          <Plus size={18} />
          บันทึกความคืบหน้า
        </button>
      </div>

      <div style={{ flex: 1 }}>
         <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px', color: 'var(--text-secondary)' }}>
            <History size={14} />
            <span style={{ fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase' }}>ประวัติการบันทึก</span>
         </div>
         <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '4px' }}>
           {logs.slice().reverse().map(log => (
             <div key={log.id} style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
               <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                 {format(new Date(log.timestamp), 'dd MMM yyyy HH:mm', { locale: th })}
               </div>
               <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{log.content}</div>
             </div>
           ))}
           {logs.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', fontStyle: 'italic', marginTop: '20px' }}>ยังไม่มีประวัติการบันทึก</p>}
         </div>
      </div>
    </div>
  );
};

export default ReadingLog;
