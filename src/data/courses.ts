export interface CourseModule {
  id: string
  title: string
  description: string
  lessons: number
}

export interface Course {
  id: string
  title: string
  description: string
  level: string
  modules: CourseModule[]
}

// Стартовые данные. Замените этот слой загрузкой из API при подключении бэкенда.
export const courses: Course[] = [
  {
    id: 'product-basics',
    title: 'Основы продуктового подхода',
    description: 'От задачи пользователя до первой проверенной гипотезы.',
    level: 'Начальный уровень',
    modules: [
      { id: 'discovery', title: 'Пользователь и его задача', description: 'Исследования, интервью и формулировка проблемы.', lessons: 4 },
      { id: 'hypotheses', title: 'Гипотезы и эксперименты', description: 'Как выбрать гипотезу и спланировать проверку.', lessons: 3 },
      { id: 'metrics', title: 'Метрики продукта', description: 'Как измерить результат и принять решение.', lessons: 4 },
    ],
  },
  {
    id: 'typescript-start',
    title: 'TypeScript: первый проект',
    description: 'Типы, структура приложения и интерфейсы в LeCodes.',
    level: 'Начальный уровень',
    modules: [
      { id: 'types', title: 'Типы и данные', description: 'Базовые типы, интерфейсы и коллекции.', lessons: 5 },
      { id: 'sdk-ui', title: 'Интерфейс на LeCodes SDK', description: 'Экраны, компоненты и навигация.', lessons: 4 },
    ],
  },
]

export const demoProfile = { name: 'Студент', role: 'Участник обучения' }
