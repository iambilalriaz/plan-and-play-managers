import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Manager from "@/models/Manager";
import Arena from "@/models/Arena";
import { parseGoogleMapsLink } from "@/lib/googleLocation";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();

    const {
      arenaName,
      googleLink,
      address,
      images,
      ownerName,
      ownerPhone,
      nets,
      openingTime,
      closingTime,
    } = body;

    // Validate required fields
    if (!arenaName || !address || !nets || !openingTime || !closingTime) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Parse Google Maps link for lat/lng
    const coords = parseGoogleMapsLink(googleLink);

    // Determine if schedule crosses midnight
    const crossesMidnight = closingTime < openingTime;

    const managerId = session.user.managerId;

    // Check if arena already exists for this manager (edit case)
    let arena = await Arena.findOne({ managerId });

    if (arena) {
      // Update existing arena
      arena.name = arenaName;
      arena.location = {
        lat: coords?.lat || null,
        lng: coords?.lng || null,
        googleLink: googleLink || "",
      };
      arena.address = address;
      arena.images = images || [];
      arena.ownerName = ownerName || session.user.name;
      arena.ownerPhone = ownerPhone || "";
      arena.nets = nets;
      arena.openingTime = openingTime;
      arena.closingTime = closingTime;
      arena.crossesMidnight = crossesMidnight;
      await arena.save();
    } else {
      // Create new arena
      arena = await Arena.create({
        name: arenaName,
        location: {
          lat: coords?.lat || null,
          lng: coords?.lng || null,
          googleLink: googleLink || "",
        },
        address,
        images: images || [],
        ownerName: ownerName || session.user.name,
        ownerPhone: ownerPhone || "",
        ownerEmail: session.user.email,
        nets,
        openingTime,
        closingTime,
        crossesMidnight,
        managerId,
      });
    }

    // Update manager as onboarded
    await Manager.findByIdAndUpdate(managerId, {
      arenaId: arena._id,
      onboarded: true,
      phone: ownerPhone || "",
    });

    return Response.json({ success: true, arenaId: arena._id });
  } catch (error) {
    console.error("POST /api/manager/onboarding error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
