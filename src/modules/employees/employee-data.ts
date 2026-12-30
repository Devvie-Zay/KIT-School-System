import type { EmployeeDocument, EmployeeProfile } from "@/types/contracts";

export interface EmployeeDirectoryRecord extends EmployeeProfile {
  fullName: string;
  facultyName: string;
  departmentName: string;
  positionTitle: string;
  campusLocation: string;
  supervisorName?: string | null;
  ssoEmail?: string | null;
  documentsCount: number;
}

export interface UniversityUserAccount {
  userId: string;
  email: string;
  fullName: string;
  unit: string;
  accountStatus: "Active" | "Pending";
}

export const INITIAL_EMPLOYEES: EmployeeDirectoryRecord[] = [
  {
    employeeId: "KIT-EMP-101",
    linkedUserId: "usr-101",
    firstName: "Rithy",
    lastName: "Pich",
    fullName: "Dr. Rithy Pich",
    email: "rithy.pich@kit.edu.kh",
    phone: "+855 12 441 908",
    staffCategory: "academic",
    facultyId: "fac-cse",
    facultyName: "Computer Science & Engineering",
    departmentId: "dept-se",
    departmentName: "Software Engineering",
    positionId: "pos-hod-ap",
    positionTitle: "Head of Department / Assoc. Prof",
    employmentType: "Full-Time",
    supervisorId: "emp-001",
    supervisorName: "Dr. Sokha Chan",
    startDate: "2021-08-01",
    status: "Active",
    campusLocation: "Kirirom Campus · Bldg A-302",
    ssoEmail: "sso:rithy.pich@kit.edu.kh",
    emergencyContact: {
      name: "Sophea Pich",
      relationship: "Spouse",
      phone: "+855 12 882 310",
    },
    documentsCount: 3,
    createdAt: "2021-08-01T08:00:00Z",
    updatedAt: "2026-04-10T09:15:00Z",
  },
  {
    employeeId: "KIT-EMP-102",
    linkedUserId: "usr-102",
    firstName: "Malis",
    lastName: "Kem",
    fullName: "Malis Kem",
    email: "malis.kem@kit.edu.kh",
    phone: "+855 12 330 214",
    staffCategory: "administrative",
    facultyId: "fac-adm",
    facultyName: "Administrative Divisions",
    departmentId: "dept-hr",
    departmentName: "Human Resources",
    positionId: "pos-sr-hr",
    positionTitle: "Senior HR Manager",
    employmentType: "Full-Time",
    supervisorId: "emp-001",
    supervisorName: "Dr. Sokha Chan",
    startDate: "2020-03-15",
    status: "Active",
    campusLocation: "Kirirom Campus · Admin Hall 104",
    ssoEmail: "sso:malis.kem@kit.edu.kh",
    emergencyContact: {
      name: "Vanna Kem",
      relationship: "Sibling",
      phone: "+855 12 509 774",
    },
    documentsCount: 4,
    createdAt: "2020-03-15T08:00:00Z",
    updatedAt: "2026-04-12T10:30:00Z",
  },
  {
    employeeId: "KIT-EMP-103",
    linkedUserId: "usr-103",
    firstName: "Hiroshi",
    lastName: "Sato",
    fullName: "Prof. Hiroshi Sato",
    email: "hiroshi.sato@kit.edu.kh",
    phone: "+855 15 882 401",
    staffCategory: "academic",
    facultyId: "fac-cse",
    facultyName: "Computer Science & Engineering",
    departmentId: "dept-ai",
    departmentName: "AI & Data Science",
    positionId: "pos-prof-ml",
    positionTitle: "Professor of Machine Learning",
    employmentType: "Full-Time",
    supervisorId: "KIT-EMP-101",
    supervisorName: "Dr. Rithy Pich",
    startDate: "2019-09-01",
    status: "Active",
    campusLocation: "Kirirom Campus · Bldg A-410",
    ssoEmail: "sso:hiroshi.sato@kit.edu.kh",
    emergencyContact: {
      name: "Keiko Sato",
      relationship: "Spouse",
      phone: "+81 90 4821 0934",
    },
    documentsCount: 5,
    createdAt: "2019-09-01T08:00:00Z",
    updatedAt: "2026-04-08T14:20:00Z",
  },
  {
    employeeId: "KIT-EMP-104",
    linkedUserId: "usr-104",
    firstName: "Dara",
    lastName: "Heng",
    fullName: "Dara Heng",
    email: "dara.heng@kit.edu.kh",
    phone: "+855 17 512 890",
    staffCategory: "academic",
    facultyId: "fac-th",
    facultyName: "Tourism & Hospitality",
    departmentId: "dept-hm",
    departmentName: "Hospitality Management",
    positionId: "pos-sr-lec",
    positionTitle: "Senior Lecturer",
    employmentType: "Full-Time",
    supervisorId: "KIT-EMP-105",
    supervisorName: "Chanda Meas",
    startDate: "2022-01-10",
    status: "Active",
    campusLocation: "Kirirom Campus · Bldg B-205",
    ssoEmail: "sso:dara.heng@kit.edu.kh",
    emergencyContact: {
      name: "Sreyneang Heng",
      relationship: "Parent",
      phone: "+855 17 201 445",
    },
    documentsCount: 2,
    createdAt: "2022-01-10T08:00:00Z",
    updatedAt: "2026-03-29T11:10:00Z",
  },
  {
    employeeId: "KIT-EMP-105",
    linkedUserId: "usr-105",
    firstName: "Chanda",
    lastName: "Meas",
    fullName: "Chanda Meas",
    email: "chanda.meas@kit.edu.kh",
    phone: "+855 12 674 118",
    staffCategory: "academic",
    facultyId: "fac-th",
    facultyName: "Tourism & Hospitality",
    departmentId: "dept-tm",
    departmentName: "Tourism Management",
    positionId: "pos-ahod",
    positionTitle: "Acting Head of Department",
    employmentType: "Full-Time",
    supervisorId: "emp-001",
    supervisorName: "Dr. Sokha Chan",
    startDate: "2021-02-01",
    status: "Active",
    campusLocation: "Kirirom Campus · Bldg B-201",
    ssoEmail: "sso:chanda.meas@kit.edu.kh",
    emergencyContact: {
      name: "Visal Meas",
      relationship: "Spouse",
      phone: "+855 12 715 302",
    },
    documentsCount: 3,
    createdAt: "2021-02-01T08:00:00Z",
    updatedAt: "2026-04-02T16:40:00Z",
  },
  {
    employeeId: "KIT-EMP-106",
    linkedUserId: null,
    firstName: "Sreymom",
    lastName: "Chhem",
    fullName: "Sreymom Chhem",
    email: "sreymom.chhem@kit.edu.kh",
    phone: "+855 96 418 772",
    staffCategory: "academic",
    facultyId: "fac-ad",
    facultyName: "Architecture & Design",
    departmentId: "dept-ae",
    departmentName: "Architectural Engineering",
    positionId: "pos-lec",
    positionTitle: "Lecturer",
    employmentType: "Contract",
    supervisorId: "emp-001",
    supervisorName: "Dr. Sokha Chan",
    startDate: "2026-04-01",
    status: "Pending",
    campusLocation: "Kirirom Campus · Studio C-102",
    ssoEmail: null,
    emergencyContact: {
      name: "Rathana Chhem",
      relationship: "Sibling",
      phone: "+855 96 812 904",
    },
    documentsCount: 1,
    createdAt: "2026-03-20T09:00:00Z",
    updatedAt: "2026-04-01T08:30:00Z",
  },
  {
    employeeId: "KIT-EMP-107",
    linkedUserId: "usr-107",
    firstName: "Bopha",
    lastName: "Seng",
    fullName: "Bopha Seng",
    email: "bopha.seng@kit.edu.kh",
    phone: "+855 11 903 554",
    staffCategory: "administrative",
    facultyId: "fac-adm",
    facultyName: "Administrative Divisions",
    departmentId: "dept-it",
    departmentName: "IT & Infrastructure",
    positionId: "pos-sys-admin",
    positionTitle: "Systems Administrator",
    employmentType: "Full-Time",
    supervisorId: "KIT-EMP-102",
    supervisorName: "Malis Kem",
    startDate: "2022-07-18",
    status: "Active",
    campusLocation: "Kirirom Campus · Server Lab 101",
    ssoEmail: "sso:bopha.seng@kit.edu.kh",
    emergencyContact: {
      name: "Kosol Seng",
      relationship: "Parent",
      phone: "+855 11 440 821",
    },
    documentsCount: 3,
    createdAt: "2022-07-18T08:00:00Z",
    updatedAt: "2026-04-05T13:05:00Z",
  },
  {
    employeeId: "KIT-EMP-108",
    linkedUserId: "usr-108",
    firstName: "Elena",
    lastName: "Morales",
    fullName: "Dr. Elena Morales",
    email: "elena.morales@kit.edu.kh",
    phone: "+855 89 224 610",
    staffCategory: "academic",
    facultyId: "fac-cse",
    facultyName: "Computer Science & Engineering",
    departmentId: "dept-se",
    departmentName: "Software Engineering",
    positionId: "pos-visit-lec",
    positionTitle: "Visiting Lecturer",
    employmentType: "Visiting",
    supervisorId: "KIT-EMP-101",
    supervisorName: "Dr. Rithy Pich",
    startDate: "2025-10-01",
    status: "Active",
    campusLocation: "Kirirom Campus · Bldg A-308",
    ssoEmail: "sso:elena.morales@kit.edu.kh",
    emergencyContact: {
      name: "Marco Morales",
      relationship: "Spouse",
      phone: "+34 612 889 102",
    },
    documentsCount: 2,
    createdAt: "2025-10-01T08:00:00Z",
    updatedAt: "2026-03-18T10:00:00Z",
  },
  {
    employeeId: "KIT-EMP-109",
    linkedUserId: null,
    firstName: "Vicheka",
    lastName: "Sok",
    fullName: "Vicheka Sok",
    email: "vicheka.sok@kit.edu.kh",
    phone: "+855 10 743 992",
    staffCategory: "administrative",
    facultyId: "fac-adm",
    facultyName: "Administrative Divisions",
    departmentId: "dept-fin",
    departmentName: "Finance & Payroll",
    positionId: "pos-acc-spec",
    positionTitle: "Accounting Specialist",
    employmentType: "Full-Time",
    supervisorId: "KIT-EMP-102",
    supervisorName: "Malis Kem",
    startDate: "2021-05-12",
    status: "Deactivated",
    campusLocation: "Kirirom Campus · Admin Hall 202",
    ssoEmail: null,
    emergencyContact: {
      name: "Sokun Sok",
      relationship: "Sibling",
      phone: "+855 10 301 558",
    },
    documentsCount: 2,
    createdAt: "2021-05-12T08:00:00Z",
    updatedAt: "2026-02-28T17:00:00Z",
  },
  {
    employeeId: "KIT-EMP-110",
    linkedUserId: null,
    firstName: "Narin",
    lastName: "Ouk",
    fullName: "Narin Ouk",
    email: "narin.ouk@kit.edu.kh",
    phone: "+855 16 309 441",
    staffCategory: "administrative",
    facultyId: "fac-ad",
    facultyName: "Architecture & Design",
    departmentId: "dept-ae",
    departmentName: "Architectural Engineering",
    positionId: "pos-studio-tech",
    positionTitle: "Studio Technician",
    employmentType: "Part-Time",
    supervisorId: "emp-001",
    supervisorName: "Dr. Sokha Chan",
    startDate: "2020-11-02",
    status: "Archived",
    campusLocation: "Kirirom Campus · Studio C-108",
    ssoEmail: null,
    emergencyContact: {
      name: "Dany Ouk",
      relationship: "Parent",
      phone: "+855 16 920 112",
    },
    documentsCount: 2,
    createdAt: "2020-11-02T08:00:00Z",
    updatedAt: "2025-12-15T16:30:00Z",
  },
];

export const FACULTY_OPTIONS = Array.from(
  new Set(INITIAL_EMPLOYEES.map((e) => e.facultyName))
).sort();

export const DEPARTMENT_OPTIONS = Array.from(
  new Set(INITIAL_EMPLOYEES.map((e) => e.departmentName))
).sort();

export const POSITION_OPTIONS = Array.from(
  new Set(INITIAL_EMPLOYEES.map((e) => e.positionTitle))
).sort();

export const EMPLOYMENT_TYPE_OPTIONS = [
  "Full-Time",
  "Part-Time",
  "Contract",
  "Visiting",
] as const;

export const EMPLOYEE_STATUS_OPTIONS = [
  "Active",
  "Pending",
  "Deactivated",
  "Archived",
] as const;

export const RELATIONSHIP_OPTIONS = [
  "Spouse",
  "Parent",
  "Sibling",
  "Relative",
  "Other",
] as const;

export const FACULTY_DEPARTMENTS_MAP: Record<string, string[]> = {
  "Computer Science & Engineering": [
    "Software Engineering",
    "AI & Data Science",
    "Cybersecurity & Networks",
  ],
  "Tourism & Hospitality": [
    "Hospitality Management",
    "Tourism Management",
    "Culinary & Events",
  ],
  "Architecture & Design": [
    "Architectural Engineering",
    "Interior & Urban Design",
  ],
  "Administrative Divisions": [
    "Human Resources",
    "IT & Infrastructure",
    "Finance & Payroll",
    "Registrar & Admissions",
  ],
};

export const UNIVERSITY_SSO_ACCOUNTS: UniversityUserAccount[] = [
  {
    userId: "usr-101",
    email: "rithy.pich@kit.edu.kh",
    fullName: "Dr. Rithy Pich",
    unit: "Computer Science & Engineering",
    accountStatus: "Active",
  },
  {
    userId: "usr-102",
    email: "malis.kem@kit.edu.kh",
    fullName: "Malis Kem",
    unit: "Human Resources",
    accountStatus: "Active",
  },
  {
    userId: "usr-103",
    email: "hiroshi.sato@kit.edu.kh",
    fullName: "Prof. Hiroshi Sato",
    unit: "AI & Data Science",
    accountStatus: "Active",
  },
  {
    userId: "usr-104",
    email: "dara.heng@kit.edu.kh",
    fullName: "Dara Heng",
    unit: "Hospitality Management",
    accountStatus: "Active",
  },
  {
    userId: "usr-105",
    email: "chanda.meas@kit.edu.kh",
    fullName: "Chanda Meas",
    unit: "Tourism Management",
    accountStatus: "Active",
  },
  {
    userId: "usr-107",
    email: "bopha.seng@kit.edu.kh",
    fullName: "Bopha Seng",
    unit: "IT & Infrastructure",
    accountStatus: "Active",
  },
  {
    userId: "usr-108",
    email: "elena.morales@kit.edu.kh",
    fullName: "Dr. Elena Morales",
    unit: "Software Engineering",
    accountStatus: "Active",
  },
  // Available unlinked KIT University accounts
  {
    userId: "usr-111",
    email: "sreymom.chhem@kit.edu.kh",
    fullName: "Sreymom Chhem",
    unit: "Architectural Engineering",
    accountStatus: "Pending",
  },
  {
    userId: "usr-112",
    email: "vicheka.sok@kit.edu.kh",
    fullName: "Vicheka Sok",
    unit: "Finance & Payroll",
    accountStatus: "Active",
  },
  {
    userId: "usr-113",
    email: "virak.rath@kit.edu.kh",
    fullName: "Virak Rath",
    unit: "Software Engineering",
    accountStatus: "Active",
  },
  {
    userId: "usr-114",
    email: "sopheap.chann@kit.edu.kh",
    fullName: "Sopheap Chann",
    unit: "Human Resources",
    accountStatus: "Pending",
  },
];

export const INITIAL_EMPLOYEE_DOCUMENTS: Record<string, EmployeeDocument[]> = {
  "KIT-EMP-101": [
    {
      documentId: "doc-101-1",
      employeeId: "KIT-EMP-101",
      fileName: "Employment_Contract_Rithy_Pich_2024.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2024-08-01",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-101-2",
      employeeId: "KIT-EMP-101",
      fileName: "PhD_Degree_Certificate_CS.pdf",
      documentType: "Academic Qualification",
      uploadedAt: "2021-08-03",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-101-3",
      employeeId: "KIT-EMP-101",
      fileName: "National_ID_Copy_101.pdf",
      documentType: "Identity Document",
      uploadedAt: "2021-08-01",
      uploadedBy: "Dr. Sokha Chan",
    },
  ],
  "KIT-EMP-102": [
    {
      documentId: "doc-102-1",
      employeeId: "KIT-EMP-102",
      fileName: "Employment_Contract_Malis_Kem.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2020-03-15",
      uploadedBy: "Dr. Sokha Chan",
    },
    {
      documentId: "doc-102-2",
      employeeId: "KIT-EMP-102",
      fileName: "SHRM_Certification_2023.pdf",
      documentType: "Professional Certificate",
      uploadedAt: "2023-06-20",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-102-3",
      employeeId: "KIT-EMP-102",
      fileName: "NDA_HR_Data_Privacy.pdf",
      documentType: "Compliance Policy",
      uploadedAt: "2024-01-08",
      uploadedBy: "Dr. Sokha Chan",
    },
    {
      documentId: "doc-102-4",
      employeeId: "KIT-EMP-102",
      fileName: "National_ID_Copy_102.pdf",
      documentType: "Identity Document",
      uploadedAt: "2020-03-15",
      uploadedBy: "Dr. Sokha Chan",
    },
  ],
  "KIT-EMP-103": [
    {
      documentId: "doc-103-1",
      employeeId: "KIT-EMP-103",
      fileName: "Faculty_Appointment_Hiroshi_Sato.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2019-09-01",
      uploadedBy: "Dr. Sokha Chan",
    },
    {
      documentId: "doc-103-2",
      employeeId: "KIT-EMP-103",
      fileName: "PhD_Diploma_Machine_Learning.pdf",
      documentType: "Academic Qualification",
      uploadedAt: "2019-09-02",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-103-3",
      employeeId: "KIT-EMP-103",
      fileName: "Passport_Visa_Renewal_2026.pdf",
      documentType: "Identity Document",
      uploadedAt: "2026-01-12",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-103-4",
      employeeId: "KIT-EMP-103",
      fileName: "Work_Permit_Cambodia_2026.pdf",
      documentType: "Compliance Policy",
      uploadedAt: "2026-01-14",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-103-5",
      employeeId: "KIT-EMP-103",
      fileName: "Teaching_License_Higher_Ed.pdf",
      documentType: "Professional Certificate",
      uploadedAt: "2022-05-19",
      uploadedBy: "Dr. Rithy Pich",
    },
  ],
  "KIT-EMP-104": [
    {
      documentId: "doc-104-1",
      employeeId: "KIT-EMP-104",
      fileName: "Employment_Contract_Dara_Heng.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2022-01-10",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-104-2",
      employeeId: "KIT-EMP-104",
      fileName: "Masters_Hospitality_Mgmt.pdf",
      documentType: "Academic Qualification",
      uploadedAt: "2022-01-11",
      uploadedBy: "Malis Kem",
    },
  ],
  "KIT-EMP-105": [
    {
      documentId: "doc-105-1",
      employeeId: "KIT-EMP-105",
      fileName: "Employment_Contract_Chanda_Meas.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2021-02-01",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-105-2",
      employeeId: "KIT-EMP-105",
      fileName: "Acting_HOD_Appointment_Letter.pdf",
      documentType: "Promotion Letter",
      uploadedAt: "2025-07-01",
      uploadedBy: "Dr. Sokha Chan",
    },
    {
      documentId: "doc-105-3",
      employeeId: "KIT-EMP-105",
      fileName: "National_ID_Copy_105.pdf",
      documentType: "Identity Document",
      uploadedAt: "2021-02-02",
      uploadedBy: "Malis Kem",
    },
  ],
  "KIT-EMP-106": [
    {
      documentId: "doc-106-1",
      employeeId: "KIT-EMP-106",
      fileName: "Signed_Offer_Letter_Sreymom_Chhem.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2026-03-22",
      uploadedBy: "Malis Kem",
    },
  ],
  "KIT-EMP-107": [
    {
      documentId: "doc-107-1",
      employeeId: "KIT-EMP-107",
      fileName: "Employment_Contract_Bopha_Seng.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2022-07-18",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-107-2",
      employeeId: "KIT-EMP-107",
      fileName: "Linux_Admin_Certification.pdf",
      documentType: "Professional Certificate",
      uploadedAt: "2024-04-09",
      uploadedBy: "Bopha Seng",
    },
    {
      documentId: "doc-107-3",
      employeeId: "KIT-EMP-107",
      fileName: "IT_Security_Confidentiality_NDA.pdf",
      documentType: "Compliance Policy",
      uploadedAt: "2022-07-18",
      uploadedBy: "Dr. Sokha Chan",
    },
  ],
  "KIT-EMP-108": [
    {
      documentId: "doc-108-1",
      employeeId: "KIT-EMP-108",
      fileName: "Visiting_Lecturer_Agreement_2025.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2025-10-01",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-108-2",
      employeeId: "KIT-EMP-108",
      fileName: "Passport_Copy_Elena_Morales.pdf",
      documentType: "Identity Document",
      uploadedAt: "2025-10-01",
      uploadedBy: "Malis Kem",
    },
  ],
  "KIT-EMP-109": [
    {
      documentId: "doc-109-1",
      employeeId: "KIT-EMP-109",
      fileName: "Employment_Contract_Vicheka_Sok.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2021-05-12",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-109-2",
      employeeId: "KIT-EMP-109",
      fileName: "Deactivation_Clearance_Memo_2026.pdf",
      documentType: "Offboarding Record",
      uploadedAt: "2026-02-28",
      uploadedBy: "Malis Kem",
    },
  ],
  "KIT-EMP-110": [
    {
      documentId: "doc-110-1",
      employeeId: "KIT-EMP-110",
      fileName: "Part_Time_Contract_Narin_Ouk.pdf",
      documentType: "Employment Contract",
      uploadedAt: "2020-11-02",
      uploadedBy: "Malis Kem",
    },
    {
      documentId: "doc-110-2",
      employeeId: "KIT-EMP-110",
      fileName: "Archive_Summary_Narin_Ouk_2025.pdf",
      documentType: "Offboarding Record",
      uploadedAt: "2025-12-15",
      uploadedBy: "Dr. Sokha Chan",
    },
  ],
};

export function getNextEmployeeId(employees: EmployeeDirectoryRecord[]): string {
  let maxNumber = 110;
  for (const emp of employees) {
    const match = emp.employeeId.match(/^KIT-EMP-(\d+)$/i);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (Number.isFinite(num) && num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return `KIT-EMP-${maxNumber + 1}`;
}

export function getEmployeeInitials(name: string): string {
  return name
    .replace(/^(Dr\.|Prof\.)\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
