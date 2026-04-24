import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  FileText, 
  LogOut, 
  Menu, 
  X, 
  Settings, 
  ClipboardList,
  GraduationCap,
  ChevronRight,
  UserCircle
} from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { Button, cn } from './UI';
import { motion, AnimatePresence } from 'motion/react';

export function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setProfile(data);
    };
    fetchProfile();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const getMenu = () => {
    if (!profile) return [];
    
    const adminMenu = [
      { id: 'dash', label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
      { id: 'users', label: 'Manajemen User', icon: Users, path: '/app/users' },
      { id: 'students', label: 'Data Siswa', icon: GraduationCap, path: '/app/students' },
      { id: 'subjects', label: 'Mata Pelajaran', icon: BookOpen, path: '/app/subjects' },
      { id: 'bank', label: 'Bank Soal', icon: ClipboardList, path: '/app/bank' },
      { id: 'exams', label: 'Ujian', icon: FileText, path: '/app/exams' },
      { id: 'results', label: 'Hasil Ujian', icon: GraduationCap, path: '/app/results' },
      { id: 'settings', label: 'Pengaturan', icon: Settings, path: '/app/settings' },
    ];

    const guruMenu = [
      { id: 'dash', label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
      { id: 'bank', label: 'Bank Soal', icon: ClipboardList, path: '/app/bank' },
      { id: 'exams', label: 'Ujian', icon: FileText, path: '/app/exams' },
      { id: 'results', label: 'Hasil Ujian', icon: GraduationCap, path: '/app/results' },
    ];

    const siswaMenu = [
      { id: 'dash', label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
      { id: 'exams', label: 'Ujian Saya', icon: FileText, path: '/app/my-exams' },
      { id: 'results', label: 'Hasil Saya', icon: ClipboardList, path: '/app/my-results' },
    ];

    if (profile.role === 'admin') return adminMenu;
    if (profile.role === 'guru') return guruMenu;
    return siswaMenu;
  };

  const menuItems = getMenu();

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Backdrop for mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] bg-white border-r border-slate-200 flex flex-col shadow-xl lg:shadow-none"
          >
            <div className="p-6 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="bg-red-600 w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-red-200">
                    S
                  </div>
                  <div>
                    <h1 className="font-bold text-gray-900 tracking-tight leading-4 text-xs">SMK PRIMA<br />UNGGUL</h1>
                  </div>
               </div>
               <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden text-slate-400"
               >
                 <X size={20} />
               </Button>
            </div>

            <nav className="flex-1 px-4 py-2 space-y-1">
              {menuItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setIsSidebarOpen(false);
                    }
                  }}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-semibold text-sm group",
                    location.pathname === item.path 
                      ? "bg-red-600 text-white shadow-sm shadow-red-100" 
                      : "text-slate-500 hover:bg-red-600/5 hover:text-red-600"
                  )}
                >
                  <item.icon size={18} className={cn(
                    "transition-transform group-hover:scale-110",
                    location.pathname === item.path ? "text-white" : "text-slate-400 group-hover:text-red-600"
                  )} />
                  <span className="flex-1">{item.label}</span>
                  {location.pathname === item.path && <ChevronRight size={14} />}
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t border-slate-100">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                 <div className="bg-white w-9 h-9 rounded-full flex items-center justify-center text-red-600 shadow-sm border border-slate-100">
                    <UserCircle size={20} />
                 </div>
                 <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-bold text-slate-900 truncate">{profile?.name || 'Guest'}</p>
                    <p className="text-[9px] font-bold text-red-600 uppercase tracking-widest">{profile?.role}</p>
                 </div>
              </div>
              <Button 
                variant="ghost" 
                onClick={handleLogout}
                className="w-full mt-3 justify-start text-slate-500 hover:text-red-600 hover:bg-red-50 text-xs"
              >
                <LogOut size={18} />
                <span>Keluar</span>
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-8 h-16 flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-slate-500"
          >
            <Menu size={20} />
          </Button>

          <div className="hidden lg:flex items-center gap-2 text-sm text-slate-500 font-medium">
             <span className="text-slate-400">App</span> 
             <span className="text-slate-300">/</span>
             <span className="text-slate-900">{profile?.role ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1) : 'User'} Dashboard</span>
          </div>

          <div className="flex items-center gap-4">
             <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-bold text-slate-900">{profile?.name}</span>
                <span className="text-xs text-slate-500 font-medium">{profile?.class || 'Pendidik'}</span>
             </div>
             <div className="w-10 h-10 rounded-full bg-slate-100 text-red-600 flex items-center justify-center font-bold text-sm border-2 border-red-50">
                {profile?.name?.charAt(0) || 'U'}
             </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full">
           <Outlet />
        </div>
      </main>
    </div>
  );
}
