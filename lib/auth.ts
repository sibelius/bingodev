import { getServerSession, type NextAuthOptions } from 'next-auth';
import TwitterProvider from 'next-auth/providers/twitter';

export const loginEnabled = Boolean(process.env.X_CLIENT_ID && process.env.X_CLIENT_SECRET && process.env.NEXTAUTH_SECRET);

export const authOptions: NextAuthOptions = {
  // X access tokens last two hours. Without offline.access there is no refresh token to keep, so the session ends with it.
  session: { strategy: 'jwt', maxAge: 2 * 60 * 60 },
  providers: [
    TwitterProvider({
      clientId: process.env.X_CLIENT_ID ?? '',
      clientSecret: process.env.X_CLIENT_SECRET ?? '',
      version: '2.0',
      authorization: { url: 'https://x.com/i/oauth2/authorize', params: { scope: 'tweet.read users.read tweet.write media.write' } },
    }),
  ],
  callbacks: {
    jwt({ token, account, profile }) {
      if (account) {
        token.username = (profile as { data?: { username?: string } } | undefined)?.data?.username;
        token.accessToken = account.access_token; // stays in the encrypted, httpOnly cookie
        token.expiresAt = account.expires_at;
      }
      return token;
    },
    session({ session, token }) {
      session.username = token.username; // the access token is never sent to the browser's code
      return session;
    },
  },
};

export async function currentUser() {
  if (!loginEnabled) return null;
  return (await getServerSession(authOptions))?.username ?? null;
}
