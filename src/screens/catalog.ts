import { courses } from '../data/courses'
import { action, card, page, paragraph } from '../ui/components'
import { createCourseModulesScreen } from './modules'
import { colors } from '../theme'

export function createCatalogScreen() {
  return page('Каталог курсов', 'Выберите направление и познакомьтесь с программой.',
    ...courses.map(course => card(
      UIText(course.level).style({ color: colors.accent, fontSize: 13 }),
      UIText(course.title).style({ fontSize: 22, fontWeight: 700 }),
      paragraph(course.description),
      paragraph(`${course.modules.length} модуля · ${course.modules.reduce((sum, module) => sum + module.lessons, 0)} уроков`),
      action('Программа курса', `course-${course.id}`, () => Router.push(createCourseModulesScreen(course))),
    )),
  ).named('catalog-screen')
}
