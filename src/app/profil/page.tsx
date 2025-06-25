'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import LeaveReviewForm from '../components/LeaveReviewForm';
import { type Booking } from '../../types';

type Item = {
  _id: string;
  title: string;
  imageUrl?: string;
};

export default function ProfilPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [myRentals, setMyRentals] = useState<Booking[]>([]);
  const [myItemsBookings, setMyItemsBookings] = useState<Booking[]>([]);
  const [myItems, setMyItems] = useState<Item[]>([]);
  const [activeTab, setActiveTab] = useState<'requests' | 'rentals' | 'listings'>('listings');
  const [isLoading, setIsLoading] = useState(true);

  const fetchAllData = () => {
    setIsLoading(true);
    Promise.all([
      fetch('/api/bookings'),
      fetch('/api/items/user-items')
    ])
      .then(async ([bookingsRes, itemsRes]) => {
        const bookingsData = bookingsRes.ok ? await bookingsRes.json() : { myRentals: [], myItemsBookings: [] };
        const itemsData = itemsRes.ok ? await itemsRes.json() : [];
        setMyRentals(bookingsData.myRentals);
        setMyItemsBookings(bookingsData.myItemsBookings);
        setMyItems(itemsData);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchAllData();
    }
  }, [status]);

  const handleUpdateBooking = async (bookingId: string, newStatus: 'confirmed' | 'cancelled' | 'completed') => {
    await fetch('/api/bookings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId, status: newStatus }),
    });
    fetchAllData();
  };

  const handleDeleteItem = async (itemId: string) => {
    if (confirm('Ești sigur că vrei să ștergi acest anunț?')) {
      await fetch(`/api/items?id=${itemId}`, { method: 'DELETE' });
      fetchAllData();
    }
  };

  if (status === 'loading' || isLoading) {
    return <div className="text-center mt-10">Se încarcă...</div>;
  }

  if (status === 'unauthenticated') {
    if (typeof window !== 'undefined') router.push('/api/auth/signin');
    return null;
  }

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('ro-RO');

  return (
    <div className="container mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">Dashboard-ul Meu</h1>

      {/* Tabs */}
      <div className="mb-8 border-b flex space-x-6">
        <button onClick={() => setActiveTab('listings')} className={activeTab === 'listings' ? 'border-b-2 border-black font-semibold' : ''}>
          Anunțurile Mele
        </button>
        <button onClick={() => setActiveTab('requests')} className={activeTab === 'requests' ? 'border-b-2 border-black font-semibold' : ''}>
          Cereri Primite
        </button>
        <button onClick={() => setActiveTab('rentals')} className={activeTab === 'rentals' ? 'border-b-2 border-black font-semibold' : ''}>
          Închirierile Mele
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {/* Tab: Cereri Primite */}
        {activeTab === 'requests' && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Cereri de rezervare pentru anunțurile tale</h2>
            {myItemsBookings.length === 0 ? (
              <p>Nu ai nicio cerere de rezervare nouă.</p>
            ) : (
              <div className="space-y-4">
                {myItemsBookings.map(booking => (
                  <div key={booking._id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md flex flex-wrap justify-between items-center gap-4">
                    <div>
                      <p className="font-bold">{booking.item?.title}</p>
                      <p className="text-sm">De la: {booking.renter?.name}</p>
                      <p className="text-sm">Perioada: {formatDate(booking.startDate)} - {formatDate(booking.endDate)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold px-2 py-1 rounded-full ${
                        booking.status === 'pending'
                          ? 'bg-yellow-200 text-yellow-800'
                          : booking.status === 'confirmed'
                          ? 'bg-green-200 text-green-800'
                          : 'bg-red-200 text-red-800'
                      }`}>
                        {booking.status}
                      </span>
                      {booking.status === 'pending' && (
                        <>
                          <button onClick={() => handleUpdateBooking(booking._id, 'confirmed')} className="bg-green-500 text-white px-3 py-1 rounded-md text-sm hover:bg-green-600">Confirmă</button>
                          <button onClick={() => handleUpdateBooking(booking._id, 'cancelled')} className="bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600">Anulează</button>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <button onClick={() => handleUpdateBooking(booking._id, 'completed')} className="bg-purple-500 text-white px-3 py-1 rounded-md text-sm hover:bg-purple-600">Finalizat</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Închirierile Mele */}
        {activeTab === 'rentals' && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Închirierile Mele</h2>
            {myRentals.length === 0 ? (
              <p>Nu ai rezervări active.</p>
            ) : (
              <div className="space-y-4">
                {myRentals.map(booking => (
                  <div key={booking._id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md">
                    {/* AICI ESTE REPARAȚIA */}
                    {!booking.item || !booking.owner ? (
                      <p className="text-red-500">Datele rezervării sunt incomplete.</p>
                    ) : (
                      <>
                        <p className="font-bold">{booking.item.title}</p>
                        <p>Proprietar: {booking.owner.name}</p>
                        <p>Perioada: {formatDate(booking.startDate)} - {formatDate(booking.endDate)}</p>
                        <p>Status: {booking.status}</p>
                        <LeaveReviewForm booking={booking} onReviewSubmit={fetchAllData} />
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Anunțurile Mele */}
        {activeTab === 'listings' && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Anunțurile Mele</h2>
            {myItems.length === 0 ? (
              <p>Nu ai încă anunțuri publicate.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {myItems.map(item => (
                  <div key={item._id} className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden">
                    {item.imageUrl && (
                      <Image src={item.imageUrl} alt={item.title} width={400} height={250} className="w-full h-48 object-cover" />
                    )}
                    <div className="p-4">
                      <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                      <div className="flex gap-2">
                        <Link href={`/edit/${item._id}`} className="text-blue-600 hover:underline text-sm">Editează</Link>
                        <button onClick={() => handleDeleteItem(item._id)} className="text-red-600 hover:underline text-sm">Șterge</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
