// Fișier: src/app/api/bookings/route.ts (VERSIUNE FINALĂ ȘI COMPLETĂ)

import { NextResponse } from "next/server";
import { connectMongoDB } from "../../lib/mongodb";
import Booking from "../../../models/Booking";
import Item from "../../../models/Item";
import User from "../../../models/User";
import { auth } from "../../lib/auth";
import { Resend } from 'resend';
import { BookingRequestEmail } from '../../components/emails/BookingRequestEmail';

const resend = new Resend(process.env.RESEND_API_KEY);

// --- GET: Preia toate rezervările pentru dashboard-ul utilizatorului ---
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
  }

  try {
    await connectMongoDB();
    // Asigurăm că modelele sunt "cunoscute" de Mongoose
    Item.findOne(); 
    User.findOne();

    // --- AICI ESTE REPARAȚIA PRINCIPALĂ ---
    // Definim o singură dată câmpurile pe care vrem să le populăm
    const commonPopulate = [
        { path: 'item', select: 'title imageUrl _id' },
        { path: 'owner', select: '_id name image' },
        { path: 'renter', select: '_id name image' }
    ];

    // Folosim aceeași logică de populare pentru ambele interogări
    const myRentals = await Booking.find({ renter: session.user.id })
      .populate(commonPopulate)
      .sort({ createdAt: -1 });

    const myItemsBookings = await Booking.find({ owner: session.user.id })
      .populate(commonPopulate)
      .sort({ createdAt: -1 });

    return NextResponse.json({ myRentals, myItemsBookings });
  } catch (error) {
    console.error("EROARE LA GET /api/bookings:", error);
    return NextResponse.json({ message: "Eroare la preluarea rezervărilor." }, { status: 500 });
  }
}

// --- POST: Creează o rezervare nouă și trimite email de notificare ---
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !session.user.name || !session.user.email) {
    return NextResponse.json({ error: "Neautorizat sau date utilizator incomplete" }, { status: 401 });
  }

  try {
    const { itemId, ownerId, startDate, endDate, totalPrice } = await request.json();
    await connectMongoDB();

    const item = await Item.findById(itemId);
    const owner = await User.findById(ownerId);

    if (!item || !owner || !owner.email) {
      return NextResponse.json({ error: "Produsul sau datele proprietarului nu au fost găsite." }, { status: 404 });
    }

    await Booking.create({
      item: itemId,
      owner: ownerId,
      renter: session.user.id,
      startDate,
      endDate,
      totalPrice,
    });

    // Trimitem email-ul
    await resend.emails.send({
      from: 'Rental Hub <onboarding@resend.dev>', // Adresă sigură de test
      to: owner.email,
      subject: `Cerere nouă de rezervare pentru ${item.title}`,
      react: BookingRequestEmail({
        ownerName: owner.name,
        renterName: session.user.name,
        itemName: item.title,
        startDate: new Date(startDate).toLocaleDateString('ro-RO'),
        endDate: new Date(endDate).toLocaleDateString('ro-RO'),
      }),
    });

    return NextResponse.json({ message: "Cererea de rezervare a fost trimisă cu succes." }, { status: 201 });
  } catch (error) {
    console.error("Eroare la POST /api/bookings:", error);
    return NextResponse.json({ message: "Eroare la crearea rezervării." }, { status: 500 });
  }
}

// --- PUT: Actualizează statusul unei rezervări ---
export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
  }

  try {
    const { bookingId, status } = await request.json();
    await connectMongoDB();

    const updatedBooking = await Booking.findOneAndUpdate(
      { _id: bookingId, owner: session.user.id },
      { status },
      { new: true }
    );

    if (!updatedBooking) {
      return NextResponse.json({ error: "Rezervare negăsită sau nu ai permisiunea." }, { status: 404 });
    }

    return NextResponse.json(updatedBooking, { status: 200 });
  } catch (error) {
    console.error("Eroare la PUT /api/bookings:", error);
    return NextResponse.json({ message: "Eroare la actualizarea rezervării." }, { status: 500 });
  }
}