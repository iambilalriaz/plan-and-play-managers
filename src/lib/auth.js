import GoogleProvider from "next-auth/providers/google";
import { connectDB } from "@/lib/db";
import Manager from "@/models/Manager";
import Subscription from "@/models/Subscription";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    // Auto-create Manager + free trial on first Google sign-in
    async signIn({ user, account }) {
      await connectDB();
      let manager = await Manager.findOne({
        googleId: account.providerAccountId,
      });

      if (!manager) {
        manager = await Manager.create({
          name: user.name,
          email: user.email,
          googleId: account.providerAccountId,
          image: user.image,
        });

        // Create 30-day free trial subscription
        const now = new Date();
        const endDate = new Date(now);
        endDate.setDate(endDate.getDate() + 30);

        await Subscription.create({
          managerId: manager._id,
          plan: "trial",
          startDate: now,
          endDate,
          status: "active",
          amount: 0,
        });
      }

      return true;
    },

    // Attach manager data to JWT token
    async jwt({ token, account, trigger }) {
      if (account || trigger === "update") {
        await connectDB();
        const manager = await Manager.findOne(
          account
            ? { googleId: account.providerAccountId }
            : { email: token.email }
        );

        if (manager) {
          token.managerId = manager._id.toString();
          token.onboarded = manager.onboarded;
          token.arenaId = manager.arenaId?.toString() || null;
        }
      }
      return token;
    },

    // Expose manager data on session.user
    async session({ session, token }) {
      session.user.managerId = token.managerId;
      session.user.onboarded = token.onboarded;
      session.user.arenaId = token.arenaId;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
};
