const blue = '#0955CC'
const closeIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#52627B" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>'
const cardIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#172039" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>'

export function createCourseCheckout(owner: UIScreen) {
  return (price: number) => {
    const mobile = device.width < 768
    const dialog = mobile ? UIBottomSheet().style({ left: 0, right: 0, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28 })
      : UIModal().style({ width: 440, maxWidth: 'calc(100% - 48px)', borderRadius: 24 })
    dialog.style({ maxHeight: '94%', bgColor: '#FFFFFF', overlayColor: 'rgba(17, 29, 55, 0.48)' })
    owner.widgets.append(dialog)
    const text = (value: string, size = 16, color = '#172039') => UIText(value).style({ fontFamily: 'Inter', fontSize: size, lineHeight: size + 8, color, textWrap: 'wrap' })
    const promo = UIInput({ placeholder: 'Введите код', minHeight: 48, flexGrow: 1, flexBasis: 0, minWidth: 0, px: 12, borderWidth: 1, borderColor: '#CBD6E8', borderRadius: 12, fontSize: 16 })
    const message = text('', 14)
    const total = text('', 24, blue)
    const buttonText = text('', 16, '#FFFFFF')
    const payment = UIColumn().style({ gap: 8 })
    let discounted = false
    let method = ''
    const choices = ([['card', 'Карта', SvgSource(cardIcon)], ['sbp', 'СБП', asset('../../assets/payment/sbp.svg')]] as const).map(([id, name, icon]) => {
      const button = UIButton(UIImage(icon).style({ width: 24, height: 24, objectFit: 'contain' }), text(name, 15))
        .style({ flexGrow: 1, minHeight: 50, gap: 8, px: 8, borderWidth: 1, borderRadius: 12 })
        .onClick(() => { method = id; update() })
      return { id, button }
    })
    payment.setContent([text('Способ оплаты'), UIRow(...choices.map(item => item.button)).style({ width: '100%', gap: 8 })])
    function update() {
      total.text = `${((discounted ? 0 : price) / 100).toLocaleString('ru-RU')} ₽`
      buttonText.text = discounted || price === 0 ? 'Оплатить' : 'Перейти к оплате'
      payment.style({ display: discounted || price === 0 ? 'none' : 'flex' })
      choices.forEach(item => item.button.style({ borderColor: item.id === method ? blue : '#CBD6E8', bgColor: item.id === method ? '#EAF1FF' : '#FFFFFF' }))
    }
    const apply = () => { discounted = promo.value.trim().toUpperCase() === 'HACK2026'; message.text = discounted ? 'Промокод применён. Скидка 100%.' : 'Промокод не найден.'; update() }
    promo.onChange(() => { discounted = false; message.text = ''; update() })
    dialog.append(UIScrollable(UIColumn(
      UIRow(text('Оформление заказа', 22), UIButton(UIImage(SvgSource(closeIcon)).style({ width: 20, height: 20 })).style({ width: 44, height: 44 }).onClick(() => dialog.hide())).style({ justifyContent: 'space-between', alignItems: 'center' }),
      payment, text('Промокод'),
      UIRow(promo, UIButton(text('Применить', 14, blue)).style({ minHeight: 48, px: 10, bgColor: '#EAF1FF', borderRadius: 12 }).onClick(apply)).style({ gap: 8 }),
      message, UIRow(text('Итого'), total).style({ justifyContent: 'space-between', alignItems: 'center' }),
      UIButton(buttonText).style({ width: '100%', minHeight: 48, bgColor: blue, borderRadius: 24 }).onClick(() => {
        if (!discounted && price > 0 && !method) { message.text = 'Выберите способ оплаты.'; return }
        toast('Оформление заказа пока не подключено.')
      }),
    ).style({ width: '100%', p: 20, gap: 12 })).style({ width: '100%', flexShrink: 1 }))
    update()
    dialog.show()
  }
}
