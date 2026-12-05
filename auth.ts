
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { connectDB } from "@/lib/db";
import Admin from "@/models/admin";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "Admin Login",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const parsed = z
          .object({
            email: z.string().email().max(254),
            password: z.string().min(1).max(128),
          })
          .safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        await connectDB();

        const admin = await Admin.findOne({
          accountKey: "primary",
          email: parsed.data.email.toLowerCase().trim(),
          isActive: true,
        }).select("+passwordHash");

        if (!admin) {
          return null;
        }

        const passwordMatches = await bcrypt.compare(
          parsed.data.password,
          admin.passwordHash
        );

        if (!passwordMatches) {
          return null;
        }

        admin.lastLoginAt = new Date();
        await admin.save();

        return {
          id: admin._id.toString(),
          email: admin.email,
          name: "Luna Baking Academy Admin",
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },

  pages: {
    signIn: "/admin/login",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }

      return session;
    },
  },

  secret: process.env.AUTH_SECRET,
});
