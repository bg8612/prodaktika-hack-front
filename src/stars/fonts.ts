export function loadStarsFonts() {
  return Promise.all([
    registerFont('Inter', asset('../../assets/fonts/Inter-Regular.woff2'), { weight: 400 }),
    registerFont('Inter', asset('../../assets/fonts/Inter-Medium.woff2'), { weight: 500 }),
    registerFont('Inter', asset('../../assets/fonts/Inter-SemiBold.woff2'), { weight: 600 }),
    registerFont('Inter', asset('../../assets/fonts/Inter-Bold.woff2'), { weight: 700 }),
    registerFont('Inter', asset('../../assets/fonts/Inter-Black.woff2'), { weight: 900 }),
    registerFont('Inter', asset('../../assets/fonts/Inter-Italic.woff2'), { weight: 400, style: 'italic' }),
    registerFont('Inter', asset('../../assets/fonts/Inter-SemiBoldItalic.woff2'), { weight: 600, style: 'italic' }),
  ])
}
