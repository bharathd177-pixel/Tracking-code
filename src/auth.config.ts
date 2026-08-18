import type { NextAuthConfig } from "next-auth";

/**
 * Edge/proxy-safe Auth.js config (no Prisma, no bcrypt).
 * Swap the credentials provider in `src/auth.ts` for SSO/LDAP later;
 * this file and the UI can stay as-is.
 */
export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnLogin = nextUrl.pathname.startsWith("/login");

      if (isOnLogin) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/", nextUrl));
        }
        return true;
      }

      return isLoggedIn;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : (token.sub ?? "");
        session.user.role = typeof token.role === "string" ? token.role : "user";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
