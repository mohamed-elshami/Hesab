import { User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { SESSION_TTL_MS } from '../../middlewares/authGuard';
import { ApiError } from '../../utils/apiError';
import { LoginInput, RegisterInput } from './auth.schema';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  currency: string;
  monthlyBudget: number | null;
  createdAt: string;
  updatedAt: string;
}

export function sanitizeUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    currency: user.currency,
    monthlyBudget: user.monthlyBudget !== null ? Number(user.monthlyBudget.toString()) : null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

async function createSessionAndToken(userId: string): Promise<string> {
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const session = await prisma.session.create({
    data: {
      userId,
      expiresAt,
    },
  });

  return jwt.sign({ sub: userId, sid: session.id }, env.JWT_SECRET);
}

export async function register(input: RegisterInput): Promise<{ user: PublicUser; token: string }> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw new ApiError(409, 'An account with this email already exists', [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      currency: input.currency ?? 'EGP',
      monthlyBudget: input.monthlyBudget ?? null,
    },
  });

  const token = await createSessionAndToken(user.id);

  return {
    user: sanitizeUser(user),
    token,
  };
}

export async function login(input: LoginInput): Promise<{ user: PublicUser; token: string }> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isValidPassword = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValidPassword) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = await createSessionAndToken(user.id);

  return {
    user: sanitizeUser(user),
    token,
  };
}

export async function logout(sessionId: string): Promise<void> {
  await prisma.session.deleteMany({
    where: { id: sessionId },
  });
}
