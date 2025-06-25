// Fișier: src/types/index.ts

// Acest tip va fi folosit în mai multe locuri:
// - în pagina de profil
// - în componenta de formular de review
export type Booking = {
  _id: string;
  item: { 
    _id: string; 
    title: string; 
    imageUrl?: string; 
  };
  renter?: { 
    _id?: string;
    name: string; 
    image: string; 
  };
  owner?: { 
    _id?: string;
    name: string; 
    image: string; 
  };
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
};