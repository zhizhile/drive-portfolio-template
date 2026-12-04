const items = [
  { name: '身份证', group: '随身', packed: true },
  { name: '充电线', group: '电子', packed: false },
  { name: '换洗衣物', group: '衣物', packed: true },
  { name: '折叠雨伞', group: '随身', packed: false },
  { name: '牙刷', group: '洗漱', packed: false },
  { name: '水杯', group: '随身', packed: false }
]
let activeFilter = 'all'
const list = document.querySelector('#items')
const checkboxes = items.map(item => {
  const row = document.createElement('li')
  const label = document.createElement('label')
  const input = document.createElement('input')
  const name = document.createElement('span')
  const group = document.createElement('small')
  input.type = 'checkbox'
  input.checked = item.packed
  name.textContent = item.name
  group.textContent = item.group
  label.append(input, name, group)
  row.append(label)
  list.append(row)
  input.addEventListener('change', () => {
    item.packed = input.checked
    render()
    if (row.hidden) (list.querySelector('li:not([hidden]) input') || document.querySelector('[data-filter=todo]')).focus()
  })
  return row
})

function render() {
  const packed = items.filter(item => item.packed).length
  document.querySelector('#progress-text').textContent = packed === items.length ? '全部收好，可以出发了' : `已收好 ${packed} / ${items.length} 件`
  const bar = document.querySelector('progress')
  bar.max = items.length
  bar.value = packed
  checkboxes.forEach((row, index) => { row.hidden = activeFilter === 'todo' && items[index].packed })
  document.querySelector('#empty').hidden = !(activeFilter === 'todo' && packed === items.length)
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === activeFilter))
  })
}

document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter
  render()
}))
render()
