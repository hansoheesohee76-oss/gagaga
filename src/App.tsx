/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { isSupabaseConfigured } from './lib/supabase';
import { AlertCircle, Settings } from 'lucide-react';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/UserManagement';
import BankSoal from './pages/BankSoal';
import ExamManagement from './pages/ExamManagement';
import StudentExams from './pages/StudentExams';
import TakeExam from './pages/TakeExam';
import { DashboardLayout } from './components/DashboardLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import StudentResults from './pages/StudentResults';
import ExamResultDetail from './pages/ExamResultDetail';

export default function App() {
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-slate-200/50 space-y-6 text-center">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle size={32} />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-black text-slate-900 tracking-tight leading-tight">Konfigurasi database belum diatur</h1>
            <p className="text-slate-500 text-sm font-medium">Aplikasi memerlukan URL dan Anon Key dari Supabase untuk dapat berfungsi dengan benar.</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 text-left border border-slate-100">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Langkah Perbaikan:</p>
             <ol className="text-xs text-slate-600 space-y-2 list-decimal pl-4 font-medium">
                <li>Buka menu <span className="text-red-600 font-bold">Settings</span> di pojok kanan atas AI Studio Build.</li>
                <li>Pilih <span className="text-red-600 font-bold">Secrets</span>.</li>
                <li>Tambahkan <code className="bg-white px-1 py-0.5 rounded border border-slate-200">VITE_SUPABASE_URL</code></li>
                <li>Tambahkan <code className="bg-white px-1 py-0.5 rounded border border-slate-200">VITE_SUPABASE_ANON_KEY</code></li>
                <li>Klik <span className="text-red-600 font-bold">Save and Preview</span> untuk mencoba lagi.</li>
             </ol>
          </div>
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-red-600 uppercase tracking-widest opacity-50">
             <Settings size={12} /> Panduan pengaturan aplikasi
          </div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        
        <Route path="/app" element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          
          {/* Admin Only */}
          <Route path="users" element={
            <ProtectedRoute role="admin">
              <UserManagement />
            </ProtectedRoute>
          } />
          <Route path="students" element={
            <ProtectedRoute role="admin">
              <div className="p-8 text-center text-gray-500 font-bold uppercase tracking-widest">Fitur Data Siswa (CRUD)</div>
            </ProtectedRoute>
          } />
          <Route path="subjects" element={
            <ProtectedRoute role="admin">
               <div className="p-8 text-center text-gray-500 font-bold uppercase tracking-widest">Fitur Mata Pelajaran (CRUD)</div>
            </ProtectedRoute>
          } />

          {/* Guru & Admin */}
          <Route path="bank" element={
            <ProtectedRoute role={['admin', 'guru']}>
              <BankSoal />
            </ProtectedRoute>
          } />
          <Route path="exams" element={
            <ProtectedRoute role={['admin', 'guru']}>
              <ExamManagement />
            </ProtectedRoute>
          } />
          <Route path="results" element={
            <ProtectedRoute role={['admin', 'guru']}>
               <div className="p-8 text-center text-gray-500 font-bold uppercase tracking-widest">Laporan Hasil Ujian Keseluruhan</div>
            </ProtectedRoute>
          } />

          {/* Siswa */}
          <Route path="my-exams" element={
            <ProtectedRoute role="siswa">
              <StudentExams />
            </ProtectedRoute>
          } />
          <Route path="my-results" element={
            <ProtectedRoute role="siswa">
              <StudentResults />
            </ProtectedRoute>
          } />
          <Route path="results/:attemptId" element={
            <ProtectedRoute role="siswa">
              <ExamResultDetail />
            </ProtectedRoute>
          } />
          
          <Route path="settings" element={<div>Pengaturan Profil</div>} />
        </Route>

        <Route path="/app/take-exam/:id" element={
          <ProtectedRoute role="siswa">
            <div className="bg-gray-50 min-h-screen p-6">
               <TakeExam />
            </div>
          </ProtectedRoute>
        } />

        <Route path="/unauthorized" element={
          <div className="h-screen flex flex-col items-center justify-center space-y-4">
            <h1 className="text-4xl font-black text-red-600">403</h1>
            <p className="text-gray-500 font-medium tracking-tight">Maaf, Anda tidak memiliki akses ke halaman ini.</p>
            <button onClick={() => window.history.back()} className="px-6 py-2 bg-gray-900 text-white rounded-xl font-bold">Kembali</button>
          </div>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
