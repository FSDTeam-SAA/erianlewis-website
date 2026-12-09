import type { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL

// Landlords, agencies and agents never sign in (client decision, Dec 8). The API
// refuses them too; this keeps an old owner session from looking signed in here.
const OWNER_ROLES = ["LANDLORD", "AGENCY", "AGENT"]
const OWNER_LOGIN_MESSAGE =
  "Landlord, agency and agent accounts cannot sign in. The Alora team manages these profiles. Please contact us if you need help."

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        accessToken: { label: "Access Token", type: "text" },
        refreshToken: { label: "Refresh Token", type: "text" },
      },
      async authorize(credentials) {
        if (credentials?.accessToken) {
          try {
            const [, payload] = credentials.accessToken.split(".")
            const decoded = JSON.parse(
              Buffer.from(payload, "base64url").toString("utf8"),
            ) as { _id?: string; role?: string }
            if (decoded.role && OWNER_ROLES.includes(decoded.role)) {
              throw new Error(OWNER_LOGIN_MESSAGE)
            }

            return {
              id: decoded._id || credentials.email || "google-user",
              name: credentials.email || "Google User",
              email: credentials.email || "",
              role: decoded.role || "USER",
              profileImage: "",
              accessToken: credentials.accessToken,
              refreshToken: credentials.refreshToken || "",
            }
          } catch (error) {
            if (error instanceof Error && error.message === OWNER_LOGIN_MESSAGE) throw error
            throw new Error("Unable to sign in with Google")
          }
        }

        if (!apiBaseUrl || !credentials?.email || !credentials.password) {
          return null
        }

        const response = await fetch(`${apiBaseUrl}/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: credentials.email,
            password: credentials.password,
          }),
        })

        const payload = await response.json()
        if (!response.ok || !payload?.status || !payload?.data?.user) {
          throw new Error(payload?.message || "Unable to sign in")
        }

        const { user, accessToken, refreshToken } = payload.data
        return {
          id: user._id,
          name: [user.firstName, user.lastName].filter(Boolean).join(" "),
          email: user.email,
          role: user.role,
          profileImage: user.profileImage,
          accessToken,
          refreshToken,
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/sign-in",
  },
  callbacks: {
    async jwt({ token, user }) {
      // A session from before owner login was removed: drop its API tokens.
      if (typeof token.role === "string" && OWNER_ROLES.includes(token.role)) {
        return { ...token, role: undefined, accessToken: undefined, refreshToken: undefined }
      }
      if (user) {
        token.role = user.role
        token.accessToken = user.accessToken
        token.refreshToken = user.refreshToken
        token.picture = user.profileImage || null
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string
        session.user.accessToken = token.accessToken as string
        session.user.refreshToken = token.refreshToken as string
        session.user.image =
          typeof token.picture === "string" ? token.picture : null
      }
      return session
    },
  },
}
