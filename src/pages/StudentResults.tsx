import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { Card, Badge, Button } from '@/src/components/UI';
import { FileText, ChevronRight, Award, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { ExamAttempt } from '@/src/types';

export default function StudentResults() {
  const [results, setResults] = useState<ExamAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('exam_attempts')
        .select(`
          *,
          exam:exams (
            title,
            subject:subjects (name)
          )
        `)
        .eq('student_id', user.id)
        .eq('status', 'finished')
        .order('finished_at', { ascending: false });

      if (error) throw error;
      setResults(data || []);
    } catch (error) {
      console.error('Error fetching results:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-100';
    if (score >= 60) return 'text-amber-600 bg-amber-50 border-amber-100';
    return 'text-red-600 bg-red-50 border-red-100';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 rounded-md w-1/4 animate-pulse"></div>
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-slate-200 rounded-xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Hasil Ujian</h1>
          <p className="text-slate-500 font-medium tracking-tight">Lihat riwayat perolehan nilai dan evaluasi jawaban Anda.</p>
        </div>
      </div>

      {results.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
            <AlertCircle size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900">Belum Ada Hasil</h3>
            <p className="text-slate-500 max-w-sm">Anda belum menyelesaikan ujian apapun. Hasil akan muncul di sini setelah Anda menyelesaikan ujian.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {results.map((result, index) => (
            <motion.div
              key={result.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:border-red-200 transition-all group cursor-pointer" onClick={() => navigate(`/app/results/${result.id}`)}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-red-600 transition-colors">
                      <FileText size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-red-700 transition-colors">
                        {(result.exam as any)?.title || 'Ujian'}
                      </h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                        {(result.exam as any)?.subject?.name || 'Mata Pelajaran'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <div className="hidden sm:flex flex-col items-end">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                        <Calendar size={12} /> Selesai Pada
                      </div>
                      <p className="text-sm font-bold text-slate-700">
                        {new Date(result.finished_at!).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    </div>

                    <div className={+`flex flex-col items-center justify-center w-20 h-14 rounded-xl border ${getScoreColor(result.score)}`}>
                       <span className="text-xs font-bold uppercase tracking-tighter opacity-70">Skor</span>
                       <span className="text-xl font-black">{result.score}</span>
                    </div>

                    <div className="text-slate-300 group-hover:text-red-500 transition-colors">
                      <ChevronRight size={24} />
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
