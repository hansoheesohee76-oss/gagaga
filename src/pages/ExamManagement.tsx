import React, { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Button, Input, Card, Badge } from '@/src/components/UI';
import { Search, Plus, Trash2, Edit, Calendar, Clock, FileText, CheckCircle, XCircle, BookOpen } from 'lucide-react';
import { Exam, Subject } from '@/src/types';

export default function ExamManagement() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
      title: '',
      subject_id: '',
      description: '',
      class: '',
      duration: 60,
      start_at: '',
      end_at: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    
    let query = supabase.from('exams').select('*, subject:subjects(name)');
    if (profile?.role === 'guru') query = query.eq('created_by', user.id);
    
    const { data: examsData } = await query.order('created_at', { ascending: false });
    const { data: subData } = await supabase.from('subjects').select('*');

    if (examsData) setExams(examsData);
    if (subData) {
        setSubjects(subData);
        if (subData.length > 0) setFormData(prev => ({...prev, subject_id: subData[0].id}));
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const { data: { user } } = await supabase.auth.getUser();
        const { error } = await supabase.from('exams').insert([{
            ...formData,
            created_by: user?.id,
            status: 'draft'
        }]);
        if (error) throw error;
        setIsModalOpen(false);
        fetchData();
    } catch (err: any) {
        alert(err.message);
    }
  };

  const toggleStatus = async (id: string, current: string) => {
    const newStatus = current === 'draft' ? 'publish' : 'draft';
    await supabase.from('exams').update({ status: newStatus }).eq('id', id);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Hapus ujian ini?')) {
        await supabase.from('exams').delete().eq('id', id);
        fetchData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manajemen Ujian</h1>
           <p className="text-gray-500 font-medium">Buat dan atur jadwal ujian siswa.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
            <Plus size={20} /> Buat Ujian
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exams.map((exam) => (
              <Card key={exam.id} className="relative group hover:border-red-500 transition-all">
                  <div className="flex justify-between items-start mb-4">
                      <Badge variant={exam.status === 'publish' ? 'success' : 'default'}>
                          {exam.status === 'publish' ? 'Published' : 'Draft'}
                      </Badge>
                      <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="text-gray-400 hover:text-red-600" onClick={() => handleDelete(exam.id)}>
                              <Trash2 size={16} />
                          </Button>
                      </div>
                  </div>
                  
                  <div className="space-y-3">
                      <h3 className="text-lg font-bold text-gray-900 leading-tight">{exam.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                          <BookOpen size={14} className="text-red-500" /> {exam.subject?.name} • {exam.class}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Clock size={14} className="text-gray-400" /> {exam.duration} Menit
                      </div>
                      <div className="pt-2 flex items-center justify-between">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Mulai: {new Date(exam.start_at).toLocaleDateString()}</span>
                         <Button 
                            variant={exam.status === 'publish' ? 'outline' : 'primary'}
                            size="sm"
                            onClick={() => toggleStatus(exam.id, exam.status)}
                         >
                            {exam.status === 'publish' ? <XCircle size={16} /> : <CheckCircle size={16} />}
                            {exam.status === 'publish' ? 'Unpublish' : 'Publish'}
                         </Button>
                      </div>
                  </div>
              </Card>
          ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-gray-900/40 backdrop-blur-sm overflow-y-auto">
            <Card className="w-full max-w-xl p-8 space-y-6 my-10">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Buat Ujian Baru</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input label="Judul Ujian" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                    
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
                        <Input label="Target Kelas" placeholder="XII TKJ 1" required value={formData.class} onChange={e => setFormData({...formData, class: e.target.value})} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Mulai" type="datetime-local" required value={formData.start_at} onChange={e => setFormData({...formData, start_at: e.target.value})} />
                        <Input label="Selesai" type="datetime-local" required value={formData.end_at} onChange={e => setFormData({...formData, end_at: e.target.value})} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Durasi (Menit)" type="number" required value={formData.duration} onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})} />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">Deskripsi</label>
                        <textarea 
                            className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-4 outline-none focus:border-red-500 transition-all"
                            value={formData.description}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <Button variant="secondary" className="flex-1" type="button" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button variant="primary" className="flex-1" type="submit">Buat Draft</Button>
                    </div>
                </form>
            </Card>
        </div>
      )}
    </div>
  );
}
