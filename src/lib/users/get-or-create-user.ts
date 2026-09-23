import { prisma } from "@/lib/prisma";

export async function getOrCreateUser({
  email,
  name,
  phone,
}: {
  email: string;
  name: string;
  phone: string;
}) {
  const normalizedEmail =
    email.trim().toLowerCase();

  const existingUser =
    await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

  if (existingUser) {
    if (!existingUser.isActive) {
      throw new Error(
        "ACCOUNT_DISABLED",
      );
    }

    const updateData: {
      name?: string;
      phone?: string;
    } = {};

    if (
      name.trim() &&
      existingUser.name !== name.trim()
    ) {
      updateData.name = name.trim();
    }

    if (
      phone.trim() &&
      existingUser.phone !== phone.trim()
    ) {
      updateData.phone = phone.trim();
    }

    if (Object.keys(updateData).length > 0) {
      return prisma.user.update({
        where: {
          id: existingUser.id,
        },
        data: updateData,
      });
    }

    return existingUser;
  }

  return prisma.user.create({
    data: {
      email: normalizedEmail,
      name: name.trim(),
      phone: phone.trim() || null,
    },
  });
}