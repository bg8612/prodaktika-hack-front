import { courses, demoProfile } from '../data/courses'
import { action, card, heading, page, paragraph } from '../ui/components'

export function createAccountScreen() {
  return page('Личный кабинет', 'Ваше пространство для обучения.',
    card(
      heading(`Здравствуйте, ${demoProfile.name}!`),
      paragraph(demoProfile.role),
      paragraph('Это демонстрационный профиль. Авторизация пока не подключена.'),
    ),
    card(
      heading('Начните обучение'),
      paragraph(`В каталоге ${courses.length} курса. Выберите программу, чтобы посмотреть её модули.`),
      action('Перейти в каталог', 'open-catalog', () => UITabs.select('catalog')),
    ),
    card(
      heading('Мой прогресс'),
      paragraph('Вы ещё не начали обучение. Здесь появятся ваши курсы и завершённые уроки.'),
      action('Посмотреть модули', 'open-modules', () => UITabs.select('modules')),
    ),
  ).named('account-screen')
}
