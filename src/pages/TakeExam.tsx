import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { Button, Card, Badge } from '@/src/components/UI';
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  Grid,
  Loader2,
  AlertCircle,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function TakeExam() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    const startExam = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // 1. Fetch Exam Meta
        const { data: exData, error: exErr } = await supabase.from('exams').select('*, subject:subjects(name)').eq('id', id).single();
        if (exErr) throw exErr;
        setExam(exData);

        // 2. Start/Fetch Attempt
        let { data: attempt } = await supabase.from('exam_attempts').select('*').eq('exam_id', id).eq('student_id', user.id).single();
        
        if (!attempt) {
            const { data: newAttempt, error: atErr } = await supabase.from('exam_attempts').insert([{
                exam_id: id,
                student_id: user.id,
                started_at: new Date().toISOString()
            }]).select().single();
            if (atErr) throw atErr;
            attempt = newAttempt;
        } else if (attempt.status === 'finished') {
            navigate('/app/my-exams');
            return;
        }
        setAttemptId(attempt.id);

        // 3. Fetch Questions
        const { data: qData, error: qErr } = await supabase.from('exam_questions').select('question:question_bank(*)').eq('exam_id', id);
        if (qErr) throw qErr;
        const qList = qData.map(d => d.question);
        setQuestions(qList);

        // 4. Fetch Previous Answers
        const { data: savedAnswers } = await supabase.from('student_answers').select('*').eq('attempt_id', attempt.id);
        if (savedAnswers) {
            const ansMap = savedAnswers.reduce((acc, a) => ({...acc, [a.question_id]: a.selected_answer}), {});
            setAnswers(ansMap);
        }

        // 5. Setup Timer
        const startTime = new Date(attempt.started_at).getTime();
        const durationMs = exData.duration * 60 * 1000;
        const endTime = startTime + durationMs;
        const initialTime = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
        setTimeLeft(initialTime);

        setLoading(false);
      } catch (err: any) {
        alert(err.message);
        navigate('/app/my-exams');
      }
    };
    startExam();
  }, [id, navigate]);

  useEffect(() => {
    if (timeLeft <= 0 && !loading) {
        handleFinish();
        return;
    }
    const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, loading]);

  const saveAnswer = async (questionId: string, answer: string) => {
    setAnswers(prev => ({...prev, [questionId]: answer}));
    
    // Autosave to DB
    const isCorrect = questions.find(q => q.id === questionId)?.correct_answer === answer;
    await supabase.from('student_answers').upsert([
        { attempt_id: attemptId, question_id: questionId, selected_answer: answer, is_correct: isCorrect }
    ], { onConflict: 'attempt_id,question_id' });
  };

  const handleFinish = async () => {
    if (isFinishing) return;
    setIsFinishing(true);

    try {
        // Calculate score
        let totalScore = 0;
        let correctCount = 0;
        questions.forEach(q => {
            if (answers[q.id] === q.correct_answer) {
                correctCount++;
            }
        });
        totalScore = (correctCount / questions.length) * 100;

        await supabase.from('exam_attempts').update({
            finished_at: new Date().toISOString(),
            status: 'finished',
            score: totalScore
        }).eq('id', attemptId);

        alert(`Ujian selesai! Skor Anda: ${totalScore.toFixed(2)}`);
        navigate('/app/my-exams');
    } catch (err: any) {
        alert(err.message);
    } finally {
        setIsFinishing(false);
    }
  };

  if (loading) return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <Loader2 className="animate-spin text-red-600" size={48} />
          <p className="font-bold text-gray-500 uppercase tracking-widest text-sm">Menyiapkan Lembar Ujian...</p>
      </div>
  );

  const currentQuestion = questions[currentIdx];
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Info */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 sticky top-2 z-[45]">
         <div className="space-y-1">
            <h1 className="text-xl font-black text-gray-900 tracking-tight">{exam?.title}</h1>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{exam?.subject?.name} • {exam?.class}</p>
         </div>
         <div className="flex items-center gap-6">
            <div className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-2xl font-mono text-xl font-black shadow-inner border transition-colors",
                timeLeft < 300 ? "bg-red-50 text-red-600 border-red-100" : "bg-gray-50 text-gray-900 border-gray-200"
            )}>
               <Clock size={24} className={timeLeft < 300 ? "animate-pulse" : ""} />
               {formatTime(timeLeft)}
            </div>
            <Button variant="danger" className="h-12 px-6 font-bold rounded-2xl" onClick={() => confirm('Selesaikan ujian sekarang?') && handleFinish()}>
               Selesai Ujian
            </Button>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
         {/* Navigation Grid */}
         <Card className="lg:order-2 p-6 space-y-6">
            <div className="flex items-center gap-2">
               <Grid size={18} className="text-red-500" />
               <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Navigasi Soal</h3>
            </div>
            <div className="grid grid-cols-5 gap-2">
                {questions.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentIdx(i)}
                        className={cn(
                            "w-full aspect-square rounded-xl text-xs font-bold transition-all border",
                            currentIdx === i ? "bg-red-600 text-white shadow-lg shadow-red-200 border-red-600" :
                            answers[questions[i].id] ? "bg-green-50 text-green-700 border-green-200" : "bg-white text-gray-400 border-gray-100 hover:border-gray-300"
                        )}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>
            <div className="pt-4 border-t border-gray-50 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <div className="w-2 h-2 rounded-full bg-green-500" /> Terjawab: {Object.keys(answers).length}
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <div className="w-2 h-2 rounded-full bg-gray-200" /> Belum: {questions.length - Object.keys(answers).length}
                </div>
            </div>
         </Card>

         {/* Question Area */}
         <div className="lg:col-span-3 lg:order-1 space-y-6">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIdx}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                >
                    <Card className="p-8 md:p-12 space-y-8 min-h-[400px] relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                             <FileText size={200} />
                        </div>
                        <div className="space-y-2">
                             <Badge>Pertanyaan {currentIdx + 1} dari {questions.length}</Badge>
                             <h2 className="text-2xl font-bold text-gray-900 leading-relaxed whitespace-pre-wrap">
                                 {currentQuestion?.question}
                             </h2>
                        </div>

                        <div className="grid gap-4">
                            {['A', 'B', 'C', 'D', 'E'].map(opt => (
                                <button
                                    key={opt}
                                    onClick={() => saveAnswer(currentQuestion.id, opt)}
                                    className={cn(
                                        "flex items-center gap-4 p-5 rounded-2xl border-2 text-left transition-all group",
                                        answers[currentQuestion.id] === opt 
                                            ? "bg-red-50 border-red-600 shadow-sm" 
                                            : "bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                                    )}
                                >
                                    <div className={cn(
                                        "w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg transition-colors",
                                        answers[currentQuestion.id] === opt 
                                            ? "bg-red-600 text-white" 
                                            : "bg-gray-100 text-gray-400 group-hover:bg-gray-200 group-hover:text-gray-600"
                                    )}>
                                        {opt}
                                    </div>
                                    <span className={cn(
                                        "text-lg font-medium",
                                        answers[currentQuestion.id] === opt ? "text-red-900" : "text-gray-600"
                                    )}>
                                        {currentQuestion[`option_${opt.toLowerCase()}`]}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </Card>
                </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between gap-4">
                <Button 
                    variant="secondary" 
                    className="h-14 px-8 rounded-2xl font-bold"
                    onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                    disabled={currentIdx === 0}
                >
                    <ChevronLeft /> Sebelumnya
                </Button>
                <div className="hidden sm:flex flex-1 justify-center gap-2 text-xs font-black text-gray-300 uppercase tracking-widest">
                    <span>Scroll Untuk Navigasi</span>
                </div>
                {currentIdx < questions.length - 1 ? (
                    <Button 
                        variant="primary" 
                        className="h-14 px-8 rounded-2xl font-bold bg-gray-900 hover:bg-black"
                        onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                    >
                        Selanjutnya <ChevronRight />
                    </Button>
                ) : (
                    <Button 
                        variant="primary" 
                        className="h-14 px-8 rounded-2xl font-bold shadow-xl shadow-red-200"
                        onClick={() => confirm('Yakin ingin menyelesaikan ujian?') && handleFinish()}
                    >
                        Selesaikan Ujian <Send size={20} />
                    </Button>
                )}
            </div>
         </div>
      </div>
    </div>
  );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
