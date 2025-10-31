export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  bloodGroup: string;
  address: string;
  class: string;
  rollNumber: string;
  section: string;
  admissionDate: string;
  parentName: string;
  parentContact: string;
  status: 'active' | 'inactive';
  attendance: number;
  averageMarks: number;
  rank: number;
  cgpa: number;
}

export interface Subject {
  name: string;
  marks: number;
  grade: string;
  teacher: string;
  credits: number;
  average: number;
  units?: { name: string; marks: number }[];
}
export interface Activity {
  name: string;
  role: string;
  year: string;
}

export interface Achievement {
  title: string;
  date: string;
  icon: string;
}

export const mockStudentData: Student = {
  id: 'STU001',
  name: 'John Doe',
  email: 'john.doe@school.com',
  phone: '+1 234-567-8900',
  dob: '2005-03-15',
  bloodGroup: 'A+',
  address: '123 Main St, City, State 12345',
  class: '12',
  rollNumber: '2024001',
  section: 'A',
  admissionDate: '2020-04-01',
  parentName: 'Robert Doe',
  parentContact: '+1 234-567-8901',
  status: 'active',
  attendance: 92,
  averageMarks: 85,
  rank: 5,
  cgpa: 8.5
};

export const mockSubjects: Subject[] = [
  { name: 'Mathematics', marks: 88, grade: 'A', teacher: 'Dr. Smith', credits: 4, average: 82 },
  { name: 'Physics', marks: 85, grade: 'A', teacher: 'Prof. Johnson', credits: 4, average: 78 },
  { name: 'Chemistry', marks: 82, grade: 'A-', teacher: 'Dr. Williams', credits: 4, average: 75 },
  { name: 'Computer Science', marks: 92, grade: 'A+', teacher: 'Mr. Davis', credits: 3, average: 85 },
  { name: 'English', marks: 80, grade: 'B+', teacher: 'Ms. Brown', credits: 3, average: 77 }
];

export const mockActivities: Activity[] = [
  { name: 'Science Club', role: 'President', year: '2023-2024' },
  { name: 'Basketball Team', role: 'Captain', year: '2022-2024' },
  { name: 'Debate Society', role: 'Member', year: '2021-2024' }
];

export const mockAchievements: Achievement[] = [
  { title: 'National Science Olympiad - Gold Medal', date: '2023-11-15', icon: 'Trophy' },
  { title: 'Best Student Award', date: '2023-05-20', icon: 'Award' },
  { title: 'Inter-school Basketball Championship', date: '2023-03-10', icon: 'Medal' }
];

export const mockStudents: Student[] = [
  {
    id: 'STU001',
    name: 'John Doe',
    email: 'john.doe@school.com',
    phone: '+1 234-567-8900',
    dob: '2005-03-15',
    bloodGroup: 'A+',
    address: '123 Main St, City',
    class: '12',
    rollNumber: '2024001',
    section: 'A',
    admissionDate: '2020-04-01',
    parentName: 'Robert Doe',
    parentContact: '+1 234-567-8901',
    status: 'active',
    attendance: 92,
    averageMarks: 85,
    rank: 5,
    cgpa: 8.5
  },
  {
    id: 'STU002',
    name: 'Jane Smith',
    email: 'jane.smith@school.com',
    phone: '+1 234-567-8902',
    dob: '2005-07-22',
    bloodGroup: 'B+',
    address: '456 Oak Ave, City',
    class: '12',
    rollNumber: '2024002',
    section: 'A',
    admissionDate: '2020-04-01',
    parentName: 'Michael Smith',
    parentContact: '+1 234-567-8903',
    status: 'active',
    attendance: 95,
    averageMarks: 92,
    rank: 1,
    cgpa: 9.2
  },
  {
    id: 'STU003',
    name: 'Alex Johnson',
    email: 'alex.johnson@school.com',
    phone: '+1 234-567-8904',
    dob: '2005-11-30',
    bloodGroup: 'O+',
    address: '789 Pine Rd, City',
    class: '11',
    rollNumber: '2024101',
    section: 'B',
    admissionDate: '2021-04-01',
    parentName: 'David Johnson',
    parentContact: '+1 234-567-8905',
    status: 'active',
    attendance: 88,
    averageMarks: 78,
    rank: 12,
    cgpa: 7.8
  }
];

export interface StudyMaterial {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'pdf' | 'article' | 'practice';
  subject: string;
  unit?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  rating: number;
  views: number;
  duration?: string;
  pages?: number;
  topics: string[];
  thumbnail?: string;
  isBookmarked: boolean;
}

export const mockStudyMaterials: StudyMaterial[] = [
  {
    id: '1',
    title: 'Quadratic Equations Masterclass',
    description: 'Complete guide to solving quadratic equations with real-world examples',
    type: 'video',
    subject: 'Mathematics',
    unit: 'Unit 3',
    difficulty: 'intermediate',
    rating: 4.8,
    views: 1250,
    duration: '45:30',
    topics: ['Algebra', 'Equations', 'Problem Solving'],
    isBookmarked: false
  },
  {
    id: '2',
    title: 'Organic Chemistry Reactions PDF',
    description: 'Comprehensive guide to all major organic chemistry reactions',
    type: 'pdf',
    subject: 'Chemistry',
    unit: 'Unit 2',
    difficulty: 'advanced',
    rating: 4.6,
    views: 890,
    pages: 42,
    topics: ['Organic Chemistry', 'Reactions', 'Mechanisms'],
    isBookmarked: true
  },
  {
    id: '3',
    title: 'Newton\'s Laws Practice Problems',
    description: '50+ practice problems with detailed solutions',
    type: 'practice',
    subject: 'Physics',
    unit: 'Unit 1',
    difficulty: 'intermediate',
    rating: 4.9,
    views: 2100,
    topics: ['Mechanics', 'Forces', 'Motion'],
    isBookmarked: false
  }
];

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  subjects: string[]; // subjects taught
  assignments: string[]; // e.g., ['A1', 'A2', 'B1'] where letter = section, number = batch
  status: 'active' | 'inactive';
}

export const mockTeachers: Teacher[] = [
  {
    id: 'T001',
    name: 'Dr. Smith',
    email: 'smith@school.com',
    phone: '+1 555-1000',
    subjects: ['Mathematics'],
    assignments: ['A1', 'B1'],
    status: 'active'
  },
  {
    id: 'T002',
    name: 'Prof. Johnson',
    email: 'johnson@school.com',
    phone: '+1 555-1001',
    subjects: ['Physics'],
    assignments: ['A2', 'C1'],
    status: 'active'
  }
];
