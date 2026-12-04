import { Events } from '../Events.js'

export class InteractiveButtons
{
    constructor()
    {
        this.events = new Events()
        this.active = false
        this.element = document.querySelector('.js-touch-buttons')
        this.overlay = this.element.querySelector('.js-overlay')
        this.list = new Set()

        this.setItems()
    }

    setItems()
    {
        this.items = new Map()
        const buttons = this.element.querySelectorAll('.js-button')
        const labels = { interact: '互动', unstuck: '回到路上', previous: '上一个', next: '下一个', open: '查看详情', close: '关闭' }

        for(const button of buttons)
        {
            const item = {
                name: button.dataset.name,
                visible: false,
                element: button
            }
            if(labels[item.name])
            {
                item.element.setAttribute('aria-label', labels[item.name])
                item.element.setAttribute('title', labels[item.name])
                if(item.name === 'interact' || item.name === 'unstuck')
                    item.element.textContent = labels[item.name]
            }
            
            this.items.set(item.name, item)

            item.element.addEventListener('click', () =>
            {
                this.events.trigger('click', [ item.name ])
                this.events.trigger(item.name)
            })
        }
    }

    updateItems()
    {
        let visibleCount = 0

        this.items.forEach((item) =>
        {
            if(this.list.has(item.name))
            {
                if(!item.visible)
                {
                    item.visible = true 
                    item.element.classList.add('is-visible')
                }

                visibleCount++
            }
            else
            {
                if(item.visible)
                {
                    item.visible = false 
                    item.element.classList.remove('is-visible')
                }
            }
        })

        if(visibleCount)
        {
            this.overlay.classList.add('is-visible')
        }
        else
        {
            this.overlay.classList.remove('is-visible')
        }
    }

    addItems(list = [])
    {
        for(const itemName of list)
            this.list.add(itemName)

        this.updateItems()
    }

    removeItems(list = [])
    {
        for(const itemName of list)
            this.list.delete(itemName)

        this.updateItems()
    }

    clearItems()
    {
        this.list.clear()

        this.updateItems()
    }

    activate()
    {
        if(this.active)
            return

        this.active = true
        this.element.classList.add('is-active')
    }

    deactivate()
    {
        if(!this.active)
            return

        this.active = false
        this.element.classList.remove('is-active')
    }
}
