// lib/guards.ts
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"

// ✅ PAGE-GUARDS (må redirecte)
export async function requireAdmin() {
  const cookieStore = await cookies()
  const session = cookieStore.get("hv_admin_session")?.value

  if (!session) redirect("/admin/login")

  const user = await prisma.user.findUnique({
    where: { id: session },
    select: { role: true },
  })

  if (!user || user.role !== "ADMIN") redirect("/admin/login")

  return user
}

export async function requireProfile() {
  const cookieStore = await cookies()
  const userId = cookieStore.get("hv_user_session")?.value

  if (!userId) redirect("/tilmeld")

  const profile = await prisma.profile.findFirst({
    where: { userId },
    select: { id: true },
  })

  if (!profile) redirect("/tilmeld")

  return profile
}

// ✅ API-GUARDS (MÅ IKKE redirecte)
export async function requireProfileApi() {
  const cookieStore = await cookies()
  const userId = cookieStore.get("hv_user_session")?.value

  if (!userId) {
    return null
  }

  const profile = await prisma.profile.findFirst({
    where: { userId },
  })

  return profile
}
