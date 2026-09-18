import { NextResponse } from "next/server";
import {prisma} from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, message, phone } = body;

        // Validate the input data
        if (!name || !email || !message || !phone) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Create a new contact entry in the database
        const contact = await prisma.contact.create({
            data: {
                name,
                email,
                message,
                phone,
            },
        });

        return NextResponse.json(contact, { status: 201 });
    } catch (error) {
        console.error("Error creating contact:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
