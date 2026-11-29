import { isValidInviteCode, normalizeInviteCode, TEAM_INVITE_ALPHABET, TEAM_INVITE_CODE_LENGTH, TEAM_MAX_MEMBERS, type CatalogCourse, type CourseModule, type MyCourse, type ProfileCertificate, type ProfileTeam, type ProfileUser } from './contracts'

const demoCourse: MyCourse = {
  id: '00000000-0000-4000-8000-000000000010', title: 'Подготовка к IT‑соревнованиям',
  description: 'Разберите кейс и подготовьтесь к защите.', price_kopecks: 169000, cover: null,
  mentor: { id: '00000000-0000-4000-8000-000000000011', full_name: 'Степан Шурин', bio: null, avatar: null },
  modules_count: 4, final_case_duration_minutes: 60, has_access: true,
  progress: { completed: 0, total: 4, percent: 0 }, continue_module_id: '00000000-0000-4000-8000-000000000012',
}
const lockedDemoCourse: CatalogCourse = {
  id: '00000000-0000-4000-8000-000000000017', title: 'Питч и защита проекта',
  description: 'Соберите презентацию, уложитесь в регламент и подготовьте ответы на вопросы жюри.',
  price_kopecks: demoCourse.price_kopecks, cover: null, mentor: demoCourse.mentor,
  modules_count: 0, final_case_duration_minutes: 0, has_access: false,
}
const homeworkExtensions = ['pdf', 'docx', 'xlsx', 'pptx', 'zip', 'png', 'jpg', 'jpeg']
export const homeworkFileAccept = homeworkExtensions.map(extension => '.' + extension).join(',')
export const homeworkFileLimit = 10
const homeworkFileMaxBytes = 50 * 1024 * 1024

export interface DemoCourseModule extends CourseModule {
  assignment_text: string
  // Homework deadlines and bundled assets are local to this preview.
  local_deadline_at?: string
  local_material: { title: string; file_name: string; url: string }
}

const demoModules: DemoCourseModule[] = [
  {
    id: '00000000-0000-4000-8000-000000000013', position: 1, title: 'Разбор задачи',
    description: 'Разберём, как читать условия кейса, выделять требования и понимать, по каким критериям жюри будет оценивать решение.',
    has_video: false, status: 'not_started',
    local_material: {
      title: 'Чек-лист разбора кейса',
      file_name: 'case-checklist.rtf',
      url: asset('../../assets/materials/case-checklist.rtf'),
    },
    assignment_text: 'Возьмите любой кейс и кратко опишите задачу, ограничения и критерии оценки. Выпишите вопросы, которые стоит задать организаторам.',
  },
  {
    id: '00000000-0000-4000-8000-000000000012', position: 2, title: 'Исследование проблемы',
    description: 'Сформулируем, с какой трудностью сталкивается пользователь, и разберём, как проверить свои предположения.',
    has_video: false, status: 'not_started',
    local_material: {
      title: 'Вопросы для интервью',
      file_name: 'interview-guide.rtf',
      url: asset('../../assets/materials/interview-guide.rtf'),
    },
    assignment_text: 'Опишите проблему для одной группы пользователей и подготовьте пять открытых вопросов, чтобы проверить, насколько она для них важна.',
  },
  {
    id: '00000000-0000-4000-8000-000000000014', position: 3, title: 'Выбор идеи',
    description: 'Сравним варианты решения по пользе для аудитории и сложности реализации. Разберём, как обосновать выбор перед командой и жюри.',
    has_video: false, status: 'not_started',
    local_material: {
      title: 'Критерии сравнения идей',
      file_name: 'idea-comparison.rtf',
      url: asset('../../assets/materials/idea-comparison.rtf'),
    },
    assignment_text: 'Предложите три идеи для своего кейса. Сравните их по пользе, трудозатратам и рискам, затем объясните выбор одной из них.',
  },
  {
    id: '00000000-0000-4000-8000-000000000015', position: 4, title: 'Презентация и защита',
    description: 'Соберём выступление, в котором жюри сможет проследить ход мысли команды от проблемы до решения и его проверки.',
    has_video: false, status: 'not_started',
    local_material: {
      title: 'План выступления',
      file_name: 'presentation-plan.rtf',
      url: asset('../../assets/materials/presentation-plan.rtf'),
    },
    assignment_text: 'Набросайте план презентации, проговорите выступление с таймером и подготовьте ответы на три вероятных вопроса жюри.',
  },
]

// All data lives in memory for the current demo session; no network or device storage.
export class DemoProfileService {
  user: ProfileUser | null = null
  team: ProfileTeam | null = null
  private credentials: { email: string; password: string; user: ProfileUser } | null = null
  private readonly homeworkByModule = new Map<string, File[]>()
  // Local-only demo switch. This does not represent a backend field or a purchase.
  examplesEnabled = false

  catalog(): CatalogCourse[] {
    const { progress: _progress, continue_module_id: _continueModuleId, ...course } = demoCourse
    return [{ ...course, has_access: Boolean(this.user) }, lockedDemoCourse]
  }

  courses(): MyCourse[] { return this.user ? [demoCourse] : [] }
  modules(courseId: string): DemoCourseModule[] { return this.user && courseId === demoCourse.id ? demoModules : [] }

  homeworkFiles(moduleId: string): readonly File[] {
    return this.user ? this.homeworkByModule.get(moduleId) ?? [] : []
  }

  attachHomeworkFiles(moduleId: string, picked: readonly File[]): void {
    if (!this.user) return
    const attached = this.homeworkFiles(moduleId)
    if (attached.length + picked.length > homeworkFileLimit) {
      throw new Error('К работе можно прикрепить до 10 файлов.')
    }
    for (const file of picked) {
      const extension = file.name.match(/\.([^.]+)$/)?.[1].toLowerCase() ?? ''
      if (!homeworkExtensions.includes(extension)) throw new Error(`Неподдерживаемый формат: ${file.name}.`)
      if (file.size === 0 || file.size > homeworkFileMaxBytes) throw new Error(`Файл «${file.name}» должен быть больше 0 байт и не больше 50 МБ.`)
    }
    this.homeworkByModule.set(moduleId, [...attached, ...picked])
  }

  removeHomeworkFile(moduleId: string, file: File): void {
    if (!this.user) return
    this.homeworkByModule.set(moduleId, this.homeworkFiles(moduleId).filter(attached => attached !== file))
  }

  certificates(): ProfileCertificate[] {
    if (!this.examplesEnabled || !this.user) return []
    return [{ id: '00000000-0000-4000-8000-000000000016', number: 'DEMO123456', full_name: this.user.full_name,
      course_id: demoCourse.id, course_title: demoCourse.title, issued_at: '2026-11-29T10:00:00Z', issued_on: '2026-11-29',
      verify_url: '' }]
  }

  register(fullName: string, email: string, password: string): void {
    const name = fullName.trim().replace(/\s+/g, ' ')
    if (!name || name.length > 100) throw new Error('Укажите имя и фамилию, до 100 символов.')
    const normalized = this.email(email)
    this.password(password)
    if (this.credentials?.email === normalized) throw new Error('Эта почта уже зарегистрирована. Войдите или восстановите пароль.')
    const user: ProfileUser = { id: '00000000-0000-4000-8000-000000000001', full_name: name, email: normalized, role: 'student', created_at: new Date().toISOString() }
    this.credentials = { email: normalized, password, user }
    this.user = user
    this.team = null
    this.homeworkByModule.clear()
  }

  login(email: string, password: string): void {
    const normalized = this.email(email)
    if (!this.credentials || this.credentials.email !== normalized || this.credentials.password !== password) throw new Error('Неверная почта или пароль.')
    this.user = this.credentials.user
  }

  logout(): void { this.user = null }

  requestReset(_email: string): void {
    // Local preview only. The API adapter must request a real reset code.
  }

  resetPassword(email: string, _code: string, password: string): boolean {
    this.password(password)
    if (!this.credentials || this.credentials.email !== email.trim().toLowerCase()) return false
    this.credentials.password = password
    this.user = this.credentials.user
    return true
  }

  createTeam(name: string): void {
    const normalized = name.trim().replace(/\s+/g, ' ')
    if (!this.user || this.team) throw new Error('Создать команду сейчас нельзя.')
    if (!normalized || normalized.length > 60) throw new Error('Введите название команды, до 60 символов.')
    const createdAt = new Date().toISOString()
    const inviteCode = Array.from({ length: TEAM_INVITE_CODE_LENGTH }, () =>
      TEAM_INVITE_ALPHABET[Math.floor(Math.random() * TEAM_INVITE_ALPHABET.length)]).join('')
    this.team = {
      id: '00000000-0000-4000-8000-000000000002',
      name: normalized,
      invite_code: inviteCode,
      members: [{ id: this.user.id, full_name: this.user.full_name, is_me: true, is_creator: true, joined_at: createdAt }],
      max_members: TEAM_MAX_MEMBERS,
      is_full: false,
      created_at: createdAt,
    }
  }

  joinTeam(code: string): void {
    if (!this.user || this.team) throw new Error('Вступить в команду сейчас нельзя.')
    if (!isValidInviteCode(code)) throw new Error('Код должен содержать 8 допустимых латинских букв и цифр.')
    if (normalizeInviteCode(code) !== 'HACKTEAM') throw new Error('Команда с таким кодом не найдена.')
    const createdAt = new Date().toISOString()
    this.team = { id: '00000000-0000-4000-8000-000000000003', name: 'Команда проекта', invite_code: 'HACKTEAM', members: [{ id: '00000000-0000-4000-8000-000000000004', full_name: 'Анна Иванова', is_me: false, is_creator: true, joined_at: createdAt }, { id: this.user.id, full_name: this.user.full_name, is_me: true, is_creator: false, joined_at: createdAt }], max_members: 4, is_full: false, created_at: createdAt }
  }

  private email(value: string): string {
    const normalized = value.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error('Введите корректную почту.')
    return normalized
  }

  private password(value: string): void {
    if (value.length < 8 || value.length > 128 || !value.trim()) throw new Error('Пароль должен содержать от 8 до 128 символов.')
  }
}

export const demoProfile = new DemoProfileService()
