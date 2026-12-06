import { prisma } from '../../config/prisma';
import { ApiError } from '../../utils/apiError';
import { PublicUser, sanitizeUser } from '../auth/auth.service';
import { UpdateProfileInput } from './user.schema';

export async function getMe(userId: string): Promise<PublicUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return sanitizeUser(user);
}

export async function updateMe(
  userId: string,
  input: UpdateProfileInput
): Promise<PublicUser> {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.currency !== undefined ? { currency: input.currency } : {}),
      ...(input.monthlyBudget !== undefined ? { monthlyBudget: input.monthlyBudget } : {}),
    },
  });

  return sanitizeUser(user);
}
