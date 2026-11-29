// Client-facing shapes from the current backend response schemas.
export interface ProfileUser {
  id: string
  full_name: string
  email: string
  role: 'student' | 'mentor' | 'admin'
  created_at: string
}

export interface CourseProgress {
  completed: number
  total: number
  percent: number
}

export interface CatalogCourse {
  id: string
  title: string
  description: string
  price_kopecks: number
  cover: { url: string; url_expires_at: string } | null
  mentor: { id: string; full_name: string; bio: string | null; avatar: { url: string; url_expires_at: string } | null }
  modules_count: number
  final_case_duration_minutes: number
  has_access: boolean
}

export interface MyCourse extends CatalogCourse {
  progress: CourseProgress
  continue_module_id: string | null
}

export interface CourseModule {
  id: string
  position: number
  title: string
  description: string
  has_video: boolean
  status: 'not_started' | 'draft' | 'under_review' | 'completed'
}

export interface AuthSession {
  access_token: string
  token_type: 'bearer'
  expires_at: string
  user: ProfileUser
}

export interface PasswordResetRequest {
  email: string
  expires_at: string
  resend_available_at: string
}

export interface CatalogCourseDetail extends CatalogCourse {
  program: string
  format: string
  modules: Omit<CourseModule, 'status'>[]
}

export interface CourseOverview extends MyCourse {
  modules: CourseModule[]
}

export interface FileLink {
  file_key: string
  file_name: string
  content_type: string
  size: number
  url: string
  url_expires_at: string
}

export interface SubmissionFile extends FileLink {
  id: string
}

export interface ModuleSubmission {
  status: CourseModule['status']
  is_editable: boolean
  files: SubmissionFile[]
  review: { grade: number; comment: string; files: FileLink[] } | null
}

export interface ModuleDetails {
  id: string
  course_id: string
  course_title: string
  position: number
  title: string
  description: string
  assignment_text: string
  video: FileLink | null
  materials: { id: string; title: string; file: FileLink }[]
  submission: ModuleSubmission
}

export interface UploadConfig {
  max_upload_bytes: number
  allowed_extensions: string[]
}

export type PaymentMethod = 'card' | 'sbp' | 'tpay'

export interface Cart {
  items: CatalogCourse[]
  subtotal_kopecks: number
  discount_kopecks: number
  total_kopecks: number
  payment_required: boolean
  promo: { code: string; unavailable_reason: string | null } | null
}

export interface Order {
  id: string
  status: 'paid'
  items: { course_id: string; course_title: string; price_kopecks: number }[]
}

export interface TeamMember {
  id: string
  full_name: string
  is_me: boolean
  is_creator: boolean
  joined_at: string
}

export interface ProfileTeam {
  id: string
  name: string
  invite_code: string
  members: TeamMember[]
  max_members: number
  is_full: boolean
  created_at: string
}

export interface MyTeam {
  team: ProfileTeam | null
  can_create: boolean
  can_join: boolean
  max_members: number
}

export interface ProfileCertificate {
  id: string
  number: string
  full_name: string
  course_id: string
  course_title: string
  issued_at: string
  issued_on: string
  verify_url: string
}

export const TEAM_MAX_MEMBERS = 4
export const TEAM_INVITE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const TEAM_INVITE_CODE_LENGTH = 8

export function normalizeInviteCode(value: string): string {
  return value.toUpperCase().replace(/[\s-]/g, '')
}

export function isValidInviteCode(value: string): boolean {
  const code = normalizeInviteCode(value)
  return code.length === TEAM_INVITE_CODE_LENGTH && [...code].every(char => TEAM_INVITE_ALPHABET.includes(char))
}
