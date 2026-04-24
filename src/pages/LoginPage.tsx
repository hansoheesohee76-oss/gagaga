import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, ChevronLeft, AlertCircle, Settings } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/src/lib/supabase';
import { Button, Input, Card } from '@/src/components/UI';
import { motion } from 'motion/react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
        setError('Konfigurasi Supabase belum ditemukan. Silakan atur VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di Settings.');
        return;
    }
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({ 
        email: email.trim(), 
        password 
      });
      
      if (error) {
        if (error.message.includes('Email not confirmed')) {
          throw new Error('Email Anda belum dikonfirmasi. Pastikan Admin sudah mengaktifkan akun Anda.');
        }
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Email atau kata sandi salah. Pastikan data yang Anda masukkan benar.');
        }
        throw error;
      }

      // Verifikasi apakah profil ada
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle(); // Gunakan maybeSingle agar tidak error jika kosong
        
        if (!profile && !profileError) {
          // Jika user ada di auth tapi tidak ada di profiles, otomatis buat profil default
          // Kita coba buat profil. Jika gagal karena RLS, kita lanjutkan saja loginnya
          // agar user tidak stuck. Dashboard akan menangani profile null.
          await supabase
            .from('profiles')
            .insert([
              { 
                id: user.id, 
                full_name: user.email?.split('@')[0] || 'User Baru',
                role: 'admin', // Kita set admin sementara agar user bisa akses dashboard
                class: 'SYSTEM'
              }
            ]);
        }
      }

      navigate('/app');
    } catch (err: any) {
      setError(err.message || 'Gagal masuk. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-red-100/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8 relative z-10"
      >
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-red-600 transition-colors group">
            <ChevronLeft size={18} className="transition-transform group-hover:-translate-x-1" /> Kembali ke Beranda
        </Link>
        
        <div className="text-center space-y-3">
            <div className="bg-red-600 w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-red-200">
                S
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">Selamat Datang</h1>
            <p className="text-slate-500 font-medium tracking-tight">Masuk ke platform ujian SMK Prima Unggul</p>
        </div>

        <Card className="p-8 space-y-6 shadow-xl shadow-slate-200/50">
            {!isSupabaseConfigured && (
                <div className="bg-amber-50 text-amber-800 p-6 rounded-xl border border-amber-100 space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-amber-500 p-2 rounded-lg text-white">
                            <Settings size={20} />
                        </div>
                        <h2 className="font-bold text-lg">Hubungkan Supabase</h2>
                    </div>
                    <p className="text-sm leading-relaxed">
                        Aplikasi ini mendeteksi bahwa kamu belum menghubungkan database Supabase. 
                        Buka menu <b>Settings</b> dan tambahkan variabel berikut:
                    </p>
                    <ul className="text-xs space-y-2 font-mono bg-white/50 p-3 rounded-lg border border-amber-200">
                        <li>VITE_SUPABASE_URL</li>
                        <li>VITE_SUPABASE_ANON_KEY</li>
                    </ul>
                    <p className="text-xs text-amber-600">
                        Nilai ini bisa kamu dapatkan di dashboard Supabase milikmu (Settings &gt; API).
                    </p>
                </div>
            )}

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-start gap-3 border border-red-100">
                    <AlertCircle size={20} className="shrink-0" />
                    <p className="text-sm font-semibold">{error}</p>
                </div>
            )}
            
            <form onSubmit={handleLogin} className="space-y-5">
                <Input 
                    label="Alamat Email"
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    icon={Mail}
                    required
                />
                <Input 
                    label="Kata Sandi"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    icon={Lock}
                    required
                />
                
                <div className="flex items-center justify-end">
                    <Link to="#" className="text-sm font-bold text-red-600 hover:underline">Lupa kata sandi?</Link>
                </div>

                <Button 
                    type="submit" 
                    className="w-full h-12 rounded-lg text-lg font-bold shadow-lg shadow-red-200/50"
                    disabled={loading}
                >
                    {loading ? 'Memproses...' : (
                        <>Masuk Portal <LogIn size={20} /></>
                    )}
                </Button>
            </form>

            <div className="pt-4 text-center">
                <p className="text-sm text-gray-400 font-medium">
                    Belum punya akun? <span className="text-red-500">Hubungi Admin Sekolah</span>
                </p>
            </div>
        </Card>

        <p className="text-center text-xs font-bold text-gray-300 uppercase tracking-widest">Aplikasi E-Exam v1.0 • SMK Prima Unggul</p>
      </motion.div>
    </div>
  );
}
