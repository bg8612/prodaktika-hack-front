import { colors } from '../theme'

export function heading(text: string) {
  return UIText(text).style({ fontSize: 28, fontWeight: 700, color: colors.text })
}

export function paragraph(text: string) {
  return UIText(text).style({ fontSize: 16, lineHeight: 24, color: colors.textMuted })
}

export function action(label: string, name: string, onClick: () => void) {
  return UIButton(UIText(label).style({ fontSize: 16, fontWeight: 600, color: '#FFFFFF' }))
    .style({ bgColor: colors.accent, borderRadius: 12, px: 20, py: 14, minHeight: 48, $pressed: { opacity: 0.8 } })
    .named(name)
    .onClick(onClick)
}

export function card(...children: UINode[]) {
  return UIColumn(...children).style({ bgColor: colors.surface, borderRadius: 16, p: 20, gap: 12 })
}

export function page(title: string, subtitle: string, ...children: UINode[]) {
  return UIScreen(
    UIColumn(heading(title), paragraph(subtitle)).style({ px: 'comfort-x', py: 20, gap: 8 }),
    UIScrollable(
      UIColumn(...children).style({ width: '100%', maxWidth: 880, alignSelf: 'center', gap: 16 }),
    ).style({ flexGrow: 1, px: 'comfort-x', pb: 'comfort-bottom' }),
  ).style({ bgColor: colors.bg, pt: 'safe-top' })
}
