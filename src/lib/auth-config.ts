// Lightweight auth config for middleware (no DB adapter to avoid Edge runtime issues)
import type { NextAuthConfig } from 'next-auth';

export const authConfig: NextAuthConfig = {
  providers: [],
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/en/auth/login',
  },
  trustHost: true,
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.sub!;
      }
      return session;
    },
  },
};
