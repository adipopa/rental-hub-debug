// Fișier: src/components/emails/BookingRequestEmail.tsx
import * as React from 'react';

interface BookingRequestEmailProps {
  ownerName: string;
  renterName: string;
  itemName: string;
  startDate: string;
  endDate: string;
}

export const BookingRequestEmail: React.FC<Readonly<BookingRequestEmailProps>> = ({
  ownerName,
  renterName,
  itemName,
  startDate,
  endDate,
}) => (
  <div>
    <h1>Salut, {ownerName}!</h1>
    <p>Ai primit o nouă cerere de rezervare pentru produsul tău <strong>{itemName}</strong>.</p>
    <p>
      <strong>{renterName}</strong> dorește să închirieze produsul în perioada:
    </p>
    <p>
      <strong>De la:</strong> {startDate}
      <br />
      <strong>Până la:</strong> {endDate}
    </p>
    <p>
      Te rugăm să mergi în dashboard-ul tău de pe Rental Hub pentru a confirma sau anula această cerere.
    </p>
    <p>Mulțumim,</p>
    <p>Echipa Rental Hub</p>
  </div>
);