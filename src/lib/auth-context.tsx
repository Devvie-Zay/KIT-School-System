"use client";

import * as React from "react";
import type { AuthUser, HrmsRole } from "@/types/contracts";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  signInAsRole: (role: HrmsRole) => void;
  signOut: () => void;
}

const DEMO_USERS: Record<HrmsRole, AuthUser> = {
  superAdmin: {
    userId: "usr-super-01",
    fullName: "Sokha Chan",
    email: "sokha.chan@kit.edu.kh",
    roles: ["superAdmin"],
  },
  hrAdmin: {
    userId: "usr-hr-01",
    fullName: "Bopha Lim",
    email: "bopha.lim@kit.edu.kh",
    roles: ["hrAdmin"],
  },
  admin: {
    userId: "usr-adm-01",
    fullName: "Rithy Meas",
    email: "rithy.meas@kit.edu.kh",
    roles: ["admin"],
  },
  departmentHead: {
    userId: "usr-head-01",
    fullName: "Dr. Dara Pich",
    email: "dara.pich@kit.edu.kh",
    roles: ["departmentHead"],
    departmentId: "dept-se",
  },
  lecturer: {
    userId: "usr-lec-01",
    fullName: "Vanna Keo",
    email: "vanna.keo@kit.edu.kh",
    roles: ["lecturer"],
    departmentId: "dept-cs",
    employeeId: "KIT-EMP-024",
  },
  employee: {
    userId: "usr-emp-01",
    fullName: "Nita Seng",
    email: "nita.seng@kit.edu.kh",
    roles: ["employee"],
    departmentId: "dept-ops",
    employeeId: "KIT-EMP-108",
  },
  payrollOfficer: {
    userId: "usr-pay-01",
    fullName: "Kosal Phan",
    email: "kosal.phan@kit.edu.kh",
    roles: ["payrollOfficer"],
  },
};

const STORAGE_KEY = "kit_hrms_demo_role";

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    try {
      const savedRole = window.localStorage.getItem(STORAGE_KEY) as HrmsRole | null;
      if (savedRole && DEMO_USERS[savedRole]) {
        setUser(DEMO_USERS[savedRole]);
      } else {
        // Default to superAdmin in local dev so Person 2 setup screens are immediately accessible
        setUser(DEMO_USERS.superAdmin);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signInAsRole = React.useCallback((role: HrmsRole) => {
    window.localStorage.setItem(STORAGE_KEY, role);
    setUser(DEMO_USERS[role]);
  }, []);

  const signOut = React.useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, signInAsRole, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}

export const ROLE_LABELS: Record<HrmsRole, string> = {
  superAdmin: "Super Admin",
  hrAdmin: "HR Admin",
  admin: "Administrator",
  departmentHead: "Department Head",
  lecturer: "Lecturer",
  employee: "Employee",
  payrollOfficer: "Payroll / Finance",
};
