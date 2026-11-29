import { courses, type Course } from '../data/courses'
import { action, card, heading, page, paragraph } from '../ui/components'
import { colors } from '../theme'

function moduleCards(course: Course) {
  return course.modules.map((module, index) => card(
    UIText(`Модуль ${index + 1} · Уроков: ${module.lessons}`).style({ fontSize: 13, color: colors.accent }),
    UIText(module.title).style({ fontSize: 20, fontWeight: 600 }),
    paragraph(module.description),
  ).named(`module-${module.id}`))
}

export function createCourseModulesScreen(course: Course) {
  return page('Модули курса', course.title,
    action('Назад', 'back-to-courses', () => Router.pop()),
    ...moduleCards(course),
    paragraph('Материалы уроков появятся на следующем этапе разработки.'),
  ).named(`course-${course.id}`).url(`/courses/${course.id}/modules`)
}

export function createModulesScreen() {
  return page('Все модули', 'Программа обучения по всем доступным курсам.',
    ...courses.map(course => card(
      heading(course.title),
      paragraph(`${course.modules.length} модуля в программе`),
      ...course.modules.map((module, index) => paragraph(`${index + 1}. ${module.title}`)),
      action('Открыть модули', `modules-${course.id}`, () => Router.push(createCourseModulesScreen(course))),
    )),
  ).named('modules-screen')
}
