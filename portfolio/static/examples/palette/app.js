const palettes = {
  sunset: ['#F5D9AF', '#382E42', '#EE8258'],
  bay: ['#CDECE7', '#203F56', '#68B5CA'],
  garden: ['#E2E5B5', '#2F483D', '#E9AAB8']
}
const roles = ['base', 'text', 'accent']
let active = 'sunset'
let swapped = false
const poster = document.querySelector('.poster')
const choices = document.querySelectorAll('[data-palette]')
const toggle = document.querySelector('#swap')

function refresh() {
  const [base, text, accent] = palettes[active]
  const colors = swapped ? [accent, text, base] : [base, text, accent]
  document.querySelectorAll('.swatches > div').forEach((swatch, index) => {
    const color = colors[index]
    poster.style.setProperty(`--${roles[index]}`, color)
    swatch.querySelector('i').style.backgroundColor = color
    swatch.querySelector('dd').textContent = color
  })
  choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.palette === active)))
  toggle.setAttribute('aria-pressed', String(swapped))
}
choices.forEach(button => button.addEventListener('click', () => {
  active = button.dataset.palette
  swapped = false
  refresh()
}))
toggle.addEventListener('click', () => {
  swapped = !swapped
  refresh()
})
refresh()
