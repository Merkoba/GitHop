App.setup_list = function () {
  let list = App.el(`#list`)

  // When list items are clicked
  list.addEventListener(`click`, function (e) {
    let el = e.target.closest(`.item`)

    if (!el) {
      return
    }

    let item = App.items[el.dataset.index]

    if (!item) {
      return
    }

    if (e.target.closest(`.item_icon`)) {
      if (App.settings.max_favorites > 0) {
        if (item.favorite) {
          App.remove_favorite(item)
        }
        else {
          App.add_favorite(item)
        }
      }
    }
    else {
      App.resolve_open(item)
    }
  })

  // Prevent Firefox middle-click autoscroll on items
  list.addEventListener(`mousedown`, function (e) {
    if (e.button === 1 && e.target.closest(`.item`)) {
      e.preventDefault()
    }
  })

  // Open in a background tab on middle-click only
  list.addEventListener(`auxclick`, function (e) {
    if (e.button !== 1) {
      return
    }

    let el = e.target.closest(`.item`)

    if (!el) {
      return
    }

    let item = App.items[el.dataset.index]

    if (!item) {
      return
    }

    e.preventDefault()
    App.open_tab(item.url, false)
  })

  // Select hovered item only when the pointer actually moves
  list.addEventListener(`mousemove`, function (e) {
    let el = e.target.closest(`.item`)

    if (!el) {
      return
    }

    let item = App.items[el.dataset.index]

    if (item && item !== App.selected_item) {
      App.select_item(item, false)
    }
  })
}
