import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  GraduationCap, 
  ChevronRight, 
  Clock, 
  BarChart3, 
  Users, 
  ShieldCheck, 
  Cpu, 
  Palette, 
  DollarSign, 
  Video, 
  FileBox, 
  Store
} from 'lucide-react';
import { Button, cn } from '@/src/components/UI';

export default function LandingPage() {
  const departments = [
    { name: 'TKJ', desc: 'Teknik Komputer & Jaringan', icon: Cpu, color: 'text-blue-500 bg-blue-50' },
    { name: 'DKV', desc: 'Desain Komunikasi Visual', icon: Palette, color: 'text-purple-500 bg-purple-50' },
    { name: 'AK', desc: 'Akuntansi & Keuangan', icon: DollarSign, color: 'text-green-500 bg-green-50' },
    { name: 'BC', desc: 'Broadcasting & Film', icon: Video, color: 'text-red-500 bg-red-50' },
    { name: 'MPLB', desc: 'Manajemen Perkantoran', icon: FileBox, color: 'text-amber-500 bg-amber-50' },
    { name: 'BD', desc: 'Bisnis Digital', icon: Store, color: 'text-cyan-500 bg-cyan-50' },
  ];

  const features = [
    { title: 'Ujian Online', desc: 'Sistem pengerjaan ujian berbasis waktu dengan antarmuka modern.', icon: Clock },
    { title: 'Hasil Real-time', desc: 'Penilaian otomatis dan hasil langsung keluar setelah selesai.', icon: BarChart3 },
    { title: 'Manajemen Lengkap', desc: 'Kelola data guru, siswa, dan bank soal dengan mudah.', icon: Users },
    { title: 'Dashboard Modern', desc: 'Statistik lengkap untuk memantau perkembangan akademik.', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-red-100 selection:text-red-600">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <div className="bg-red-600 w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-red-200">
                S
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-900 border-l border-gray-200 pl-3 ml-1">SMK Prima Unggul</span>
        </div>
        <div className="flex items-center gap-4">
            <Link to="/login">
                <Button variant="primary">Masuk Portal <ChevronRight size={18} /></Button>
            </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-red-50/50 to-transparent -z-10" />
        <div className="max-w-6xl mx-auto text-center space-y-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider mb-4 border border-red-100"
            >
                <GraduationCap size={16} /> Platform Ujian Digital Unggulan
            </motion.div>
            <motion.h1 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="text-6xl md:text-8xl font-black text-gray-900 tracking-tighter leading-[0.9] max-w-4xl mx-auto"
            >
                Ujian Online <br /> <span className="text-red-600">SMK Prima Unggul</span>
            </motion.h1>
            <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed"
            >
                Mempersiapkan masa depan siswa dengan inovasi teknologi. Platform ujian digital yang cepat, transparan, dan terpercaya.
            </motion.p>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="flex flex-wrap justify-center gap-4"
            >
                <Link to="/login">
                    <Button size="lg" className="px-10 h-16 rounded-2xl text-lg shadow-xl shadow-red-200">
                        Mulai Sekarang
                    </Button>
                </Link>
                <Button size="lg" variant="secondary" className="px-10 h-16 rounded-2xl text-lg">
                    Hubungi Sekolah
                </Button>
            </motion.div>
        </div>
      </section>

      {/* Departments */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-12">
                <div>
                   <h2 className="text-3xl font-black text-gray-900 tracking-tight">Jurusan Unggulan</h2>
                   <p className="text-gray-500 mt-2">Membangun keahlian profesional di berbagai bidang digital maupun bisnis.</p>
                </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {departments.map((dept, i) => (
                    <motion.div
                        key={dept.name}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group text-center"
                    >
                        <div className={cn("w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4 transition-transform group-hover:scale-110 group-hover:rotate-6", dept.color)}>
                            <dept.icon size={28} />
                        </div>
                        <h3 className="font-bold text-lg text-gray-900">{dept.name}</h3>
                        <p className="text-xs text-gray-400 font-medium mt-1 uppercase tracking-wider leading-tight">{dept.desc}</p>
                    </motion.div>
                ))}
            </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-gray-50 border-y border-gray-100">
         <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16 space-y-4">
                <h2 className="text-4xl font-black text-gray-900 tracking-tight">Kelebihan Aplikasi</h2>
                <div className="w-20 h-1 bg-red-600 mx-auto rounded-full" />
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {features.map((feature, i) => (
                    <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="space-y-4 p-8 bg-white rounded-3xl border border-white shadow-sm"
                    >
                        <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-200">
                             <feature.icon size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 leading-tight">{feature.title}</h3>
                        <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
                    </motion.div>
                ))}
            </div>
         </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-gray-100">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
             <div className="space-y-4 text-center md:text-left">
                <div className="flex items-center gap-2 justify-center md:justify-start">
                    <div className="bg-red-600 w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold">S</div>
                    <span className="font-bold text-lg tracking-tight">SMK Prima Unggul</span>
                </div>
                <p className="text-gray-400 text-sm">© 2024 SMK Prima Unggul. All rights reserved.</p>
             </div>
             <div className="flex gap-8 text-sm font-semibold text-gray-500 uppercase tracking-widest">
                <Link to="#" className="hover:text-red-600">Tentang</Link>
                <Link to="#" className="hover:text-red-600">Kontak</Link>
                <Link to="/login" className="hover:text-red-600 text-red-600">Admin Login</Link>
             </div>
        </div>
      </footer>
    </div>
  );
}
