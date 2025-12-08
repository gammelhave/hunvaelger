import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

/**
 * Kræver at brugeren er logget ind
 * Redirecter til /login hvis ikke
 */
export async function requireUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    redirect("/login")
  }
  return session
}

/**
 * Kræver at brugeren er ADMIN
 * Redirecter til /admin/login hvis ikke
 */
export async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    redirect("/admin/login")
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true }
  })

  if (user?.role !== "ADMIN") {
    redirect("/admin/login")
  }

  return session
}

/**
 * Kræver at brugeren har en profil
 * Redirecter til /min-profil (opret) hvis ikke
 */
export async function requireProfile() {
  const session = await requireUser()

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true }
  })

  if (!profile) {
    redirect("/min-profil")
  }

  return profile
}
