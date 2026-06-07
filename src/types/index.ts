export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  roles: string[];
  isNew: boolean;
  tokenUsage: number;
  createdAt: string;
  status: UserStatus;
  lastActive: string;
}

export interface TokenStats {
  totalTokens: number;
  usedTokens: number;
  remainingTokens: number;
}

export interface RoleModalState {
  isOpen: boolean;
  userId: string | null;
  action: 'add' | 'remove' | null;
}

export const AVAILABLE_ROLES = ['Admin', 'Editor', 'Viewer', 'Moderator', 'Analyst', 'Support', 'Developer'];

export const TOTAL_TOKENS = 100000;
