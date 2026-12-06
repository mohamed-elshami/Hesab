import 'express';

export {};

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        currency: string;
        monthlyBudget: number | null;
      };
      sessionId?: string;
    }
  }
}
