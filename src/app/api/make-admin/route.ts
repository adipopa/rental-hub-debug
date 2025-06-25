import { NextResponse } from "next/server";
import { connectMongoDB } from "@/lib/dbConnect";
import User from "@/models/User";

export async function GET() {
  try {
    await connectMongoDB();
    
    // Înlocuiește cu emailul tău
    const userEmail = "adimihailpopa@gmail.com";
    
    const user = await User.findOneAndUpdate(
      { email: userEmail },
      { $set: { role: "admin" } },
      { new: true }
    );

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ 
      message: "Role updated to admin",
      user: {
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Error updating role:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
