// Simple auth stub - real auth flow can be added later
// For MVP, user state is managed client-side via localStorage
// In production, swap in NextAuth properly

export interface AuthUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  // No real auth yet - return null
  return null;
}
