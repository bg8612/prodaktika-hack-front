export interface Layer {
  id: string
  n: string
  s: UIContainerStyle & UITextStyle
  text?: string
  runs?: { text: string; weight: number; italic: boolean; color: string }[]
  image?: string
  svg?: string
  children: Layer[]
}
export interface Layout { width: number; height: number; tree: Layer }
