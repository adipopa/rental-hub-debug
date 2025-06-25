// Fișier: src/app/api/reviews/route.ts (VERSIUNE FINALĂ REPARATĂ)

import { NextResponse } from "next/server";
import { connectMongoDB } from "../../lib/mongodb";
import Review from "@/models/Review";
import { auth } from "../../lib/auth";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { 
      bookingId, 
      itemId, 
      revieweeId, 
      itemRating, 
      itemComment, 
      communicationRating, 
      communicationComment 
    } = body;
    
    if (!bookingId || !revieweeId || !communicationRating) {
      return NextResponse.json({ error: "Date incomplete." }, { status: 400 });
    }
    
    await connectMongoDB();

    const roleOfReviewer = itemRating ? 'renter' : 'owner';
    
    const existingReview = await Review.findOne({ booking: bookingId, reviewer: session.user.id });
    if (existingReview) {
      return NextResponse.json({ error: "Ai lăsat deja un review." }, { status: 409 });
    }

    // AICI ESTE REPARAȚIA: Ne asigurăm că toate câmpurile sunt incluse
    await Review.create({
      item: itemId,
      booking: bookingId,
      reviewer: session.user.id,
      reviewee: revieweeId,
      roleOfReviewer,
      itemRating, // Chiar dacă e undefined pentru proprietar, Mongoose îl va ignora
      itemComment, // La fel
      communicationRating, // ACESTA ESTE CEL IMPORTANT
      communicationComment,
    });

    return NextResponse.json({ message: "Review adăugat cu succes." }, { status: 201 });
  } catch (error) {
    console.error("EROARE LA POST /api/reviews:", error);
    return NextResponse.json({ message: "Eroare la adăugarea review-ului." }, { status: 500 });
  }
}

// Funcția GET (rămâne neschimbată)
// Fișier: src/app/api/reviews/route.ts
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get('itemId');

    if (!itemId) {
        return NextResponse.json({ error: "ID-ul item-ului lipsește." }, { status: 400 });
    }

    try {
        await connectMongoDB();
        // Căutăm review-urile
        const reviews = await Review.find({ item: itemId })
            .populate('reviewer', 'name image') // Facem populate
            .sort({ createdAt: -1 });
        
        // Returnăm rezultatul, chiar dacă e un array gol
        return NextResponse.json(reviews);
    } catch (error) {
        console.error("EROARE LA GET /api/reviews:", error);
        return NextResponse.json({ message: "Eroare la preluarea review-urilor." }, { status: 500 });
    }
}