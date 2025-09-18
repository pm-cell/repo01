import { User, SubscriptionPlanName, SubscriptionStatus, SubscriptionTier, AuthResponse, Subscription } from '../types';

const today = new Date();
const pastDate = new Date(today);
pastDate.setDate(today.getDate() - 5);
const futureDate = new Date(today);
futureDate.setDate(today.getDate() + 30);
const farFutureDate = new Date(today);
farFutureDate.setDate(today.getDate() + 365);

type MockUser = User & { password_hash: string };

// Symulacja bazy danych użytkowników
let MOCK_USERS: MockUser[] = [
  {
    id: 1,
    email: 'admin@test.pl',
    password_hash: 'admin123',
    isAdmin: true,
    subscription: { planName: null, status: SubscriptionStatus.NONE, startDate: null, expiryDate: null, tier: null },
  },
  {
    id: 2,
    email: 'user_simple@test.pl',
    password_hash: 'prosta123',
    subscription: {
      planName: SubscriptionPlanName.SIMPLE_MONTHLY,
      status: SubscriptionStatus.ACTIVE,
      startDate: today.toISOString(),
      expiryDate: futureDate.toISOString(),
      tier: SubscriptionTier.SIMPLE
    },
  },
  {
    id: 3,
    email: 'user_pro@test.pl',
    password_hash: 'pro123',
    subscription: {
      planName: SubscriptionPlanName.PROFESSIONAL_YEARLY,
      status: SubscriptionStatus.ACTIVE,
      startDate: today.toISOString(),
      expiryDate: farFutureDate.toISOString(),
      tier: SubscriptionTier.PROFESSIONAL
    },
  },
  {
    id: 4,
    email: 'user_expired@test.pl',
    password_hash: 'expired123',
    subscription: {
      planName: SubscriptionPlanName.SIMPLE_MONTHLY,
      status: SubscriptionStatus.EXPIRED,
      startDate: new Date(new Date().setDate(today.getDate() - 35)).toISOString(),
      expiryDate: pastDate.toISOString(),
      tier: SubscriptionTier.SIMPLE
    },
  },
  {
    id: 5,
    email: 'user_free@test.pl',
    password_hash: 'free123',
    subscription: {
      planName: null,
      status: SubscriptionStatus.NONE,
      startDate: null,
      expiryDate: null,
      tier: null,
    },
  },
];

const checkSubscriptionStatus = (user: MockUser): MockUser => {
    if (user.subscription.expiryDate && new Date(user.subscription.expiryDate) < new Date() && user.subscription.status === SubscriptionStatus.ACTIVE) {
        user.subscription.status = SubscriptionStatus.EXPIRED;
    }
    return user;
}

export const login = async (email: string, password_hash: string): Promise<AuthResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let foundUser = MOCK_USERS.find(
        (user) => user.email.toLowerCase() === email.toLowerCase() && user.password_hash === password_hash
      );

      if (foundUser) {
        foundUser = checkSubscriptionStatus(foundUser);
        const { password_hash, ...userToReturn } = foundUser;
        resolve({ success: true, user: userToReturn as User });
      } else {
        resolve({ success: false, error: 'Nieprawidłowy adres e-mail lub hasło.' });
      }
    }, 500);
  });
};

export const getUsers = async (): Promise<User[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const users = MOCK_USERS.map(u => checkSubscriptionStatus(u))
                                   .filter(u => !u.isAdmin)
                                   .map(({password_hash, ...user}) => user);
            resolve(users);
        }, 500);
    });
};

export const updateUser = async (updatedUser: User): Promise<User> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            MOCK_USERS = MOCK_USERS.map(u => u.id === updatedUser.id ? { ...u, ...updatedUser } : u);
            resolve(updatedUser);
        }, 300);
    });
};

export const generateNewPassword = async (userId: number): Promise<string> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const newPassword = Math.random().toString(36).slice(-8);
            MOCK_USERS = MOCK_USERS.map(u => u.id === userId ? { ...u, password_hash: newPassword } : u);
            resolve(newPassword);
        }, 300);
    });
};