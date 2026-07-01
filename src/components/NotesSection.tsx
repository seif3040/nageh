import { useState } from 'react';
import { Note, Subject } from '../types';
import { Plus, Search, Tag, Trash, Edit3, BookOpen, AlertCircle, Sparkles } from 'lucide-react';

interface NotesSectionProps {
  lang: 'ar' | 'en';
  notes: Note[];
  subjects: Subject[];
  onAddNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
  onUpdateNote: (note: Note) => void;
}

const NOTE_TEMPLATES = [
  {
    title: 'ملخص الباب الأول كيمياء (العناصر الانتقالية)',
    content: `الملاحظات الرئيسية حول الباب الأول كيمياء:\n\n1. العناصر الانتقالية:\n- السلسلة الانتقالية الأولى تبدأ بعنصر السكانديوم (Sc 21) وتنتهي بالخارصين (Zn 30).\n- تتميز بتعدد حالات تأكسدها بسبب تقارب طاقة المستويين الفرعيين (4s, 3d).\n\n2. الأهمية الاقتصادية لخامات الحديد:\n- الهيماتيت Fe2O3 (أحمر اللون، سهل الاختزال).\n- الماجنتيت Fe3O4 (أسود، مغناطيسي).\n\n3. معادلة هامة لاختزال خام الحديد في الفرن العالي:\nFe2O3 + 3CO -> 2Fe + 3CO2 (حرارة أعلى من 700 درجة مئوية)\n\nراجع تفاعلات الحديد مع الأحماض المركزة والفرن العالي جيداً!`,
    tags: ['الكيمياء', 'ملخص']
  },
  {
    title: 'مفاتيح هامة لحل مسائل فيزياء (قوانين كيرشوف)',
    content: `مفاتيح ذهبية لحل مسائل قوانين كيرشوف دون خطأ:\n\n1. القانون الأول (قانون حفظ الشحنة):\n- مجموع التيارات الداخلة لنقطة تفرع يساوي مجموع الخارجة منها. (Σ I in = Σ I out)\n- انتبه لفرض الاتجاهات الصحيحة في الرسم.\n\n2. القانون الثاني (قانون حفظ الطاقة):\n- مجموع فروق الجهد في أي مسار مغلق يساوي صفراً. (Σ VB = Σ I * R)\n- إذا مررنا ببطارية من القطب السالب للموجب تكون إشارة القوة الدافعة موجبة (+VB).\n- إذا تحركنا مع نفس اتجاه التيار تكون إشارة الهبوط في الجهد سالبة (-I * R).\n\nنصيحة: دائماً قم بتبسيط الدائرة وحساب المقاومة المكافئة للعمود الداخلي أولاً!`,
    tags: ['الفيزياء', 'قوانين كيرشوف']
  }
];

export default function NotesSection({
  lang,
  notes,
  subjects,
  onAddNote,
  onDeleteNote,
  onUpdateNote,
}: NotesSectionProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  
  // Note details / Creation forms
  const [activeNoteId, setActiveNoteId] = useState<string | null>(notes[0]?.id || null);
  const [isEditing, setIsEditing] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteSubjectId, setNoteSubjectId] = useState('');
  const [noteTags, setNoteTags] = useState('');

  const [showCreateForm, setShowCreateForm] = useState(false);

  const activeNote = notes.find((n) => n.id === activeNoteId);

  // Filters
  const filteredNotes = notes.filter((note) => {
    const matchesSearch = 
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      note.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = selectedTag ? note.tags.includes(selectedTag) : true;
    return matchesSearch && matchesTag;
  });

  // Extract all unique tags
  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags)));

  const handleStartCreate = () => {
    setNoteTitle('');
    setNoteContent('');
    setNoteSubjectId('');
    setNoteTags('');
    setIsEditing(true);
    setActiveNoteId(null);
    setShowCreateForm(true);
  };

  const handleSelectNote = (note: Note) => {
    setActiveNoteId(note.id);
    setIsEditing(false);
    setShowCreateForm(false);
  };

  const handleSaveNote = () => {
    if (!noteTitle || !noteContent) return;

    const tagsArray = noteTags.split(',').map((t) => t.trim()).filter(Boolean);

    if (showCreateForm) {
      const created: Note = {
        id: `note_${Date.now()}`,
        title: noteTitle,
        content: noteContent,
        subjectId: noteSubjectId || undefined,
        tags: tagsArray.length ? tagsArray : ['ملاحظات عامة'],
        updatedAt: new Date().toISOString().split('T')[0],
      };
      onAddNote(created);
      setActiveNoteId(created.id);
      setShowCreateForm(false);
      setIsEditing(false);
    } else if (activeNote) {
      const updated: Note = {
        ...activeNote,
        title: noteTitle,
        content: noteContent,
        subjectId: noteSubjectId || undefined,
        tags: tagsArray.length ? tagsArray : activeNote.tags,
        updatedAt: new Date().toISOString().split('T')[0],
      };
      onUpdateNote(updated);
      setIsEditing(false);
    }
  };

  const handleStartEdit = () => {
    if (activeNote) {
      setNoteTitle(activeNote.title);
      setNoteContent(activeNote.content);
      setNoteSubjectId(activeNote.subjectId || '');
      setNoteTags(activeNote.tags.join(', '));
      setIsEditing(true);
      setShowCreateForm(false);
    }
  };

  const handleApplyTemplate = (tpl: typeof NOTE_TEMPLATES[0]) => {
    setNoteTitle(tpl.title);
    setNoteContent(tpl.content);
    setNoteTags(tpl.tags.join(', '));
    setIsEditing(true);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: Notes list & tags searching */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'ar' ? '📓 كشكول الملاحظات والملخصات' : '📓 Revision Notebook'}
            </h3>
            <button
              onClick={handleStartCreate}
              className="p-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-xl transition-colors text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'ملاحظة جديدة' : 'Add Note'}</span>
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute right-3.5 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={lang === 'ar' ? 'ابحث في العناوين والملخصات...' : 'Search notebooks & tags...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 text-right dir-rtl"
            />
          </div>

          {/* Tag Quick Filters */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 py-1">
              <button
                onClick={() => setSelectedTag(null)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                  selectedTag === null
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {lang === 'ar' ? 'الكل' : 'All'}
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                    selectedTag === tag
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          {/* Notebook list */}
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {filteredNotes.length === 0 ? (
              <p className="text-slate-400 italic text-xs py-4 text-center">
                {lang === 'ar' ? 'لا توجد ملاحظات مطابقة لبحثك.' : 'No notes matching filters.'}
              </p>
            ) : (
              filteredNotes.map((note) => {
                const sub = subjects.find((s) => s.id === note.subjectId);
                const isActive = note.id === activeNoteId;

                return (
                  <button
                    key={note.id}
                    onClick={() => handleSelectNote(note)}
                    className={`w-full text-right p-3 rounded-xl border transition-all text-xs flex flex-col gap-1.5 ${
                      isActive
                        ? 'bg-indigo-500 border-indigo-500 text-white shadow-sm'
                        : 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 hover:bg-slate-100 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${
                        isActive ? 'bg-indigo-600 text-indigo-100' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                      }`}>
                        {sub ? (lang === 'ar' ? sub.titleAr : sub.titleEn) : (lang === 'ar' ? 'عام' : 'General')}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono">{note.updatedAt}</span>
                    </div>

                    <h4 className="font-bold text-sm leading-snug line-clamp-1">
                      {note.title}
                    </h4>
                    
                    <p className={`line-clamp-2 leading-relaxed ${isActive ? 'text-indigo-100' : 'text-slate-400'}`}>
                      {note.content}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right column: Active Note Reader / Editor pane */}
        <div className="lg:col-span-8 space-y-4">
          
          {isEditing ? (
            /* Editing Note Pane */
            <div className="space-y-4 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/80">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {showCreateForm ? (lang === 'ar' ? 'إضافة ملاحظة جديدة كلياً' : 'Create New Note') : (lang === 'ar' ? 'تعديل الملاحظة الحالية' : 'Edit Note')}
                </h4>
                
                {/* Save and Cancel controls */}
                <div className="flex gap-2 text-xs">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setShowCreateForm(false);
                      setActiveNoteId(notes[0]?.id || null);
                    }}
                    className="px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg"
                  >
                    {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    onClick={handleSaveNote}
                    className="px-4 py-1 bg-indigo-600 text-white font-bold rounded-lg shadow-sm"
                  >
                    {lang === 'ar' ? 'حفظ' : 'Save'}
                  </button>
                </div>
              </div>

              {/* Form Input fields */}
              <div className="space-y-3.5 text-xs sm:text-sm">
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1 text-right">{lang === 'ar' ? 'عنوان الملاحظة:' : 'Title:'}</label>
                  <input
                    type="text"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder={lang === 'ar' ? 'مثال: ملخص الباب الأول كيمياء' : 'e.g. Chemistry Chapter 1 summary'}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-bold text-right text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-400 font-bold mb-1 text-right">{lang === 'ar' ? 'المادة الملحقة:' : 'Subject:'}</label>
                    <select
                      value={noteSubjectId}
                      onChange={(e) => setNoteSubjectId(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-right text-slate-900 dark:text-white"
                    >
                      <option value="">{lang === 'ar' ? 'عام / غير محدد' : 'General'}</option>
                      {subjects.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {lang === 'ar' ? sub.titleAr : sub.titleEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 font-bold mb-1 text-right">{lang === 'ar' ? 'الوسوم (مفصولة بفواصل):' : 'Tags (comma separated):'}</label>
                    <input
                      type="text"
                      value={noteTags}
                      onChange={(e) => setNoteTags(e.target.value)}
                      placeholder="e.g. النحو, ملخصات, عربي"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-right text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Template quick application triggers */}
                {showCreateForm && (
                  <div className="bg-slate-100/50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/50">
                    <p className="text-[10px] text-slate-500 font-bold mb-1.5 text-right flex items-center gap-1 justify-end">
                      <Sparkles className="w-3 h-3 text-indigo-500" />
                      <span>{lang === 'ar' ? 'تطبيق قالب ذكي جاهز للمذاكرة:' : 'Apply ready study summary templates:'}</span>
                    </p>
                    <div className="flex gap-2">
                      {NOTE_TEMPLATES.map((tpl, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleApplyTemplate(tpl)}
                          className="bg-white dark:bg-slate-800 hover:bg-indigo-50 border border-slate-200 dark:border-slate-700 p-2 rounded-lg text-[10px] text-right truncate text-slate-600 dark:text-slate-300"
                        >
                          {tpl.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1 text-right">{lang === 'ar' ? 'المحتوى والملخص بالتفصيل:' : 'Notebook details & rich content:'}</label>
                  <textarea
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder={lang === 'ar' ? 'اكتب ملاحظاتك الذهبية وقواعد الاستذكار هنا...' : 'Write notes, equations, formulas here...'}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white text-right text-xs"
                    rows={10}
                  />
                </div>
              </div>
            </div>
          ) : activeNote ? (
            /* Note Reader pane view */
            <div className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4 gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 px-2.5 py-0.5 rounded-full font-bold">
                      {subjects.find((s) => s.id === activeNote.subjectId)?.titleAr || (lang === 'ar' ? 'عام' : 'General')}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">📅 {lang === 'ar' ? 'آخر تعديل:' : 'Last update:'} {activeNote.updatedAt}</span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white text-right">
                    {activeNote.title}
                  </h3>
                </div>

                {/* Edit and delete Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onDeleteNote(activeNote.id)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all"
                    title={lang === 'ar' ? 'حذف الملاحظة' : 'Delete note'}
                  >
                    <Trash className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleStartEdit}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'تعديل الملاحظة' : 'Edit content'}</span>
                  </button>
                </div>
              </div>

              {/* Note main content display */}
              <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 leading-relaxed text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line text-right font-sans">
                {activeNote.content}
              </div>

              {/* Tag representations */}
              <div className="flex items-center gap-2 justify-end">
                {activeNote.tags.map((tag) => (
                  <span key={tag} className="text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-full font-bold">
                    #{tag}
                  </span>
                ))}
                <Tag className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          ) : (
            <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/10 rounded-2xl border border-dashed text-slate-400 italic text-sm">
              {lang === 'ar' ? 'لا توجد أي ملاحظات مكتوبة حالياً. انقر على ملاحظة جديدة في اليسار للبدء.' : 'No notes selected or present. Click Add Note to begin.'}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
