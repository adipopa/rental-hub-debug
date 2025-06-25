// Fișier: src/components/LeaveReviewForm.tsx (VERSIUNE FINALĂ FĂRĂ ERORI TS)
'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { type Booking } from '../../types';

type LeaveReviewFormProps = {
  booking: Booking;
  onReviewSubmit: () => void;
};

export default function LeaveReviewForm({ booking, onReviewSubmit }: LeaveReviewFormProps) {
  const { data: session } = useSession();

  // State-uri
  const [itemRating, setItemRating] = useState(5);
  const [itemComment, setItemComment] = useState('');
  const [communicationRating, setCommunicationRating] = useState(5);
  const [communicationComment, setCommunicationComment] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Verificare date incomplete
  if (!booking?.renter || !booking?.renter._id || !booking?.owner || !booking?.owner._id) {
    return <div className="p-4 text-xs text-red-500">Datele rezervării sunt incomplete.</div>;
  }

  // Forțăm TypeScript să considere că renter și owner există
  const safeBooking = booking as Booking & {
    renter: NonNullable<Booking['renter']>;
    owner: NonNullable<Booking['owner']>;
  };

  const isRenter = session?.user?.id === safeBooking.renter._id;
  const isOwner = session?.user?.id === safeBooking.owner._id;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const revieweeId = isRenter ? safeBooking.owner._id : safeBooking.renter._id;

    const payload = {
      itemId: safeBooking.item._id,
      bookingId: safeBooking._id,
      revieweeId,
      communicationRating,
      communicationComment,
      ...(isRenter && { itemRating, itemComment }),
    };

    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    setIsSubmitting(false);

    if (res.ok) {
      setSuccess(true);
      setTimeout(() => onReviewSubmit(), 2000);
    } else {
      const data = await res.json();
      setError(data.error || 'A apărut o eroare.');
    }
  };

  if (success) {
    return <p className="text-green-500 text-center font-semibold">Mulțumim pentru review!</p>
  }

  const RatingInput = ({ label, value, onChange }: { label: string, value: number, onChange: (v: number) => void }) => (
    <div className="flex items-center justify-between">
      <label className="text-sm font-medium">{label}</label>
      <select value={value} onChange={e => onChange(parseInt(e.target.value))} className="p-1 rounded bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 text-sm">
        <option value="5">★★★★★</option>
        <option value="4">★★★★☆</option>
        <option value="3">★★★☆☆</option>
        <option value="2">★★☆☆☆</option>
        <option value="1">★☆☆☆☆</option>
      </select>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="mt-4 p-4 bg-slate-100 dark:bg-slate-700 rounded-md space-y-4">
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <RatingInput label="Comunicare" value={communicationRating} onChange={setCommunicationRating} />
      <textarea
        className="w-full p-2 rounded border border-slate-300 dark:border-slate-500 bg-white dark:bg-slate-600 text-sm"
        placeholder="Comentariu despre comunicare (opțional)"
        value={communicationComment}
        onChange={e => setCommunicationComment(e.target.value)}
        rows={2}
      />
      {isRenter && (
        <>
          <RatingInput label="Produs/Serviciu" value={itemRating} onChange={setItemRating} />
          <textarea
            className="w-full p-2 rounded border border-slate-300 dark:border-slate-500 bg-white dark:bg-slate-600 text-sm"
            placeholder="Comentariu despre produs/serviciu (opțional)"
            value={itemComment}
            onChange={e => setItemComment(e.target.value)}
            rows={2}
          />
        </>
      )}
      <button
        type="submit"
        className="w-full py-2 px-4 rounded bg-blue-600 text-white font-semibold disabled:opacity-50"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Se trimite...' : 'Trimite review'}
      </button>
    </form>
  );
}
