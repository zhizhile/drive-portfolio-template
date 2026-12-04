const list = document.querySelector('.shots')
const back = document.querySelector('#prev')
const forward = document.querySelector('#next')
let selected = list.querySelector('[aria-pressed=true]')

function update() {
  const cards = Array.from(list.querySelectorAll('.shot'))
  cards.forEach((card, index) => {
    card.setAttribute('aria-pressed', String(card === selected))
    card.querySelector('.sequence').textContent = String(index + 1).padStart(2, '0')
  })
  const position = cards.indexOf(selected)
  document.querySelector('#selected').textContent = `第 ${position + 1} 镜 · ${selected.querySelector('strong').textContent}`
  back.disabled = position === 0
  forward.disabled = position === cards.length - 1
}
list.addEventListener('click', event => {
  const card = event.target.closest('.shot')
  if (!card) return
  selected = card
  update()
})
back.addEventListener('click', () => {
  const row = selected.closest('li')
  if (row.previousElementSibling) list.insertBefore(row, row.previousElementSibling)
  update()
  if (back.disabled) forward.focus()
})
forward.addEventListener('click', () => {
  const row = selected.closest('li')
  if (row.nextElementSibling) list.insertBefore(row.nextElementSibling, row)
  update()
  if (forward.disabled) back.focus()
})
update()
