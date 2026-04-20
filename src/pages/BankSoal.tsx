import React, { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Button, Input, Card, Badge, cn } from '@/src/components/UI';
import { Search, Plus, Trash2, Edit, FileText, BookOpen, AlertCircle } from 'lucide-react';
import { Question, Subject } from '@/src/types';

export default function BankSoal() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  const [formData, setFormData] = useState<any>({
    subject_id: '',
    question: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    option_e: '',
    correct_answer: 'A',
    score_weight: 1
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    setProfile(profile);

    const qQuery = supabase.from('question_bank').select('*');
    if (profile.role === 'guru') qQuery.eq('teacher_id', user.id);
    
    const { data: qData } = await qQuery.order('created_at', { ascending: false });
    const { data: sData } = await supabase.from('subjects').select('*');
    
    if (qData) setQuestions(qData);
    if (sData) {
        setSubjects(sData);
        if (sData.length > 0) setFormData((prev: any) => ({...prev, subject_id: sData[0].id}));
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const { data: { user } } = await supabase.auth.getUser();
        const payload = { ...formData, teacher_id: user?.id };
        
        const { error } = await supabase.from('question_bank').insert([payload]);
        if (error) throw error;
        
        setIsModalOpen(false);
        fetchData();
        alert('Soal berhasil ditambahkan!');
    } catch (err: any) {
        alert(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus soal ini?')) return;
    await supabase.from('question_bank').delete().eq('id', id);
    fetchData();
  };

  const filtered = questions.filter(q => 
    q.question.toLowerCase().includes(search.toLowerCase()) &&
    (selectedSubject === 'all' || q.subject_id === selectedSubject)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-black text-gray-900 tracking-tight">Bank Soal</h1>
           <p className="text-gray-500 font-medium">Kelola pertanyaan untuk setiap mata pelajaran.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
            <Plus size={20} /> Tambah Soal
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input 
                className="pl-10"
                placeholder="Cari pertanyaan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
        <select 
            className="bg-white border border-gray-200 rounded-xl py-2 px-4 outline-none focus:border-red-500 transition-all font-medium"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
        >
            <option value="all">Semua Mata Pelajaran</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="grid gap-6">
          {loading ? <p className="text-center py-10 text-gray-400">Memuat soal...</p> : 
           filtered.length === 0 ? <p className="text-center py-10 text-gray-400">Belum ada soal.</p> :
           filtered.map(q => (
              <Card key={q.id} className="hover:border-red-200 transition-all group overflow-visible">
                  <div className="flex justify-between items-start gap-4 mb-4">
                      <div className="space-y-1">
                         <div className="flex items-center gap-2">
                             <Badge variant="warning">{subjects.find(s => s.id === q.subject_id)?.name}</Badge>
                             <Badge>Bobot: {q.score_weight}</Badge>
                         </div>
                         <h3 className="text-lg font-bold text-gray-900 leading-snug">{q.question}</h3>
                      </div>
                      <div className="flex gap-2">
                         <Button size="sm" variant="ghost" className="text-gray-400 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(q.id)}>
                            <Trash2 size={16} />
                         </Button>
                      </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {['a', 'b', 'c', 'd', 'e'].map(opt => (
                          <div key={opt} className={cn(
                              "p-3 rounded-xl border text-sm font-medium",
                              q.correct_answer === opt.toUpperCase() ? "bg-green-50 border-green-200 text-green-700" : "bg-gray-50 border-gray-100 text-gray-500"
                          )}>
                              <span className="opacity-50 mr-2 uppercase">{opt}.</span> {q[`option_${opt}` as keyof Question]}
                          </div>
                      ))}
                  </div>
              </Card>
          ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-gray-900/40 backdrop-blur-sm overflow-y-auto">
            <Card className="w-full max-w-2xl shadow-2xl p-8 space-y-6 my-10">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight text-red-600">Tambah Soal Baru</h2>
                    <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>Tutul</Button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700">Mata Pelajaran</label>
                            <select 
                                className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-4 outline-none focus:border-red-500 transition-all font-medium"
                                value={formData.subject_id}
                                onChange={(e) => setFormData({...formData, subject_id: e.target.value})}
                                required
                            >
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <Input 
                            label="Bobot Nilai" 
                            type="number" 
                            value={formData.score_weight} 
                            onChange={(e) => setFormData({...formData, score_weight: parseInt(e.target.value)})} 
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">Pertanyaan</label>
                        <textarea 
                            className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-4 outline-none focus:border-red-500 transition-all"
                            rows={3}
                            placeholder="Tuliskan pertanyaan di sini..."
                            value={formData.question}
                            onChange={(e) => setFormData({...formData, question: e.target.value})}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(['a', 'b', 'c', 'd', 'e'] as const).map(opt => (
                             <Input 
                                key={opt}
                                label={`Pilihan ${opt.toUpperCase()}`}
                                value={formData[`option_${opt}`]}
                                onChange={(e) => setFormData({...formData, [`option_${opt}`]: e.target.value})}
                                required
                             />
                        ))}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">Jawaban Benar</label>
                        <div className="flex gap-4">
                            {['A', 'B', 'C', 'D', 'E'].map(ans => (
                                <button
                                    key={ans}
                                    type="button"
                                    onClick={() => setFormData({...formData, correct_answer: ans})}
                                    className={cn(
                                        "w-12 h-12 rounded-xl font-bold transition-all",
                                        formData.correct_answer === ans 
                                            ? "bg-red-600 text-white shadow-lg shadow-red-200" 
                                            : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                                    )}
                                >
                                    {ans}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <Button variant="secondary" className="flex-1" type="button" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button variant="primary" className="flex-1" type="submit">Simpan Soal</Button>
                    </div>
                </form>
            </Card>
        </div>
      )}
    </div>
  );
}
