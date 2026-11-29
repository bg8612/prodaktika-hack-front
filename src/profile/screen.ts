import { demoProfile, homeworkFileAccept, homeworkFileLimit, type DemoCourseModule } from './demo'
import type { CatalogCourse, MyCourse } from './contracts'
import { createCourseCheckout } from './checkout'

const blue = '#0955CC'
const green = '#E4FD82'
const icon = (paths: string, color = blue) => SvgSource(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`)
const backIcon = icon('<path d="M19 12H5m7-7-7 7 7 7"/>')
const copyIcon = icon('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', '#172039')
const trashIcon = icon('<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>', '#52627B')
const downloadIcon = icon('<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>')
type View = 'login' | 'register' | 'forgot' | 'reset' | 'home' | 'courses' | 'catalog' | 'catalog-course' | 'course' | 'module' | 'team' | 'create-team' | 'join-team' | 'account'

export function createProfileScreen(openCourse = false): UIScreen {
  let view: View = demoProfile.user ? (openCourse ? 'catalog-course' : 'home') : 'login'
  let pendingCourse = openCourse && !demoProfile.user
  let catalogCourse: CatalogCourse | null = openCourse ? demoProfile.catalog()[0] ?? null : null
  let course: MyCourse | null = null
  let module: DemoCourseModule | null = null
  let resetEmail = ''
  let error = ''
  const history: View[] = demoProfile.user && openCourse ? ['home'] : []
  const content = UIColumn().style({ width: '100%', maxWidth: 600, alignSelf: 'center', px: 20, pb: 36, gap: 16 })
  const scroll = UIScrollable(content).style({ width: '100%', flexGrow: 1, showScrollbar: false, keyboardDismissMode: 'interactive' })
  const screen = UIScreen(scroll).style({ bgColor: '#F5F8FF', pt: 'safe-top' }).named('profile-screen')
  const checkout = createCourseCheckout(screen)
  const label = (value: string, size = 16, color = '#172039') => UIText(value).style({ fontFamily: 'Inter', fontSize: size, lineHeight: size + 8, color, textWrap: 'wrap', flexShrink: 1 })
  const title = (value: string) => label(value, 28).style({ fontWeight: 700 })
  const card = (...children: UINode[]) => UIColumn(...children).style({ width: '100%', p: 20, gap: 12, bgColor: '#FFFFFF', borderRadius: 22 })
  const action = (value: string, fn: () => void, secondary = false, name?: string) => UIButton(label(value, 16, secondary ? blue : '#FFFFFF').style({ fontWeight: 600, textAlign: 'center' }))
    .style({ width: '100%', minHeight: 48, px: 16, py: 12, borderRadius: 24, bgColor: secondary ? '#EAF1FF' : blue, $pressed: { opacity: 0.75 } }).named(name || value).onClick(fn)
  const field = (placeholder: string, type: 'text' | 'email' | 'password' | 'number' = 'text', maxLength = 128) =>
    UIInput({ placeholder, type, maxLength, width: '100%', minHeight: 52, px: 16, bgColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD6E8', borderRadius: 14, color: '#172039', fontSize: 16, fontFamily: 'Inter', keyboardShrink: true }).named('field-' + placeholder)
  function go(next: View) { history.push(view); view = next; error = ''; render(); scroll.scrollTo(0, false) }
  function back() { if (!history.length) { Router.pop(); return } view = history.pop()!; error = ''; render(); scroll.scrollTo(0, false) }
  function run(fn: () => void, next?: View) {
    try { fn(); error = ''; if (next === 'home') { history.length = 0; if (pendingCourse) { catalogCourse = demoProfile.catalog()[0] ?? null; pendingCourse = false; history.push('home'); next = 'catalog-course' } } else if (next) history.push(view); if (next) view = next; render(); scroll.scrollTo(0, false) }
    catch (e) { error = e instanceof Error ? e.message : 'Не удалось выполнить действие.'; render() }
  }
  function render() {
    const backButton = UIButton(UIRow(UIImage(backIcon).style({ width: 20, height: 20 }), label('Назад', 15, blue).style({ fontWeight: 600, lineHeight: 20 })).style({ gap: 8, alignItems: 'center' }))
      .style({ minHeight: 48, px: 0 }).named('profile-back').onClick(back)
    const settings = view === 'home' ? UIButton(UIImage(assetIcon('lucide:settings', { color: blue })).style({ width: 24, height: 24 }))
      .style({ width: 48, height: 48, p: 12 }).named('profile-settings').onClick(() => go('account')) : null
    const items: UINode[] = [UIRow(backButton, settings).style({ width: '100%', justifyContent: 'space-between', alignItems: 'center', pt: 12 })]
    if (view === 'login' || view === 'register') {
      const registration = view === 'register'
      const name = field('Имя и фамилия', 'text', 100)
      const email = field('Почта', 'email', 254)
      const password = field('Пароль', 'password')
      const link = (text: string, destination: View) => UIButton(label(text, 14, '#667085')).style({ minHeight: 44, px: 2 }).onClick(() => go(destination))
      items.push(UIColumn(title(registration ? 'Создать аккаунт' : 'Вход в кабинет'),
        card(...(registration ? [name] : []), email, password, label(error, 14, '#B42318'),
          action(registration ? 'Зарегистрироваться' : 'Войти', () => run(() => registration ? demoProfile.register(name.value, email.value, password.value) : demoProfile.login(email.value, password.value), 'home'), false, 'auth-submit'),
          ...(registration ? [link('Уже есть аккаунт? Войти', 'login')] : [UIRow(link('Регистрация', 'register'), UIColumn().style({ width: 1, height: 16, bgColor: '#98A2B3' }), link('Забыли пароль?', 'forgot')).style({ width: '100%', gap: 12, justifyContent: 'center', alignItems: 'center' })]))).style({ width: '100%', gap: 8 }))
    } else if (view === 'forgot') {
      const email = field('Почта', 'email', 254)
      items.push(title('Восстановление пароля'), card(label('Введите почту вашего аккаунта.'), email, label(error, 14, '#B42318'), action('Получить код', () => run(() => { demoProfile.requestReset(email.value); resetEmail = email.value }, 'reset'))))
    } else if (view === 'reset') {
      const code = field('Код из письма', 'number', 6)
      const password = field('Новый пароль', 'password')
      items.push(title('Новый пароль'), card(label('Введите код из письма и новый пароль.'), code, password, label(error, 14, '#B42318'),
        action('Сохранить пароль', () => run(() => {
          if (demoProfile.resetPassword(resetEmail, code.value, password.value)) {
            history.length = 0
            view = pendingCourse ? 'catalog-course' : 'home'
            if (pendingCourse) { catalogCourse = demoProfile.catalog()[0] ?? null; pendingCourse = false; history.push('home') }
          } else {
            demoProfile.logout()
            history.length = 0
            view = 'login'
          }
        })),
        action('Запросить код снова', () => { demoProfile.requestReset(resetEmail); toast('Код запрошен.') }, true)))
    } else if (!demoProfile.user) { view = 'login'; history.length = 0; render(); return
    } else if (view === 'home') {
      const sections = [
        { name: 'Мои курсы', description: 'Материалы и прогресс', target: 'courses', id: 'profile-courses' },
        { name: 'Каталог курсов', description: 'Выберите курс для подготовки.', target: 'catalog', id: 'profile-catalog' },
        { name: 'Команда', description: demoProfile.team?.name ?? 'Создайте команду или вступите по коду.', target: 'team', id: 'profile-team' },
      ] as const
      items.push(UIRow(title(`Здравствуйте, ${demoProfile.user.full_name}!`).style({ flexGrow: 1, flexBasis: 0, minWidth: 0 }),
        UIColumn(
          UIImage(asset('../../assets/stars/hero/blue-right.png')).style({ position: 'absolute', left: 0, bottom: 0, width: 42, height: 44, objectFit: 'contain' }),
          device.width >= 380 && UIImage(asset('../../assets/stars/hero/yellow-top.png')).style({ position: 'absolute', right: 0, top: 0, width: 22, height: 22, objectFit: 'contain' }),
        ).style({ width: device.width >= 380 ? 58 : 42, height: 54, flexShrink: 0, pointerEvents: 'none' }),
      ).style({ width: '100%', gap: 16, mt: 8, mb: 18, alignItems: 'center' }),
        UIColumn(...sections.map((section, index) => UIButton(UIColumn(label(section.name, 20, index === 0 ? blue : '#172039').style({ fontWeight: 700 }), label(section.description, 15, '#52627B')).style({ flexGrow: 1, flexBasis: 0, minWidth: 0, gap: 6 }), label('›', 24, blue))
          .style({ width: '100%', justifyContent: 'space-between', alignItems: 'center', gap: 16, minHeight: 88, px: 0, py: 20, borderBottomWidth: 1, borderBottomColor: '#DBE4F1' }).named(section.id).onClick(() => go(section.target)))))
    } else if (view === 'courses') {
      const courses = demoProfile.courses()
      items.push(title('Мои курсы'))
      if (!courses.length) items.push(card(label('У вас пока нет доступных курсов.'), action('Открыть каталог', () => go('catalog'), true)))
      for (const item of courses) items.push(card(label(item.title, 21).style({ fontWeight: 700 }), label(item.mentor.full_name, 14, '#52627B'), action('Открыть курс', () => { course = item; go('course') }, false, 'demo-course')))
    } else if (view === 'catalog') {
      items.push(title('Каталог курсов'))
      for (const item of demoProfile.catalog()) items.push(card(label(item.title, 22).style({ fontWeight: 700 }), label(item.description, 15, '#52627B'),
        UIRow(label(item.has_access ? 'Есть доступ' : `${(item.price_kopecks / 100).toLocaleString('ru-RU')} ₽`, item.has_access ? 15 : 22, blue).style({ fontWeight: 700 }),
          UIButton(label('О курсе', 15).style({ fontWeight: 600 })).style({ minHeight: 44, px: 16, borderRadius: 22, bgColor: green }).named('catalog-course-open').onClick(() => { catalogCourse = item; go('catalog-course') }))
          .style({ width: '100%', justifyContent: 'space-between', alignItems: 'center', pt: 14, borderTopWidth: 1, borderTopColor: '#E5ECF7' })))
    } else if (view === 'catalog-course') {
      if (!catalogCourse) { go('catalog'); return }
      const item = catalogCourse
      const owned = demoProfile.courses().find(value => value.id === item.id)
      items.push(title(item.title), card(label(item.description), label('Записи вебинаров, шаблоны, практика и обратная связь ментора.'),
        owned ? action('Перейти к обучению', () => { course = owned; go('course') }) :
          UIRow(label(`${(item.price_kopecks / 100).toLocaleString('ru-RU')} ₽`, 24, blue).style({ fontWeight: 700 }),
            UIButton(label('Купить курс', 16).style({ fontWeight: 600 })).style({ minHeight: 48, px: 18, py: 12, bgColor: green, borderRadius: 24 }).named('catalog-course-buy').onClick(() => checkout(item.price_kopecks)))
            .style({ width: '100%', justifyContent: 'space-between', alignItems: 'center', pt: 14, borderTopWidth: 1, borderTopColor: '#E5ECF7' })))
    } else if (view === 'course') {
      if (!course) { go('courses'); return }
      const modules = demoProfile.modules(course.id)
      items.push(title(course.title), card(label('Модули курса', 19).style({ fontWeight: 700 }),
        ...(modules.length ? modules.map(item => UIButton(UIRow(label(String(item.position), 14, blue).style({ width: 20, fontWeight: 700 }),
          label(item.title, 16).style({ flexGrow: 1, flexBasis: 0, minWidth: 0, fontWeight: 600, textAlign: 'left' }), label('›', 24, blue))
          .style({ width: '100%', gap: 8, alignItems: 'center' })).style({ width: '100%', minHeight: 52, px: 14, py: 8, borderRadius: 14, bgColor: '#EAF1FF' })
          .named(`course-module-${item.position}`).onClick(() => { module = item; go('module') })) : [label('Модули пока не добавлены.')])),
        UIImage(asset('../../assets/stars/hero/yellow-top.png')).style({ width: 52, height: 52, mt: 12, alignSelf: 'center', objectFit: 'contain' }))
    } else if (view === 'module') {
      if (!module) { go('course'); return }
      const current = module
      const attachments = UIColumn().style({ width: '100%', gap: 8 })
      let choosing = false
      let attachmentError = ''
      function refresh() {
        const attached = demoProfile.homeworkFiles(current.id)
        attachments.setContent([
          ...attached.map(file => UIRow(label(file.name, 15).style({ flexGrow: 1, flexBasis: 0, minWidth: 0 }),
            UIButton(UIImage(trashIcon).style({ width: 20, height: 20 })).style({ width: 44, height: 44, p: 0 }).named('homework-remove-file')
              .onClick(() => { demoProfile.removeHomeworkFile(current.id, file); refresh() })).style({ gap: 12, alignItems: 'center', px: 12, bgColor: '#EAF1FF', borderRadius: 12 })),
          ...(attachmentError ? [label(attachmentError, 14, '#B42318')] : []),
          ...(attached.length >= homeworkFileLimit ? [label('Прикреплено 10 из 10 файлов.', 14, '#52627B')] :
            [action(choosing ? 'Выбор файлов…' : attached.length ? 'Добавить файлы' : 'Прикрепить файлы', async () => {
              if (choosing) return
              choosing = true; attachmentError = ''; refresh()
              try { const picked = await openFilePicker({ multiple: true, accept: homeworkFileAccept }); demoProfile.attachHomeworkFiles(current.id, picked) }
              catch (e) { attachmentError = e instanceof Error ? e.message : 'Не удалось прикрепить файлы.' }
              finally { choosing = false; refresh() }
            }, true, 'homework-attach')]),
        ])
      }
      refresh()
      items.push(title(current.title),
        UIColumn(label('▶', 24, green), label('Видео пока недоступно', 14, '#D4E0F8')).style({ width: '100%', aspectRatio: 16 / 9, minHeight: 146, borderRadius: 22, bgColor: '#142748', gap: 10, alignItems: 'center', justifyContent: 'center' }).named('module-player'),
        label(current.description, 16, '#52627B'),
        UIColumn(label('Дополнительные материалы', 19).style({ fontWeight: 700 }),
          UIButton(UIColumn(label(current.local_material.title, 15).style({ fontWeight: 600 }), label('RTF', 13, '#52627B')).style({ flexGrow: 1, flexBasis: 0, minWidth: 0 }),
            UIImage(downloadIcon).style({ width: 20, height: 20 })).style({ width: '100%', minHeight: 56, px: 12, py: 6, gap: 12, bgColor: '#EAF1FF', borderRadius: 12, justifyContent: 'space-between' })
            .named('module-material-download').onClick(() => openURL(current.local_material.url))).style({ gap: 8, pt: 18, borderTopWidth: 1, borderTopColor: '#DBE4F1' }),
        UIColumn(label('Домашнее задание', 19).style({ fontWeight: 700 }), label(current.assignment_text, 16, '#52627B'),
          UIRow(label('Дедлайн', 14, '#52627B'), label('Не установлен', 14).style({ fontWeight: 600 })).style({ minHeight: 44, px: 12, bgColor: '#FFFFFF', borderRadius: 12, justifyContent: 'space-between', alignItems: 'center' }), attachments)
          .style({ gap: 8, pt: 18, borderTopWidth: 1, borderTopColor: '#DBE4F1' }))
    } else if (view === 'team') {
      const team = demoProfile.team
      if (!team) items.push(title('Команда'), card(label('Учитесь вместе', 21).style({ fontWeight: 700 }), label('В команде до четырёх участников. Доступ к курсам и прогресс становятся общими.'), action('Создать команду', () => go('create-team')), action('Вступить по коду', () => go('join-team'), true)))
      else items.push(title(team.name), card(
        UIRow(label('Участники', 18).style({ fontWeight: 700 }), label(`${team.members.length} из ${team.max_members}`, 14, '#52627B')).style({ justifyContent: 'space-between' }),
        ...team.members.map(member => UIRow(UIColumn(label(member.full_name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase(), 14, blue).style({ fontWeight: 700 })).style({ width: 44, height: 44, borderRadius: 22, bgColor: '#EAF1FF', alignItems: 'center', justifyContent: 'center' }),
          UIColumn(label(member.full_name, 16).style({ fontWeight: 600 }), label(member.is_me ? 'Вы' : member.is_creator ? 'Создатель команды' : '', 13, '#52627B')).style({ flexGrow: 1, flexBasis: 0, minWidth: 0 })).style({ gap: 12, alignItems: 'center' })),
        UIColumn(label('Код приглашения', 14, '#52627B'), UIRow(label(team.invite_code, 19).style({ fontWeight: 700, letterSpacing: 1.5 }),
          UIButton(UIImage(copyIcon).style({ width: 20, height: 20 })).style({ width: 44, height: 44, bgColor: green, borderRadius: 22 }).named('team-copy-invite').onClick(() => { clipboard.write(team.invite_code); toast('Код скопирован.') }))
          .style({ justifyContent: 'space-between', alignItems: 'center' })).style({ gap: 6, pt: 14, borderTopWidth: 1, borderTopColor: '#DBE4F1' })))
    } else if (view === 'create-team' || view === 'join-team') {
      const creating = view === 'create-team'
      const input = field(creating ? 'Название команды' : 'Код приглашения', 'text', creating ? 60 : 30)
      items.push(title(creating ? 'Создать команду' : 'Вступить в команду'), card(label('Доступ к курсам и прогресс станут общими.'), input, label(error, 14, '#B42318'),
        action(creating ? 'Создать' : 'Вступить', () => run(() => { if (creating) demoProfile.createTeam(input.value); else demoProfile.joinTeam(input.value); history.pop() }, 'team'))))
    } else if (view === 'account') {
      items.push(title('Аккаунт и настройки'), card(label('Имя и фамилия', 14, '#52627B'), label(demoProfile.user.full_name, 18), label('Почта', 14, '#52627B'), label(demoProfile.user.email, 18)),
        action('Восстановить пароль', () => go('forgot'), true), action('Выйти', () => { demoProfile.logout(); history.length = 0; view = 'login'; render() }, true, 'profile-logout'))
    }
    content.setContent(items)
  }
  screen.onBack(back)
  render()
  return screen
}
