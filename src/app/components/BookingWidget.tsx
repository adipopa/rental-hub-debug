// Fișier: src/components/BookingWidget.tsx
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { DateRange, DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { differenceInCalendarDays, format } from 'date-fns';
import { useRouter } from 'next/navigation';

type BookingWidgetProps = {
  pricePerDay: number;
  itemId: string;
  ownerId: string;
};

export default function BookingWidget({ pricePerDay, itemId, ownerId }: BookingWidgetProps) {
  const [range, setRange] = useState<DateRange | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [disabledDays, setDisabledDays] = useState<Date[]>([]);
  const { data: session, status } = useSession();
  const router = useRouter();

  let numberOfDays = 0;
  if (range?.from && range?.to) {
    numberOfDays = differenceInCalendarDays(range.to, range.from) + 1;
  }

  // Preluăm zilele deja rezervate când componenta se încarcă
  useEffect(() => {
    if (itemId) {
      fetch(`/api/bookings-by-item/${itemId}`)
        .then(res => res.json())
        .then(dates => {
          const dateObjects = dates.map((dateStr: string) => new Date(dateStr));
          setDisabledDays(dateObjects);
        });
    }
  }, [itemId]);

  async function handleBooking() {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin');
      return;
    }
    if (!range?.from || !range?.to) return;
    
    setIsLoading(true);
    setMessage('');

    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemId,
        ownerId,
        startDate: range.from,
        endDate: range.to,
        totalPrice: numberOfDays * pricePerDay,
      }),
    });

    const data = await res.json();
    setMessage(data.message || data.error);
    if (res.ok) {
      setTimeout(() => router.push('/'), 2000); // Redirecționează după succes
    }
    setIsLoading(false);
  }
  
  const isOwner = session?.user?.id === ownerId;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 sticky top-24">
      <h2 className="text-2xl font-bold text-center mb-4">
        {pricePerDay} RON <span className="text-base font-normal">/ zi</span>
      </h2>
      <div className="flex justify-center">
        <DayPicker
          mode="range"
          selected={range}
          onSelect={setRange}
          numberOfMonths={1}
          disabled={[{ before: new Date() }, ...disabledDays]}
          className="border-t border-b border-slate-200 dark:border-slate-700 py-4"
        />
      </div>
      {numberOfDays > 0 && (
        <div className="text-center my-4">
          <p className="text-lg">
            Total pentru <span className="font-bold">{numberOfDays} zile</span>:
          </p>
          <p className="text-2xl font-bold text-blue-600">
            {numberOfDays * pricePerDay} RON
          </p>
        </div>
      )}
      <button
        onClick={handleBooking}
        disabled={!range?.from || !range?.to || isLoading || isOwner}
        className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg text-lg transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
      >
        {isOwner ? 'Nu poți rezerva propriul anunț' : (isLoading ? 'Se trimite...' : 'Cere o Rezervare')}
      </button>
      {message && <p className={`text-center mt-4 text-sm ${message.includes('succes') ? 'text-green-500' : 'text-red-500'}`}>{message}</p>}
    </div>
  );
}