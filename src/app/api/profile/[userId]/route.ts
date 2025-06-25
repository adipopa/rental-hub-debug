// Fișier: src/app/api/profile/[userId]/route.ts (VERSIUNE FINALĂ CU RATING ACTIVAT)

import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import User from "@/models/User";
import Item from "@/models/Item";
import Review from "@/models/Review";
import { Types } from "mongoose";

export async function GET(request: Request, { params }: { params: { userId: string } }) {
  const { userId } = params;

  if (!userId || !Types.ObjectId.isValid(userId)) {
    return NextResponse.json({ error: "ID utilizator invalid" }, { status: 400 });
  }

  try {
    await connectMongoDB();

    const user = await User.findById(userId).select('name image');
    if (!user) {
      return NextResponse.json({ error: "Utilizator negăsit" }, { status: 404 });
    }

    const items = await Item.find({ owner: userId }).populate('owner', 'name image').sort({ createdAt: -1 });
    const reviews = await Review.find({ reviewee: userId });
    
    let totalRating = 0;
    let communicationReviewsCount = 0;

    reviews.forEach(review => {
      if (typeof review.communicationRating === 'number') {
        totalRating += review.communicationRating;
        communicationReviewsCount++;
      }
    });

    // AICI ESTE LOGICA REACTIVATĂ
    const averageRating = communicationReviewsCount > 0 
      ? totalRating / communicationReviewsCount 
      : 0;

    const creationDate = new Types.ObjectId(user._id).getTimestamp();

    return NextResponse.json({
      user: {
        name: user.name,
        image: user.image,
        createdAt: new Date(creationDate).toLocaleDateString('ro-RO', {
          year: 'numeric',
          month: 'long',
        }),
      },
      items,
      reviewsCount: reviews.length,
      averageRating, // Acum trimitem valoarea calculată
    });
  } catch (error) {
    console.error("Eroare la preluarea profilului:", error);
    return NextResponse.json({ message: "Eroare la preluarea profilului." }, { status: 500 });
  }
}