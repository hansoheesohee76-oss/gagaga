import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Button, Card, Badge } from '@/src/components/UI';
import { FileText, Clock, Play, GraduationCap, CheckCircle } from 'lucide-react';
import { Exam, ExamAttempt } from '@/src/types';
import { useNavigate } from 'react-router-dom';

export default function StudentExams() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    
    // Fetch published exams for student's class
    const { data: exData } = await supabase
        .from('exams')
        .select('*, subject:subjects(name)')
        .eq('status', 'publish')
        .eq('class', profile?.class)
        .order('start_at', { ascending: true });

    // Fetch existing attempts
    const { data: atData } = await supabase
        .from('exam_attempts')
        .select('*')
        .eq('student_id', user.id);

    if (exData) setExams(exData);
    if (atData) setAttempts(atData);
    setLoading(false);
  };

  const getStatus = (exam: Exam) => {
    const attempt = attempts.find(a => a.exam_id === exam.id);
    if (attempt) {
        return attempt.status === 'finished' ? 'Selesai' : 'Sedang Berlangsung';
    }
    const now = new Date();
    if (now < new Date(exam.start_at)) return 'Belum Dimulai';
    if (now > new Date(exam.end_at)) return 'Berakhir';
    return 'Dapat Dikerjakan';
  };

  const handleStart = (exam: Exam) => {
      const status = getStatus(exam);
      if (status === 'Dapat Dikerjakan' || status === 'Sedang Berlangsung') {
          navigate(`/app/take-exam/${exam.id}`);
      } else {
          alert('Ujian tidak dapat diakses saat ini.');
      }
  };

  return (
    <div className="space-y-6">
      <div>
         <h1 className="text-3xl font-black text-gray-900 tracking-tight">Ujian Saya</h1>
         <p className="text-gray-500 font-medium">Daftar ujian yang tersedia untuk kelas Anda.</p>
      </div>

      <div className="grid gap-6">
          {loading ? <p className="text-center py-10">Memuat data...</p> : 
           exams.length === 0 ? <p className="text-center py-10 text-gray-400">Belum ada ujian yang dijadwalkan.</p> :
           exams.map(exam => {
               const status = getStatus(exam);
               const isFinished = status === 'Selesai';
               const isAvailable = status === 'Dapat Dikerjakan' || status === 'Sedang Berlangsung';
               const attempt = attempts.find(a => a.exam_id === exam.id);

               return (
                  <Card key={exam.id} className={cn(
                      "flex flex-col md:flex-row md:items-center gap-6 group hover:border-red-200 transition-all",
                      isFinished && "bg-gray-50/50"
                  )}>
                      <div className={cn(
                          "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-lg text-white font-black text-xl",
                          isFinished ? "bg-green-500 shadow-green-100" : isAvailable ? "bg-red-600 shadow-red-100" : "bg-gray-400 shadow-gray-100"
                      )}>
                          {isFinished ? <CheckCircle size={32} /> : <FileText size={32} />}
                      </div>
                      
                      <div className="flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                             <Badge variant={isFinished ? 'success' : isAvailable ? 'danger' : 'default'}>{status}</Badge>
                             <span className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">{exam.subject?.name}</span>
                          </div>
                          <h3 className="text-xl font-bold text-gray-900">{exam.title}</h3>
                          <div className="flex flex-wrap gap-4 text-xs font-bold text-gray-500 uppercase tracking-widest mt-2">
                              <span className="flex items-center gap-1.5"><Clock size={14} /> {exam.duration} Menit</span>
                              <span className="flex items-center gap-1.5"><Play size={14} /> Mulai: {new Date(exam.start_at).toLocaleString()}</span>
                          </div>
                      </div>

                      <div className="flex flex-col gap-2 min-w-[200px]">
                           {isFinished ? (
                               <div className="text-center p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                                   <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Skor Akhir</p>
                                   <p className="text-3xl font-black text-green-600">{attempt?.score || 0}</p>
                               </div>
                           ) : (
                               <Button 
                                    className="w-full h-14 text-lg font-bold rounded-2xl shadow-xl shadow-red-100" 
                                    onClick={() => handleStart(exam)}
                                    disabled={!isAvailable}
                                >
                                   {status === 'Sedang Berlangsung' ? 'Lanjutkan' : 'Mulai Ujian'}
                               </Button>
                           )}
                      </div>
                  </Card>
               );
           })}
      </div>
    </div>
  );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
