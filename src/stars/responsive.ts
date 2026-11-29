import { images } from './generated/assets'
import { courseFaqs } from './copy'
import { createProfileScreen } from '../profile/screen'

const pink = '#F33AFF'
const green = '#E4FD82'
const fontFamily = 'Inter'

// Container breakpoints and type sizes from the saved page's CSS.
function layoutAt(width: number) {
  const mobile = width < 576
  const tablet = width < 1200
  const container = width >= 1400 ? 1320 : width >= 1200 ? 1140 : width >= 992 ? 960 : width >= 768 ? 720 : width >= 576 ? 540 : width
  return { width, mobile, tablet, container, padding: mobile ? 64 : 112,
    h1: mobile ? 30 : tablet ? 36 : 50, h1Line: mobile ? 40 : tablet ? 46 : 60,
    h2: mobile ? 26 : tablet ? 28 : 40, h2Line: mobile ? 36 : tablet ? 38 : 50,
    body: tablet ? 18 : 20 }
}

export function createStarsScreen() {
  theme({ bg: '#FFFFFF', text: '#000000', accent: green })
  const scroll = UIScrollable().style({ flexGrow: 1, width: '100%', showScrollbar: false }).named('stars-scroll')
  const screen = UIScreen(scroll).style({ bgColor: '#FFFFFF' }).named('itmo-stars')
  const sections = new Map<string, UIColumn>()
  const openQuestions = new Set<number>()
  let width = 0
  let ui = layoutAt(390)
  let disposeMenu = () => {}
  let closeMenu = () => {}
  const text = (copy: string, size = 16, line = 24) => UIText(copy).style({ fontFamily, fontSize: size, lineHeight: line, textWrap: 'wrap', color: '#000000', flexShrink: 1 })
  const heading = (copy: string) => text(copy, ui.h2, ui.h2Line).style({ fontWeight: 500, textAlign: 'center', width: '100%' })
  const container = (...children: UINode[]) => UIColumn(...children).style({ width: '100%', maxWidth: ui.container, alignSelf: 'center', px: 12, flexShrink: 0 })
  function goTo(name: string) {
    const section = sections.get(name)
    if (section) scroll.scrollToElement(section, { animated: true })
  }
  function button(label: string, action: () => void, full = false) {
    return UIButton(text(label).style({ color: '#FFFFFF', fontWeight: 600, textAlign: 'center' }))
      .style({ bgColor: pink, borderRadius: 999, px: 24, py: 12, minHeight: 48, alignSelf: full ? 'stretch' : 'center', flexShrink: 0, $pressed: { opacity: 0.85 } }).onClick(action)
  }
  function header() {
    const logo = UIImage(asset('../../assets/brand/prodaktika-logo.png')).style({ width: 40, height: 32, objectFit: 'contain' })
    const nav = UIRow(
      ...[['О курсе', 'about'], ['Для кого', 'about'], ['Контакты', 'footer']].map(([label, target]) =>
        UIButton(text(label)).style({ p: 0 }).onClick(() => goTo(target))),
    ).style({ gap: 24, alignItems: 'center', justifyContent: 'center', flexGrow: 1 })
    if (ui.tablet) {
      const duration = 220
      const panelHeight = 232
      let open = false
      let revision = 0
      let animations: ReturnType<UIColumn['animateTo']>[] = []
      const lineOffsets = [-5, 0, 5]
      const linePose = (offset: number, angle: number) => `translateY(${offset}px) rotate(${angle}deg)`
      const lines = lineOffsets.map((offset, index) => UIColumn().style({
        position: 'absolute', left: 8, top: 15,
        width: 16, height: 2, borderRadius: 1, bgColor: '#FFFFFF',
        transformOrigin: 'center', transform: linePose(offset, 0),
      }).named(`mobile-menu-line-${index + 1}`))
      const panel = UIColumn(container(...[['О курсе', 'about'], ['Для кого', 'about'], ['Контакты', 'footer']].map(([label, target]) =>
        UIButton(text(label, 18, 28)).style({ height: 52, width: '100%', px: 12, py: 12, alignItems: 'flex-start' })
          .onClick(() => { setOpen(false); goTo(target) }),
      ), UIButton(text('Войти', 18, 28)).style({ height: 52, width: '100%', px: 12, py: 12, alignItems: 'flex-start' }).onClick(() => { setOpen(false); Router.push(createProfileScreen()) })))
        .style({ width: '100%', height: panelHeight, py: 12, bgColor: green,
        transform: `translateY(-${panelHeight}px)`, flexShrink: 0,
      }).named('mobile-menu-panel')
      // This clipping window starts below the header; the panel slides inside it.
      const viewport = UIColumn(panel).style({ position: 'absolute', top: 80, left: 0, right: 0,
        height: panelHeight, overflow: 'hidden', display: 'none', zIndex: 1,
      }).named('mobile-menu-viewport')
      function setOpen(next: boolean) {
        if (open === next) return
        open = next
        const currentRevision = ++revision
        if (open) viewport.style({ display: 'flex' })
        const motion = { duration, easing: 'outCubic' as const }
        // Replacing each tween captures its current pose, allowing quick reversals.
        const slide = panel.animateTo({ transform: `translateY(${open ? 0 : -panelHeight}px)`, ...motion })
        animations = [slide,
          lines[0].animateTo({ transform: open ? linePose(0, 45) : linePose(lineOffsets[0], 0), ...motion }),
          lines[1].animateTo({ opacity: open ? 0 : 1, ...motion }),
          lines[2].animateTo({ transform: open ? linePose(0, -45) : linePose(lineOffsets[2], 0), ...motion }),
        ]
        slide.onFinish(done => {
          if (done && !open && currentRevision === revision) viewport.style({ display: 'none' })
        })
      }
      closeMenu = () => setOpen(false)
      disposeMenu = () => {
        ++revision
        animations.forEach(animation => animation.cancel())
        open = false
        viewport.style({ display: 'none' })
        panel.style({ transform: `translateY(-${panelHeight}px)` })
        lines.forEach((line, index) => line.style({ opacity: 1, transform: linePose(lineOffsets[index], 0) }))
      }
      const toggle = UIButton(UIColumn(...lines).style({ width: 32, height: 32, pointerEvents: 'none' }))
        .style({ width: 32, height: 32, p: 0, bgColor: pink, borderRadius: 4 })
        .named('mobile-menu-toggle').onClick(() => setOpen(!open))
      const row = UIRow(logo, toggle).style({ height: 80, alignItems: 'center', justifyContent: 'space-between' })
      return UIColumn(container(row).style({ bgColor: green, zIndex: 2 }), viewport)
        .style({ width: '100%', height: 80, bgColor: green, flexShrink: 0, overflow: 'visible', zIndex: 20 }).named('stars-header')
    }
    const headerContent = UIRow(
        UIColumn(logo).style({ width: 160, alignItems: 'flex-start' }),
        nav,
        UIColumn(button('Войти', () => Router.push(createProfileScreen())).style({ minHeight: 32, py: 4, px: 16 }))
          .style({ width: 160, alignItems: 'flex-end' }),
      ).style({ height: 80, alignItems: 'center' })
    return UIColumn(container(headerContent))
      .style({ width: '100%', bgColor: green, flexShrink: 0 }).named('stars-header')
  }
  function cover(intro = false) {
    const title = intro ? heading('ОТ ЗАДАЧИ ДО ЗАЩИТЫ').style({ fontSize: ui.mobile ? 18 : ui.h2, lineHeight: ui.mobile ? 26 : ui.h2Line, textWrap: ui.mobile ? 'nowrap' : 'wrap', alignSelf: 'center' }) : text('ПРОДАКТИКА', ui.h1, ui.h1Line).style({ fontWeight: 900, textAlign: 'center', color: '#FFFFFF', width: '100%' })
    const description = intro ? UIColumn(
      text('Научитесь разбирать задачу, исследовать проблему и обосновывать идею.', ui.mobile ? 16 : ui.body, ui.mobile ? 24 : 28).style({ textAlign: 'center' }),
      text('Курс для начинающих участников IT‑соревнований, особенно тех, кто отвечает за продукт и аналитику.', ui.mobile ? 16 : ui.body, ui.mobile ? 24 : 28).style({ textAlign: 'center' }),
    ).style({ width: '100%', maxWidth: 540, alignSelf: 'center', gap: ui.mobile ? 12 : 16 }) : UIText(
      text('КУРС ПОДГОТОВКИ ', ui.body, 28).style({ color: '#FFFFFF' }),
      text('К IT‑ХАКАТОНАМ И IT‑КЕЙС‑ЧЕМПИОНАТАМ', ui.body, 28).style({ color: '#FFFFFF', fontWeight: 600, fontStyle: 'italic' }),
    ).style({ fontFamily, fontSize: ui.body, lineHeight: 28, color: '#FFFFFF', textAlign: 'center', width: '100%', textWrap: 'wrap' })
    const content = UIColumn(title.style({ mb: intro && ui.mobile ? 24 : 32 }), description.style({ mb: intro && ui.mobile ? 28 : 40 }),
      button(intro ? 'Описание курса' : 'Посмотреть курс', () => goTo(intro ? 'course' : 'about'), ui.mobile),
    ).style({ width: intro ? '100%' : ui.mobile ? 'calc(100% - 16px)' : 'calc(100% - 24px)', alignItems: 'stretch' })
    const inner = UIColumn(content).style({ width: '100%', maxWidth: ui.mobile ? undefined : ui.container, alignSelf: 'center',
      py: ui.mobile ? 40 : 144, px: ui.mobile ? (intro ? 24 : 16) : ui.tablet ? 40 : 80,
      bgImage: images[intro ? 'cea6ee3890c2c522b5af6a0c35b7fe997c14dcf4.png' : 'cc529c2f899afee2c7567b57f9037777eb7fd6f7.png'], bgSize: 'cover', borderRadius: 32 })
    // The source's three foreground models are desktop-only. Anchor their exported
    // silhouettes to the title, independently of the hero background's cover crop.
    // Reference screenshot measurements are normalized from 125% to logical px.
    if (!intro && !ui.tablet) {
      inner.setContent([content, UIColumn(
        UIImage(asset('../../assets/stars/hero/yellow-left.png')).style({
          position: 'absolute', left: 'calc(50% - 471px)', top: 68,
          width: 142, height: 148.2, objectFit: 'contain',
        }).named('hero-star-yellow-left'),
        UIImage(asset('../../assets/stars/hero/yellow-top.png')).style({
          position: 'absolute', left: 'calc(50% - 247.6px)', top: -28,
          width: 116.4, height: 106.4, objectFit: 'contain',
        }).named('hero-star-yellow-top'),
        UIImage(asset('../../assets/stars/hero/blue-right.png')).style({
          position: 'absolute', left: 'calc(50% + 268.2px)', top: 24,
          width: 165.8, height: 176.6, objectFit: 'contain',
        }).named('hero-star-blue-right'),
      ).style({ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, overflow: 'visible' })])
    }
    const block = UIColumn(inner).style({ width: '100%', px: ui.mobile ? 12 : 0, py: ui.mobile ? 64 : intro || ui.tablet ? 112 : 192,
      bgImage: images[intro ? '15617810d2d490ab04be49b52a805c1968e74c07.png' : 'da215d68b1801dac47347624aa9a972fd699dcd7.png'], bgSize: 'cover', flexShrink: 0,
    }).named(intro ? 'stars-about' : 'stars-hero')
    if (intro) sections.set('about', block)
    return block
  }
  function section(name: string, title: string | null, image: string, ...children: UINode[]) {
    const block = UIColumn(container(...(title ? [heading(title).style({ mb: 48, color: name === 'faq' || name === 'timeline' ? '#FFFFFF' : '#000000' })] : []), ...children))
      .style({ width: '100%', py: ui.padding, bgColor: name === 'faq' ? '#0955CC' : '#FFFFFF', bgImage: images[image], bgSize: 'cover', flexShrink: 0 }).named(`stars-${name}`)
    sections.set(name, block)
    return block
  }
  function timeline() {
    const count = ui.width >= 1200 ? 4 : ui.width >= 768 ? 2 : 1
    const cardWidth = (ui.container - 24 - (count - 1) * 24) / count
    const events = [['Разбор задачи', 'Исследуйте проблему и определите, чью задачу решаете.'], ['Выбор идеи', 'Сравните варианты и обоснуйте выбранное решение.'], ['Работа команды', 'Распределите задачи, спланируйте работу и подготовьте экономику.'], ['Презентация', 'Соберите презентацию и подготовьте аргументы для защиты.']]
    const cards = events.map(([date, label], index) => UIColumn(
      UIColumn(
        text(date, 18, 26).style({ fontWeight: 700 }),
        text(label, ui.mobile ? 16 : 18, 26),
      ).style({ height: 208, px: 24, py: 24, gap: 6, bgColor: '#FFFFFF', borderRadius: 32, borderWidth: 1, borderColor: '#084BB2' }),
      UIRow(text(String(index + 1), 14, 24).style({ width: 24, height: 24, color: '#FFFFFF', textAlign: 'center', bgColor: '#0955CC', borderRadius: 12 }), UIColumn().style({ flexGrow: 1, height: 2, bgColor: '#0955CC' })).style({ gap: 24, mt: 24, alignItems: 'center' }),
    ).style({ width: cardWidth, flexShrink: 0 }))
    const carousel = UIScrollable(...cards).style({ scrollDirection: 'horizontal', gap: 24, width: '100%', showScrollbar: false, snap: 'start' }).named('timeline-carousel')
    const pageCount = events.length - count + 1
    const dots = Array.from({ length: pageCount }, (_, index) => UIColumn().style({ width: 8, height: 8, borderRadius: 4, bgColor: index === 0 ? '#FFFFFF' : '#8EAFE2' }).named(`timeline-dot-${index + 1}`))
    let activePage = 0
    const setActivePage = (index: number) => {
      const next = Math.max(0, Math.min(pageCount - 1, index))
      if (next === activePage) return
      dots[activePage].style({ bgColor: '#8EAFE2' })
      dots[next].style({ bgColor: '#FFFFFF' })
      activePage = next
    }
    carousel.onScroll(position => setActivePage(Math.round(position / (cardWidth + 24))))
    const pager = UIRow(...dots.map((dot, index) => UIButton(dot)
      .style({ width: 24, height: 24, p: 8 }).named(`timeline-page-${index + 1}`)
      .onClick(() => carousel.scrollTo(index * (cardWidth + 24))))).style({ height: 32, mt: 32, alignSelf: 'center' })
    return section('timeline', 'КАК РАЗОБРАТЬ КЕЙС', '26b3b68e3f139ef217c72454b47cde2ce8681b63.png', carousel, ...(count < 4 ? [pager] : []))
  }
  function coursePurchase() {
    const stacked = ui.width < 992
    const features = ['Записи вебинаров', 'Шаблоны и материалы', 'Практические задания', 'Обратная связь ментора']
    const featureRows = features.map(item => UIRow(
      UIColumn().style({ width: 6, height: 6, mt: 9, flexShrink: 0, borderRadius: 3, bgColor: '#0955CC' }),
      text(item),
    ).style({ gap: 10, alignItems: 'flex-start', width: ui.mobile ? '100%' : 'calc(50% - 8px)' }))
    const details = UIColumn(
      text('Курс «Продактика»', ui.mobile ? 27 : 38, ui.mobile ? 34 : 46).style({ color: '#0955CC', fontWeight: 700 }),
      text('Подготовьтесь к IT‑хакатону или кейс‑чемпионату: разберите задачу, обоснуйте идею и защитите решение.', ui.mobile ? 16 : 18, ui.mobile ? 24 : 27),
      UIRow(...featureRows).style({ width: '100%', flexWrap: 'wrap', gap: ui.mobile ? 8 : 16 }),
    ).style({
      gap: stacked ? 16 : 20,
      minWidth: 0,
      width: stacked ? '100%' : undefined,
      flexGrow: stacked ? 0 : 1,
      flexBasis: stacked ? 'auto' : 0,
      p: stacked ? 0 : 40,
    })
    const purchaseControl = button('Купить курс', () => Router.push(createProfileScreen(true)), true)
      .style({ width: '100%' })
    const purchase = UIColumn(
      UIColumn(
        text('Стоимость курса', 16, 24).style({ color: stacked ? '#404C2B' : '#E4EDFF' }),
        text('1 690 ₽', stacked ? 36 : 54, stacked ? 44 : 62).style({
          color: stacked ? '#000000' : '#FFFFFF', fontWeight: 700, textWrap: 'nowrap',
        }),
      ).style({ gap: 4 }),
      purchaseControl,
    ).style({
      gap: stacked ? 16 : 24,
      width: stacked ? '100%' : 320,
      flexShrink: 0,
      justifyContent: 'center',
      p: stacked ? 20 : 36,
      bgColor: stacked ? green : '#0955CC',
      borderRadius: stacked ? 20 : 0,
    })
    const card = stacked
      ? UIColumn(details, purchase).style({ gap: 24 })
      : UIRow(details, purchase).style({ alignItems: 'stretch' })
    card.style({
      width: '100%', maxWidth: 1080, alignSelf: 'center', p: ui.mobile ? 20 : stacked ? 32 : 0,
      bgColor: '#FFFFFF', borderColor: '#CBDBF1', borderWidth: 1, borderRadius: 28, overflow: 'hidden',
    })
    const block = UIColumn(container(card))
      .style({ width: '100%', py: ui.padding, bgColor: '#FFFFFF', flexShrink: 0 }).named('stars-course-purchase')
    sections.set('course', block)
    return block
  }
  function faqSection() {
    return section('faq', 'ВОПРОСЫ — ОТВЕТЫ', 'e70683d1b673a073b51e89fb143d7125aa9e7433.png',
      UIColumn(...courseFaqs.map((faq, index) => {
        const answer = text(faq.answer).style({ px: 24, pb: 24, display: openQuestions.has(index) ? 'flex' : 'none' })
        const mark = text(openQuestions.has(index) ? '−' : '+', 24, 26).style({ color: '#667544', width: 24, flexShrink: 0, textAlign: 'center' })
        return UIColumn(UIButton(UIRow(mark, text(faq.question, ui.tablet ? 18 : 20, 26).style({ fontWeight: 600, flexGrow: 1, flexBasis: 0 })).style({ gap: 16, width: '100%' }))
          .style({ p: 24, width: '100%', alignItems: 'stretch' }).onClick(() => {
            if (openQuestions.has(index)) openQuestions.delete(index); else openQuestions.add(index)
            answer.style({ display: openQuestions.has(index) ? 'flex' : 'none' })
            mark.text = openQuestions.has(index) ? '−' : '+'
          }), answer).style({ width: '100%', bgColor: '#FFFFFF', borderWidth: 1, borderColor: '#0955CC', borderRadius: 16 })
      })).style({ gap: 8, width: '100%' }))
  }
  function footer() {
    const stacked = ui.width < 992
    const brand = UIColumn(
      text('Продактика', 28, 36).style({ color: '#FFFFFF', fontWeight: 700 }),
      text('Курс подготовки к IT‑хакатонам и кейс-чемпионатам.', 16, 24).style({ color: '#FFFFFF' }),
    ).style({ width: '100%', maxWidth: 330, gap: 8 })
    const link = (label: string, action: () => void) => UIButton(text(label).style({ color: '#FFFFFF' }))
      .style({ minHeight: 44, maxWidth: '100%', alignSelf: 'flex-start', px: 0, py: 8, $pressed: { opacity: 0.75 } })
      .onClick(action)
    const columnTitle = (label: string) => text(label, 16, 24)
      .style({ color: '#FFFFFF', fontWeight: 700, mb: 4 })
    const nav = UIColumn(
      columnTitle('Навигация'),
      link('О курсе', () => goTo('course')),
      link('Как разобрать кейс', () => goTo('timeline')),
      link('Вопросы и ответы', () => goTo('faq')),
    ).style({ flexGrow: 1, flexBasis: 0, minWidth: 0 })
    const contacts = UIColumn(
      columnTitle('Контакты'),
      link('Почта', () => openURL('mailto:begaritstudio@gmail.com')),
      link('Телеграм', () => openURL('https://t.me/al8612')),
    ).style({ width: ui.mobile ? 88 : 132, flexShrink: 0 })
    const columns = UIRow(nav, contacts).style({
      width: stacked ? '100%' : '48%', maxWidth: 440, gap: ui.mobile ? 16 : 32, alignItems: 'flex-start',
    })
    const layout = stacked
      ? UIColumn(brand, columns).style({ gap: 24 })
      : UIRow(brand, columns).style({ gap: 32, alignItems: 'flex-start', justifyContent: 'space-between' })
    layout.style({ width: '100%', maxWidth: 1080, alignSelf: 'center', px: ui.mobile ? 8 : 0 })
    const block = UIColumn(container(layout)).style({
      width: '100%', py: ui.mobile ? 32 : 48, flexShrink: 0,
      bgColor: '#084BB2', bgImage: images['d049638e9dc061398e9b454299e44ae4e338c6bf.png'], bgSize: 'cover',
    }).named('stars-footer')
    sections.set('footer', block)
    return block
  }
  function redraw(nextWidth: number) {
    if (!nextWidth || width === nextWidth) return
    disposeMenu()
    disposeMenu = () => {}
    closeMenu = () => {}
    width = nextWidth
    ui = layoutAt(width)
    sections.clear()
    scroll.setContent([UIColumn(header(), cover(), cover(true), timeline(), coursePurchase(), faqSection(), footer(),
    ).style({ width: '100%', flexShrink: 0 })])
  }
  const onResize = (nextWidth: number) => redraw(nextWidth)
  screen.onOpen(() => { redraw(device.width || 390); device.addEventListener('resize', onResize) })
  scroll.onScroll(() => closeMenu(), { threshold: 8 })
  screen.onClose(() => { disposeMenu(); device.removeEventListener('resize', onResize) })
  return screen
}
