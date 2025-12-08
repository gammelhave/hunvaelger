// lib/auth.ts
import type { NextAuthOptions } from "next-auth"
import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import prisma from "@/lib/prisma"

// Hvis du vil bruge denne direkte i route handler (valgfrit):
export const { handlers, auth } = NextAuth

// NextAuth konfiguration
export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,

  providers: [
    CredentialsProvider({
      name: "Email og kodeord",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Adgangskode", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user || !user.password) {
          return null
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isValid) {
          return null
        }

        // Det objekt der returneres her bliver lagt ind i JWT token
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role, // USER / ADMIN fra din schema.prisma
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/admin/login", // din admin-login-side
  },

  callbacks: {
    async jwt({ token, user }) {
      // Første gang (login) ligger user her – bagefter kun token
      if (user) {
        token.role = (user as any).role
      }
      return token
    },

    async session({ session, token }) {
      if (session.user) {
        // id ligger i token.sub
        ;(session.user as any).id = token.sub
        ;(session.user as any).role = token.role
      }
      return session
    },
  },
}
