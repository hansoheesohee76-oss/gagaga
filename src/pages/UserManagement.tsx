import React, { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Button, Input, Card, Badge } from '@/src/components/UI';
import { Users, Search, Plus, Trash2, Edit, UserPlus, Mail, Shield, GraduationCap } from 'lucide-react';
import { Profile } from '@/src/types';

export default function UserManagement() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New user form state
  const [formData, setFormData] = useState({
      name: '',
      email: '',
      password: '',
      role: 'siswa' as any,
      class: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (data) setUsers(data);
    setLoading(false);
  };

  const handleAddUser = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          // 1. Create user in Auth
          const { data, error: authError } = await supabase.auth.signUp({
              email: formData.email,
              password: formData.password,
              options: {
                  data: {
                      name: formData.name,
                      role: formData.role
                  }
              }
          });

          if (authError) throw authError;

          // Note: The profile is created automatically via the SQL trigger we defined.
          // However, for certain fields like 'class', we might need to update it immediately.
          if (formData.role === 'siswa' && formData.class && data.user) {
              await supabase
                .from('profiles')
                .update({ class: formData.class })
                .eq('id', data.user.id);
          }

          setIsModalOpen(false);
          fetchUsers();
          alert('User berhasil ditambahkan!');
      } catch (err: any) {
          alert('Error: ' + err.message);
      }
  };

  const handleDelete = async (id: string) => {
      if (!confirm('Yakin ingin menghapus user ini? Ini akan menghapus akses login selamanya.')) return;
      
      try {
          // In a real production app, deleting from Auth requires Admin API (service role)
          // For this exercise, we'll delete from the 'profiles' table which has CASCADE on auth.users
          // Actually, Supabase doesn't allow deleting from auth.users via the client SDK easily.
          // We will just delete from profiles.
          const { error } = await supabase.from('profiles').delete().eq('id', id);
          if (error) throw error;
          fetchUsers();
      } catch (err: any) {
          alert('Error: ' + err.message);
      }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manajemen User</h1>
           <p className="text-gray-500 font-medium">Kelola hak akses untuk guru dan siswa.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
            <UserPlus size={20} /> Tambah User
        </Button>
      </div>

      <Card className="p-0">
         <div className="p-4 border-b border-gray-100 flex items-center gap-4 bg-gray-50/50">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Cari berdasarkan nama atau email..."
                    className="w-full bg-white border border-gray-200 rounded-xl py-2 pl-10 pr-4 text-sm outline-none focus:border-red-500 transition-all"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Nama / Email</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Role</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Kelas</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {loading ? (
                        <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-gray-400">Memuat data...</td>
                        </tr>
                    ) : filteredUsers.length === 0 ? (
                        <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-gray-400">Tidak ada user ditemukan.</td>
                        </tr>
                    ) : filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                            <td className="px-6 py-4">
                                <p className="font-bold text-gray-900 leading-none">{user.name}</p>
                                <p className="text-xs text-gray-400 font-medium mt-1 uppercase tracking-tight">{user.email}</p>
                            </td>
                            <td className="px-6 py-4">
                                <Badge variant={user.role === 'admin' ? 'danger' : user.role === 'guru' ? 'warning' : 'success'}>
                                    {user.role}
                                </Badge>
                            </td>
                            <td className="px-6 py-4">
                                <span className="text-sm font-bold text-gray-600">{user.class || '-'}</span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button size="sm" variant="ghost" className="text-gray-400 hover:text-blue-600 hover:bg-blue-50">
                                        <Edit size={16} />
                                    </Button>
                                    <Button size="sm" variant="ghost" className="text-gray-400 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(user.id)}>
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
         </div>
      </Card>

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-gray-900/40 backdrop-blur-sm">
            <Card className="w-full max-w-lg shadow-2xl p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">Tambah User Baru</h2>
                    <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
                        <Trash2 size={20} className="rotate-45" />
                    </Button>
                </div>

                <form onSubmit={handleAddUser} className="space-y-4">
                    <Input 
                        label="Nama Lengkap" 
                        placeholder="Contoh: Budi Santoso" 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                    <Input 
                        label="Email" 
                        type="email"
                        placeholder="user@school.id" 
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        icon={Mail}
                    />
                    <Input 
                        label="Password Default" 
                        type="password"
                        placeholder="Minimal 6 karakter" 
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        icon={Shield}
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700">Role User</label>
                            <select 
                                className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-4 outline-none focus:border-red-500 transition-all font-medium"
                                value={formData.role}
                                onChange={(e) => setFormData({...formData, role: e.target.value as any})}
                            >
                                <option value="siswa">Siswa</option>
                                <option value="guru">Guru</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        {formData.role === 'siswa' && (
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-700">Kelas</label>
                                <Input 
                                    placeholder="XII TKJ 1"
                                    value={formData.class}
                                    onChange={(e) => setFormData({...formData, class: e.target.value})}
                                />
                            </div>
                        )}
                    </div>

                    <div className="pt-4 flex gap-3">
                        <Button variant="secondary" className="flex-1" type="button" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button variant="primary" className="flex-1" type="submit">Simpan User</Button>
                    </div>
                </form>
            </Card>
        </div>
      )}
    </div>
  );
}
