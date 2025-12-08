// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import db from "@/app/lib/db";

const authHandler = NextAuth({
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      name: "Email og kodeord",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Kodeord", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await db.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          return null;
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isValid) {
          return null;
        }

        // 👇 Nu tillader vi både USER og ADMIN at logge ind.
        // Admin-adgang styres andre steder (f.eks. i admin-layout).
        return {
          id: user.id,
          email: user.email,
          name: user.name ?? user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // Gem role på JWT-token
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token?.sub) {
        // Gem userId på session
        (session as any).userId = token.sub;
      }
      if (token?.role) {
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    // Hvis du har en separat login-side til almindelige brugere, kan du sætte den her:
    // signIn: "/login",
  },
});

export { authHandler as GET, authHandler as POST };
