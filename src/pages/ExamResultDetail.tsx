import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { Card, Badge, Button } from '@/src/components/UI';
import { 
  ChevronLeft, 
  CheckCircle2, 
  XCircle, 
  Award, 
  Clock, 
  HelpCircle,
  AlertCircle,
  ThumbsUp,
  Target
} from 'lucide-react';
import { motion } from 'motion/react';
import { ExamAttempt, Question, StudentAnswer } from '@/src/types';

interface QuestionWithAnswer extends Question {
  studentAnswer?: StudentAnswer;
}

export default function ExamResultDetail() {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [questions, setQuestions] = useState<QuestionWithAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (attemptId) {
      fetchResultDetail();
    }
  }, [attemptId]);

  const fetchResultDetail = async () => {
    try {
      // 1. Fetch Attempt
      const { data: attemptData, error: attemptError } = await supabase
        .from('exam_attempts')
        .select(`
          *,
          exam:exams (
            id,
            title,
            subject:subjects (name)
          )
        `)
        .eq('id', attemptId)
        .single();

      if (attemptError) throw attemptError;
      setAttempt(attemptData);

      // 2. Fetch Questions for this exam via junction table
      const { data: qData, error: questionsError } = await supabase
        .from('exam_questions')
        .select('question:question_bank(*)')
        .eq('exam_id', attemptData.exam_id);

      if (questionsError) throw questionsError;
      const examQuestions = qData.map(d => d.question);

      // 3. Fetch Student Answers
      const { data: studentAnswers, error: answersError } = await supabase
        .from('student_answers')
        .select('*')
        .eq('attempt_id', attemptId);

      if (answersError) throw answersError;

      // Combine
      const combined = examQuestions.map((q: Question) => ({
        ...q,
        studentAnswer: studentAnswers.find((a: StudentAnswer) => a.question_id === q.id)
      }));

      setQuestions(combined);
    } catch (error) {
      console.error('Error fetching result detail:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const total = questions.length;
    const correct = questions.filter(q => q.studentAnswer?.is_correct).length;
    const incorrect = total - correct;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    
    return { total, correct, incorrect, percentage };
  };

  const getOptionLabel = (key: string) => {
    switch (key) {
      case 'option_a': return 'A';
      case 'option_b': return 'B';
      case 'option_c': return 'C';
      case 'option_d': return 'D';
      case 'option_e': return 'E';
      default: return '';
    }
  };

  if (loading) {
    return <div className="animate-pulse space-y-6">
      <div className="h-8 bg-slate-200 rounded w-1/4"></div>
      <div className="h-40 bg-slate-200 rounded-xl"></div>
      <div className="space-y-4">
        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 rounded-xl"></div>)}
      </div>
    </div>;
  }

  if (!attempt) return (
    <div className="text-center py-20">
      <AlertCircle className="mx-auto text-slate-300 mb-4" size={48} />
      <h2 className="text-xl font-bold text-slate-900">Hasil Tidak Ditemukan</h2>
      <Button variant="primary" className="mt-4" onClick={() => navigate('/app/results')}>
        Kembali ke Daftar
      </Button>
    </div>
  );

  const stats = calculateStats();

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <button 
            onClick={() => navigate('/app/results')}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-widest hover:text-red-600 transition-colors mb-2"
          >
            <ChevronLeft size={14} /> Kembali ke Hasil
          </button>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">Detail Review Ujian</h1>
          <p className="text-slate-500 font-medium tracking-tight">
            {(attempt.exam as any)?.title} • {(attempt.exam as any)?.subject?.name}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 border-red-100 bg-red-50/30 flex flex-col items-center justify-center py-10 space-y-4">
            <div className="p-4 bg-red-600 text-white rounded-2xl shadow-lg shadow-red-200">
                <Award size={32} />
            </div>
            <div className="text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Skor Akhir</p>
                <h2 className="text-5xl font-black text-slate-900">{attempt.score}</h2>
            </div>
            <Badge variant={attempt.score >= 70 ? 'success' : 'danger'}>
                {attempt.score >= 70 ? 'LULUS KKM' : 'TIDAK LULUS KKM'}
            </Badge>
        </Card>

        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
                    <CheckCircle2 size={24} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Benar</p>
                    <p className="text-2xl font-black text-slate-900">{stats.correct} Soal</p>
                </div>
            </Card>
            <Card className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
                    <XCircle size={24} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Salah</p>
                    <p className="text-2xl font-black text-slate-900">{stats.incorrect} Soal</p>
                </div>
            </Card>
            <Card className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <Target size={24} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Akurasi</p>
                    <p className="text-2xl font-black text-slate-900">{stats.percentage}%</p>
                </div>
            </Card>
            <Card className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center">
                    <Clock size={24} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Waktu Selesai</p>
                    <p className="text-sm font-bold text-slate-900">
                        {new Date(attempt.finished_at!).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                    </p>
                </div>
            </Card>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            <HelpCircle size={20} className="text-red-600" />
            Daftar Evaluasi Soal
        </h3>

        <div className="space-y-4">
            {questions.map((q, idx) => {
                const isCorrect = q.studentAnswer?.is_correct;
                const studentSelection = q.studentAnswer?.selected_answer;
                
                return (
                    <motion.div
                        key={q.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                    >
                        <Card className={+`overflow-hidden border-2 ${isCorrect ? 'border-green-100 hover:border-green-200' : 'border-red-100 hover:border-red-200'}`}>
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={+`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {idx + 1}
                                    </div>
                                    <Badge variant={isCorrect ? 'success' : 'danger'}>
                                        {isCorrect ? 'Benar' : 'Salah'}
                                    </Badge>
                                </div>
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    Poin: {q.score_weight}
                                </div>
                            </div>

                            <p className="text-slate-800 font-medium leading-relaxed mb-6 whitespace-pre-wrap">
                                {q.question}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {(['option_a', 'option_b', 'option_c', 'option_d', 'option_e'] as const).map((opt) => {
                                    const optLabel = getOptionLabel(opt);
                                    const isSelected = studentSelection === optLabel;
                                    const isAnswerKey = q.correct_answer === optLabel;
                                    
                                    let variantClasses = "border-slate-100 bg-slate-50 text-slate-600";
                                    
                                    if (isSelected && isCorrect) {
                                        variantClasses = "border-green-200 bg-green-50 text-green-700 ring-2 ring-green-100";
                                    } else if (isSelected && !isCorrect) {
                                        variantClasses = "border-red-200 bg-red-50 text-red-700 ring-2 ring-red-100";
                                    } else if (isAnswerKey) {
                                        variantClasses = "border-green-200 bg-green-50 text-green-700 shadow-sm";
                                    }

                                    return (
                                        <div 
                                            key={opt}
                                            className={+`flex items-center gap-3 p-3 rounded-xl border text-sm transition-all ${variantClasses}`}
                                        >
                                            <div className={+`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold border ${
                                                isAnswerKey ? 'bg-green-600 text-white border-green-600' : 
                                                isSelected ? 'bg-red-600 text-white border-red-600' : 
                                                'bg-white border-slate-200'
                                            }`}>
                                                {optLabel}
                                            </div>
                                            <span className="flex-1 font-medium">{q[opt]}</span>
                                            {isAnswerKey && (
                                                <div className="flex items-center gap-1 text-[10px] uppercase font-black text-green-600">
                                                    <ThumbsUp size={12} /> Kunci
                                                </div>
                                            )}
                                            {isSelected && !isCorrect && (
                                                <XCircle size={14} className="text-red-500" />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </Card>
                    </motion.div>
                );
            })}
        </div>
      </div>
    </div>
  );
}
