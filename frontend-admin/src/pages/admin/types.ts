export type Admission = {
  admissionId: string;
  courses: string[];
  courseDuration: string;
  totalFee: number;
  totalPaidFee: number;
  pendingFee: number;
  feesStatus: "Clear" | "Pending" | "Partial";
  feesInstallment: number;
  payments: {
    id?: string;
    amount: number;
    paymentMethod: string;
    utrNumber?: string;
    date: string;
  }[];
  certificates: Certificate[];
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
};

export type Student = {
  id: string;
  name: string;
  password?: string;
  email?: string;
  phone?: string;
  course?: string | string[];
  duration?: string;
  totalFees?: string | number;
  paidFees?: string | number;
  pendingFees?: string | number;
  feesInstallment?: string | number;
  feesStatus: "Clear" | "Pending" | "Partial";
  feeType?: "Online" | "Cash";
  utrNumber?: string;
  address?: string;
  startDate?: string;
  referredByName?: string;
  referredByPhone?: string;
  referredByEmail?: string;
  referredAmount?: string | number;
  endDate?: string;
  certificates: Certificate[];
  fee?: {
    id?: string;
    amount: string | number;
    utr_Number?: string;
    utrNumber?: string;
    date: string;
    payment_method?: string;
    paymentMethod?: string;
  }[];
  admissions: Admission[];
  completed_modules?: string[];
  profile_photo?: string;
  is_paused?: boolean;
  paused_at?: string | null;
  pause_reason?: string;
};

export type Certificate = {
  id: string;
  url: string;
  date: string;
  courseName: string;
  name?: string;
  certificatePath?: string;
  issuedAt?: string;
};

export type Inquiry = {
  id: string;
  name: string;
  phone: string;
  course: string;
  date: string;
  message?: string;
  status: "New" | "Contacted" | "Closed";
};

export type Teacher = {
  id: string;
  name: string;
  image?: string;
  subject: string;
  email: string;
  phone: string;
  address: string;
};

export type FollowupHistoryItem = {
  _id?: string;
  date: string;
  conversation: string;
  status: string;
  next_followup_date?: string | null;
  demo_date?: string | null;
  call_outcome?: string;
  taken_by?: string;
  next_followup_by?: string;
  followup_round?: string;
};

export type StudentLead = {
  _id: string;
  lead_ID: string;
  student_name: string;
  address?: string;
  phone: string;
  school_name?: string;
  current_education?: string;

  is_from_workshop: boolean;
  workshop_school_name?: string;
  workshop_date?: string | null;
  source_other?: string;

  demo_class_taken: boolean;
  demo_date?: string | null;
  interested_course?: string;
  interest_level?: "High" | "Medium" | "Low" | "Not Interested" | "";
  problems_faced?: string;
  remarks?: string;

  conversation_notes?: string;
  call_outcome?: "Connected" | "Yes for Demo" | "Demo Completed" | "Told Later" | "No" | "Not Connected" | "";
  status: "New Inquiry" | "In Follow-up" | "Demo Scheduled" | "Demo Completed" | "Converted" | "Lost";
  next_followup_date?: string | null;
  next_followup_by?: string;
  followup_round?: string;
  followup_taken_by?: string;
  followup_history?: FollowupHistoryItem[];

  created_at: string;
  updated_at?: string;
};

export type StudentLeadStats = {
  totalLeads: number;
  newInquiries: number;
  inFollowUp: number;
  converted: number;
  lostLeads: number;
  totalCalls?: number;
  totalConnected?: number;
  totalNotConnected?: number;
  yesForDemo?: number;
  noLeads?: number;
  toldLater?: number;
};

export type BatchStatus = "Upcoming" | "Running" | "Completed";
export type BatchMode = "Online" | "Offline";

export type BatchStudent = {
  _id?: string;
  student_id: string;
  student_name: string;
  phone?: string;
  email?: string;
  profile_photo?: string;
  course_enrolled?: string;
  completed_modules?: string[];
  joining_date?: string | null;
  enrolled_at?: string;
  status?: "Active" | "Completed" | "Dropped";
};

export type BatchModuleStatus = "Pending" | "Upcoming" | "Running" | "Completed";

export type BatchModule = {
  _id?: string;
  module_name: string;
  status: BatchModuleStatus;
  trainer_name: string;
  start_date?: string | null;
  end_date?: string | null;
  manual_status_override?: boolean;
};

export type Batch = {
  _id: string;
  batch_id: string;
  batch_name: string;
  course_name: string;
  mode: BatchMode;
  status: BatchStatus;
  timing?: string;
  days?: string;
  start_date?: string | null;
  end_date?: string | null;
  trainer_name?: string;
  current_module?: string;
  current_module_status?: "Running" | "Upcoming" | "Completed" | "";
  modules?: BatchModule[];
  location_or_link?: string;
  max_students?: number;
  students: BatchStudent[];
  description?: string;
  created_at: string;
  updated_at?: string;
};

export type BatchStats = {
  totalBatches: number;
  runningBatches: number;
  upcomingBatches: number;
  completedBatches: number;
  onlineBatches: number;
  offlineBatches: number;
  totalStudentsInBatches: number;
};

export type Trainer = {
  _id: string;
  techer_name: string;
  techer_ID: string;
  course_name: string;
  phone: string;
  email: string;
  address: string;
  profile_pic?: string;
  plain_password?: string;
  is_active?: boolean;
  created_at: string;
  updated_at?: string;
};

export type BlogPostItem = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  featured: boolean;
  img: string;
  content: string;
  keywords: string[];
  is_published: boolean;
  author_name?: string;
  author_email?: string;
  created_at: string;
  updated_at?: string;
};


