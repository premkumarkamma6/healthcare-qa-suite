export interface TestUser {
  username: string;
  password: string;
  role: 'admin' | 'clinician' | 'nurse' | 'billing';
  displayName: string;
}

export const TEST_USERS: Record<string, TestUser> = {
  admin: {
    username: 'admin@healthcorp.test',
    password: 'Admin$ecure123!',
    role: 'admin',
    displayName: 'System Administrator',
  },
  clinician: {
    username: 'dr.smith@healthcorp.test',
    password: 'Clinic!an456#',
    role: 'clinician',
    displayName: 'Dr. Jane Smith',
  },
  nurse: {
    username: 'nurse.jones@healthcorp.test',
    password: 'Nurs3$ecure789!',
    role: 'nurse',
    displayName: 'Nurse Bob Jones',
  },
  billing: {
    username: 'billing@healthcorp.test',
    password: 'B!lling$ecure321',
    role: 'billing',
    displayName: 'Billing User',
  },
  invalidUser: {
    username: 'hacker@evil.test',
    password: 'wrong-password',
    role: 'clinician',
    displayName: 'Invalid User',
  },
};

export const LOCKED_USER: TestUser = {
  username: 'locked@healthcorp.test',
  password: 'AnyPass123!',
  role: 'clinician',
  displayName: 'Locked Account',
};
