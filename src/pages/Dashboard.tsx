import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Card, Badge, cn } from '@/src/components/UI';
import { 
  Users, 
  FileText, 
  ClipboardList, 
  GraduationCap, 
  TrendingUp, 
  Calendar,
  Clock,
  CheckCircle2
} from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState<any>({});
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      
      if (!profileData) {
        // Coba buat profil jika tidak ada
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert([
            { 
              id: user.id, 
              full_name: user.email?.split('@')[0] || 'User Baru',
              role: 'admin', 
              class: 'SYSTEM'
            }
          ])
          .select()
          .single();

        if (insertError) {
            console.error('Gagal membuat profil di Dashboard:', insertError);
            setLoading(false);
            return;
        }
        setProfile(newProfile);
        // Continue with default stats
        setStats({ available: 0, finished: 0, lastScore: 0 });
        setLoading(false);
        return;
      }

      setProfile(profileData);

      if (profileData.role === 'admin') {
        const { count: students } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'siswa');
        const { count: teachers } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'guru');
        const { count: exams } = await supabase.from('exams').select('*', { count: 'exact', head: true });
        const { count: questions } = await supabase.from('question_bank').select('*', { count: 'exact', head: true });
        setStats({ students, teachers, exams, questions });
      } else if (profileData.role === 'guru') {
        const { count: exams } = await supabase.from('exams').select('*', { count: 'exact', head: true }).eq('created_by', user.id);
        const { count: questions } = await supabase.from('question_bank').select('*', { count: 'exact', head: true }).eq('teacher_id', user.id);
        // Simplified: count students who took exams by this teacher
        const { count: attempts } = await supabase.from('exam_attempts').select('*', { count: 'exact', head: true });
        setStats({ exams, questions, attempts });
      } else {
        const { count: available } = await supabase.from('exams').select('*', { count: 'exact', head: true }).eq('status', 'publish').eq('class', profileData.class);
        const { count: finished } = await supabase.from('exam_attempts').select('*', { count: 'exact', head: true }).eq('student_id', user.id).eq('status', 'finished');
        const { data: lastScore } = await supabase.from('exam_attempts').select('score').eq('student_id', user.id).eq('status', 'finished').order('finished_at', { ascending: false }).limit(1).single();
        setStats({ available, finished, lastScore: lastScore?.score || 0 });
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <div className="animate-pulse space-y-4">
    <div className="h-8 bg-gray-200 rounded-md w-1/4"></div>
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {[1,2,3,4].map(i => <div key={i} className="h-32 bg-slate-200 rounded-xl"></div>)}
    </div>
  </div>;

  const renderAdminStats = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard icon={Users} label="Total Siswa" value={stats.students} color="text-blue-600" bg="bg-blue-50" />
      <StatCard icon={Users} label="Total Guru" value={stats.teachers} color="text-purple-600" bg="bg-purple-50" />
      <StatCard icon={FileText} label="Total Ujian" value={stats.exams} color="text-red-600" bg="bg-red-50" />
      <StatCard icon={ClipboardList} label="Total Soal" value={stats.questions} color="text-amber-600" bg="bg-amber-50" />
    </div>
  );

  const renderGuruStats = () => (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <StatCard icon={FileText} label="Ujian Dibuat" value={stats.exams} color="text-red-600" bg="bg-red-50" />
      <StatCard icon={ClipboardList} label="Jumlah Soal" value={stats.questions} color="text-amber-600" bg="bg-amber-50" />
      <StatCard icon={GraduationCap} label="Siswa Mengikuti" value={stats.attempts} color="text-blue-600" bg="bg-blue-50" />
    </div>
  );

  const renderSiswaStats = () => (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <StatCard icon={FileText} label="Ujian Tersedia" value={stats.available} color="text-blue-600" bg="bg-blue-50" />
      <StatCard icon={CheckCircle2} label="Ujian Selesai" value={stats.finished} color="text-green-600" bg="bg-green-50" />
      <StatCard icon={TrendingUp} label="Nilai Terakhir" value={stats.lastScore} color="text-red-600" bg="bg-red-50" />
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Halo, {profile?.name}!</h1>
        <p className="text-gray-500 font-medium">Berikut adalah ringkasan aktivitas akademik hari ini.</p>
      </div>

      {profile?.role === 'admin' && renderAdminStats()}
      {profile?.role === 'guru' && renderGuruStats()}
      {profile?.role === 'siswa' && renderSiswaStats()}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <Card className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900 px-1 border-l-4 border-red-500">Ujian Mendatang</h3>
                <Badge>Akan Datang</Badge>
            </div>
            <div className="space-y-4">
                {[1, 2].map(i => (
                    <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="w-12 h-12 bg-white rounded-lg shadow-sm flex items-center justify-center text-red-600 font-bold border border-slate-100 text-xs">
                           DEC 2{i}
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-gray-900 text-sm">Ujian Akhir Semester Ganjil</h4>
                            <p className="text-xs text-gray-500">Informatika • Kelas XII TKJ</p>
                        </div>
                        <div className="text-right">
                           <p className="text-xs font-bold text-gray-900 flex items-center gap-1 justify-end"><Clock size={12}/> 08:00</p>
                           <p className="text-[10px] uppercase font-bold text-gray-400">90 Menit</p>
                        </div>
                    </div>
                ))}
            </div>
         </Card>

         <Card className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900 px-1 border-l-4 border-amber-500">Pengumuman Terkini</h3>
                <Badge variant="warning">Penting</Badge>
            </div>
            <div className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100 space-y-2">
                    <p className="text-sm font-bold text-gray-900 flex items-center gap-2"><Calendar size={14} className="text-amber-600"/> Jadwal Remedial UTS</p>
                    <p className="text-xs text-gray-600 leading-relaxed">Bagi siswa yang nilainya di bawah KKM, remedial akan dilaksanakan pada hari Senin depan di Laboratorium Komputer.</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="text-sm font-bold text-gray-900 flex items-center gap-2"><Calendar size={14} className="text-slate-400"/> Update Sistem v1.0.2</p>
                    <p className="text-xs text-gray-500 leading-relaxed">Penambahan fitur preview soal dan import bank soal excel telah tersedia untuk guru.</p>
                </div>
            </div>
         </Card>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, bg }: any) {
  return (
    <Card className="hover:border-red-200 transition-colors group">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
           <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</p>
           <p className="text-3xl font-black text-gray-900">{value}</p>
        </div>
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-6", color, bg)}>
           <Icon size={24} />
        </div>
      </div>
    </Card>
  );
}
