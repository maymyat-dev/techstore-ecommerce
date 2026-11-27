import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import Credentials from "next-auth/providers/credentials";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import Stripe from "stripe";

import { db } from "@/server";
import { accounts, users } from "./schema";
import { loginSchema } from "@/types/login-schema";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db) as any,
  secret: process.env.AUTH_SECRET,
  trustHost: true,

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user, trigger }) {
      if (!token.sub) {
        return token;
      }

      // Fetch latest user data on sign-in or session update
      if (user || trigger === "update") {
        const existingUser = await db.query.users.findFirst({
          where: eq(users.id, token.sub),
          columns: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            isTwoFactorEnabled: true,
          },
        });

        if (!existingUser) {
          return null;
        }

        const existingAccount = await db.query.accounts.findFirst({
          where: eq(accounts.userId, existingUser.id),
          columns: {
            userId: true,
          },
        });

        token.name = existingUser.name;
        token.email = existingUser.email;
        token.image = existingUser.image;
        token.role = existingUser.role;
        token.isTwoFactorEnabled = existingUser.isTwoFactorEnabled ?? false;
        token.isOauth = Boolean(existingAccount);
      }

      return token;
    },

    async session({ session, token }) {
      if (!session.user || !token.sub) {
        return session;
      }

      session.user.id = token.sub;
      session.user.name = token.name;
      session.user.email = token.email ?? "";

      session.user.image = typeof token.image === "string" ? token.image : "";

      session.user.role = token.role as string;
      session.user.isTwoFactorEnabled = token.isTwoFactorEnabled === true;
      session.user.isOauth = token.isOauth === true;

      return session;
    },
  },

  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),

    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),

    Credentials({
      authorize: async (credentials) => {
        const validatedData = loginSchema.safeParse(credentials);

        if (!validatedData.success) {
          return null;
        }

        const { email, password } = validatedData.data;

        const user = await db.query.users.findFirst({
          where: eq(users.email, email),
        });

        if (!user?.password) {
          return null;
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
  ],

  events: {
    createUser: async ({ user }) => {
      if (!user.id || !user.email) {
        return;
      }

      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
        apiVersion: "2026-02-25.clover",
      });

      const customer = await stripe.customers.create(
        {
          email: user.email,
          name: user.name ?? undefined,
        },
        {
          idempotencyKey: `customer-${user.id}`,
        },
      );

      await db
        .update(users)
        .set({ customerID: customer.id })
        .where(eq(users.id, user.id));
    },
  },
});
