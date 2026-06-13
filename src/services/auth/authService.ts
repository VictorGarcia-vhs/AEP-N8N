import { User, UserRole } from '@/types';
import { MOCK_USERS } from '@/constants/sectors';

const ROLE_KEYWORDS: Record<string, UserRole> = {
  gestor: 'gestor',
  manager: 'gestor',
  analista: 'analista',
  analyst: 'analista',
  dev: 'dev',
  developer: 'dev',
  eng: 'dev',
};

function inferRoleFromEmail(email: string): UserRole {
  const localPart = email.split('@')[0]?.toLowerCase() ?? '';

  for (const [keyword, role] of Object.entries(ROLE_KEYWORDS)) {
    if (localPart.includes(keyword)) {
      return role;
    }
  }

  return 'analista';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResult {
  success: boolean;
  user?: User;
  error?: string;
}

export async function login(credentials: LoginCredentials): Promise<LoginResult> {
  await delay(800);

  const { email, password } = credentials;
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !password) {
    return { success: false, error: 'E-mail e senha são obrigatórios.' };
  }

  const mockUser = MOCK_USERS.find(
    (u) => u.email === normalizedEmail && u.password === password,
  );

  if (mockUser) {
    return {
      success: true,
      user: {
        id: `user-${mockUser.role}`,
        email: mockUser.email,
        name: mockUser.name,
        role: mockUser.role,
      },
    };
  }

  if (password.length < 4) {
    return { success: false, error: 'Credenciais inválidas.' };
  }

  const role = inferRoleFromEmail(normalizedEmail);
  const name = normalizedEmail.split('@')[0] ?? 'Usuário';

  return {
    success: true,
    user: {
      id: `user-${Date.now()}`,
      email: normalizedEmail,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      role,
    },
  };
}

export async function logout(): Promise<void> {
  await delay(200);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
