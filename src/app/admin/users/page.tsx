// Fișier: src/app/admin/users/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';

// Definim tipul User
type User = {
  _id: string;
  name: string;
  email: string;
  image: string;
  role: 'user' | 'admin';
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = () => {
    setIsLoading(true);
    fetch('/api/admin/users')
      .then(res => {
        if (!res.ok) {
          throw new Error(`Eroare de la server: ${res.statusText}`);
        }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setUsers(data);
        } else {
          console.error("API-ul nu a returnat un array de utilizatori", data);
          setUsers([]);
        }
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Eroare la preluarea utilizatorilor:", error);
        setIsLoading(false);
        toast.error("Nu am putut prelua lista de utilizatori.");
        setUsers([]);
      });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, newRole: 'user' | 'admin') => {
    const promise = fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: newRole }),
    });
    
    await toast.promise(promise, {
        loading: 'Se actualizează rolul...',
        success: 'Rolul a fost actualizat!',
        error: 'Eroare la actualizare.'
    });

    fetchUsers(); // Reîncarcă lista
  };
  
  if (isLoading) return <div>Se încarcă utilizatorii...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Gestionare Utilizatori ({users.length})</h1>
      <div className="bg-white dark:bg-slate-800 shadow-md rounded-lg overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-300">
            <tr>
              <th scope="col" className="px-6 py-3">Utilizator</th>
              <th scope="col" className="px-6 py-3">Email</th>
              <th scope="col" className="px-6 py-3">Data Înregistrării</th>
              <th scope="col" className="px-6 py-3">Rol</th>
              <th scope="col" className="px-6 py-3">Acțiuni</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id} className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600">
                <th scope="row" className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap flex items-center gap-3">
                  <Image src={user.image} alt={user.name} width={32} height={32} className="rounded-full" />
                  {user.name}
                </th>
                <td className="px-6 py-4">{user.email}</td>
                <td className="px-6 py-4">{user.createdAt}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.role === 'admin' ? 'bg-green-200 text-green-800' : 'bg-blue-200 text-blue-800'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {user.role === 'user' ? (
                    <button onClick={() => handleRoleChange(user._id, 'admin')} className="font-medium text-green-600 dark:text-green-500 hover:underline">
                      Fă Admin
                    </button>
                  ) : (
                    <button onClick={() => handleRoleChange(user._id, 'user')} className="font-medium text-blue-600 dark:text-blue-500 hover:underline">
                      Fă User
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
