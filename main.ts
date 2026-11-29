import { createStarsScreen } from './src/stars/page'
import { loadStarsFonts } from './src/stars/fonts'

loadStarsFonts().then(() => Router.init(createStarsScreen())).catch(error => {
  console.error('Не удалось загрузить шрифты «Продактики»', error)
  Router.init(createStarsScreen())
})
