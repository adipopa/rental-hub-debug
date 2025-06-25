import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Booking from "@/models/Booking";

export async function GET(request: Request, { params }: { params: { itemId: string } }) {
  const { itemId } = params;
  try {
    await connectMongoDB();
    const bookings = await Booking.find({ item: itemId, status: 'confirmed' }).select('startDate endDate');
    const disabledDays: Date[] = [];
    bookings.forEach(booking => {
      let currentDate = new Date(booking.startDate);
      const endDate = new Date(booking.endDate);
      while (currentDate <= endDate) {
        disabledDays.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
      }
    });
    return NextResponse.json(disabledDays);
  } catch (error) {
    return NextResponse.json({ message: "Eroare la preluarea datelor." }, { status: 500 });
  }
}
