import React, { useState } from 'react';
import { BookOpen, Star, Plus, Trash2, ChevronDown, ChevronRight } from 'lucide-react';

interface Chapter {
  id: string;
  name: string;
  isRead: boolean;
  isSummarized: boolean;
  isExerciseDone: boolean;
  confidence: number;
}

interface Subject {
  id: string;
  name: string;
  chapters: Chapter[];
}

interface Props {
  subjects: Subject[];
  onUpdate: (subjects: Subject[]) => void;
}

const ChapterChecklist: React.FC<Props> = ({ subjects = [], onUpdate }) => {
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newChapterNames, setNewChapterNames] = useState<{ [subjectId: string]: string }>({});
  const [expandedSubjects, setExpandedSubjects] = useState<{ [subjectId: string]: boolean }>({});

  const addSubject = () => {
    if (!newSubjectName.trim()) return;
    const newSubject: Subject = {
      id: Date.now().toString(),
      name: newSubjectName,
      chapters: []
    };
    onUpdate([...subjects, newSubject]);
    setNewSubjectName('');
    setExpandedSubjects(prev => ({ ...prev, [newSubject.id]: true }));
  };

  const removeSubject = (id: string) => {
    if (window.confirm('คุณต้องการลบวิชานี้และบทเรียนทั้งหมดใช่หรือไม่?')) {
      onUpdate(subjects.filter(s => s.id !== id));
    }
  };

  const addChapter = (subjectId: string) => {
    const chapterName = newChapterNames[subjectId];
    if (!chapterName || !chapterName.trim()) return;

    const newChapter: Chapter = {
      id: Date.now().toString(),
      name: chapterName,
      isRead: false,
      isSummarized: false,
      isExerciseDone: false,
      confidence: 0
    };

    const updated = subjects.map(s => {
      if (s.id === subjectId) {
        return { ...s, chapters: [...s.chapters, newChapter] };
      }
      return s;
    });

    onUpdate(updated);
    setNewChapterNames(prev => ({ ...prev, [subjectId]: '' }));
  };

  const updateChapter = (subjectId: string, chapterId: string, updates: Partial<Chapter>) => {
    const updated = subjects.map(s => {
      if (s.id === subjectId) {
        return {
          ...s,
          chapters: s.chapters.map(c => c.id === chapterId ? { ...c, ...updates } : c)
        };
      }
      return s;
    });
    onUpdate(updated);
  };

  const removeChapter = (subjectId: string, chapterId: string) => {
    const updated = subjects.map(s => {
      if (s.id === subjectId) {
        return { ...s, chapters: s.chapters.filter(c => c.id !== chapterId) };
      }
      return s;
    });
    onUpdate(updated);
  };

  const toggleExpand = (id: string) => {
    setExpandedSubjects(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
        <BookOpen size={24} color="#64b5f6" />
        <h3 style={{ margin: 0 }}>เช็คลิสต์รายบท (แยกตามวิชา)</h3>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
        <input 
          type="text" 
          placeholder="ชื่อวิชาใหม่ (เช่น ฟิสิกส์, ภาษาอังกฤษ)..." 
          value={newSubjectName}
          onChange={(e) => setNewSubjectName(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addSubject()}
          style={{ flex: 1 }}
        />
        <button className="btn-primary" onClick={addSubject}>เพิ่มวิชา</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {subjects.map(subject => (
          <div key={subject.id} className="card" style={{ background: 'rgba(255,255,255,0.02)', padding: '0', overflow: 'hidden', border: '1px solid #333' }}>
            <div 
              style={{ 
                padding: '16px 20px', 
                background: 'rgba(255,255,255,0.03)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                cursor: 'pointer'
              }}
              onClick={() => toggleExpand(subject.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {expandedSubjects[subject.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{subject.name}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '10px' }}>
                  ({subject.chapters.filter(c => c.isRead).length}/{subject.chapters.length} บท)
                </span>
              </div>
              <button onClick={(e) => { e.stopPropagation(); removeSubject(subject.id); }} style={{ color: 'var(--danger)', background: 'none' }}>
                <Trash2 size={18} />
              </button>
            </div>

            {expandedSubjects[subject.id] && (
              <div style={{ padding: '20px', borderTop: '1px solid #333' }}>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                  <input 
                    type="text" 
                    placeholder="เพิ่มบทเรียนในวิชานี้..." 
                    value={newChapterNames[subject.id] || ''}
                    onChange={(e) => setNewChapterNames(prev => ({ ...prev, [subject.id]: e.target.value }))}
                    onKeyPress={(e) => e.key === 'Enter' && addChapter(subject.id)}
                    style={{ flex: 1, fontSize: '0.9rem' }}
                  />
                  <button className="btn-primary" onClick={() => addChapter(subject.id)} style={{ padding: '8px 16px' }}>
                    <Plus size={16} />
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {subject.chapters.map(chapter => (
                    <div key={chapter.id} style={{ background: '#333', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <span style={{ fontWeight: '600' }}>{chapter.name}</span>
                        <button onClick={() => removeChapter(subject.id, chapter.id)} style={{ color: 'rgba(255,255,255,0.3)', background: 'none' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', fontSize: '0.85rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                          <input type="checkbox" checked={chapter.isRead} onChange={() => updateChapter(subject.id, chapter.id, { isRead: !chapter.isRead })} />
                          อ่านแล้ว
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                          <input type="checkbox" checked={chapter.isSummarized} onChange={() => updateChapter(subject.id, chapter.id, { isSummarized: !chapter.isSummarized })} />
                          สรุปแล้ว
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                          <input type="checkbox" checked={chapter.isExerciseDone} onChange={() => updateChapter(subject.id, chapter.id, { isExerciseDone: !chapter.isExerciseDone })} />
                          ทำโจทย์แล้ว
                        </label>
                      </div>

                      <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ความมั่นใจ:</span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star 
                              key={star} 
                              size={16} 
                              fill={star <= chapter.confidence ? "#fbc02d" : "none"} 
                              color={star <= chapter.confidence ? "#fbc02d" : "#666"}
                              style={{ cursor: 'pointer' }}
                              onClick={() => updateChapter(subject.id, chapter.id, { confidence: star })}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                  {subject.chapters.length === 0 && (
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', fontStyle: 'italic' }}>ยังไม่มีบทเรียน</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {subjects.length === 0 && (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '40px' }}>เพิ่มวิชาแรกของคุณเพื่อเริ่มจัดตารางการเรียน</p>
      )}
    </div>
  );
};

export default ChapterChecklist;
