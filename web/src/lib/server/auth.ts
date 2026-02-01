import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare, hash } from "bcryptjs";
import { prisma } from "@/lib/server/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  // Credentials 로그인은 JWT 세션 전략이 필요합니다.
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      // 로그인 시 user.id를 토큰에 싣습니다.
      if (user?.id) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token?.id) {
        session.user.id = String(token.id);
      }
      return session;
    },
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "이메일", type: "email" },
        password: { label: "비밀번호", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;

        const ok = await compare(password, user.passwordHash);
        if (!ok) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
};

// 회원가입(간단): 서버 액션에서 호출용
export async function createUser(args: {
  email: string;
  password: string;
  name?: string;
}) {
  const email = args.email.trim().toLowerCase();
  const password = args.password;
  const name = args.name?.trim().slice(0, 40);

  if (!email || !password || password.length < 6) {
    throw new Error("INVALID_INPUT");
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new Error("EMAIL_EXISTS");

  const passwordHash = await hash(password, 10);
  const user = await prisma.user.create({
    data: { email, passwordHash, name: name || null },
  });
  return user;
}

