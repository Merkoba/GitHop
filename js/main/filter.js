// Filter the list with the filter's value
App.do_filter = function (value = ``) {
  let filter_start = Date.now()

  if (App.selected_item && App.selected_item.element) {
    App.selected_item.element.classList.remove(`selected`)
  }

  App.selected_item = undefined

  if (value) {
    App.el(`#filter`).value = value
  }
  else {
    value = App.el(`#filter`).value.trim()
  }

  let path
  let level
  let hours
  let title
  let modes = []
  let favorite_urls

  if (App.get_active_mode(`mode`).includes(`favorites`)) {
    modes.push(`favorites`)
    favorite_urls = new Set(App.favorites.map(x => x.url.toLowerCase()))
  }

  let active_paths = App.get_active_mode(`path`)

  if (active_paths.length > 0) {
    modes.push(`path`)
    path = active_paths.map(x => x.toLowerCase())
  }

  let active_titles = App.get_active_mode(`title`)

  if (active_titles.length > 0) {
    modes.push(`title`)
    title = active_titles.map(x => x.toLowerCase())
  }

  let active_hours = App.get_active_mode(`hours`)

  if (active_hours.length > 0) {
    modes.push(`hours`)
    hours = active_hours
  }

  let active_levels = App.get_active_mode(`level`)

  if (active_levels.length > 0) {
    modes.push(`level`)
    level = active_levels
  }

  let words = value.toLowerCase().split(/\s+/).filter(x => x !== ``)
  let selected = false
  let visible_count = 0

  function matches (item) {
    if (words.length === 0) {
      return true
    }

    return words.every(x => item.title_lower.includes(x) || item.url_lower.includes(x))
  }

  function check_modes (item) {
    if (!matches(item)) {
      return false
    }

    if (modes.includes(`favorites`)) {
      if (!favorite_urls.has(item.url_lower)) {
        return false
      }
    }

    if (modes.includes(`path`)) {
      if (!path.every(x => item.url_lower.includes(x))) {
        return false
      }
    }

    if (modes.includes(`title`)) {
      if (!title.every(x => item.title_lower.includes(x))) {
        return false
      }
    }

    if (modes.includes(`hours`)) {
      let d = App.get_hours(item.date)

      if (!hours.every(x => d <= x)) {
        return false
      }
    }

    if (modes.includes(`level`)) {
      let lvl = App.count(item.clean_url, `/`)

      if (!level.includes(lvl)) {
        return false
      }
    }

    return true
  }

  for (let item of App.items) {
    if (check_modes(item)) {
      App.show_item(item)
      visible_count += 1

      if (!selected) {
        App.select_item(item, false)
        selected = true
      }
    }
    else {
      App.hide_item(item)
    }
  }

  let list = App.el(`#list`)
  list.scrollTop = 0

  App.update_list_status(visible_count, modes)

  // Check performance
  let d = Date.now() - filter_start
  App.log(`Filter Time: ${d}`)
}

// Update empty state and item count indicator
App.update_list_status = function (visible_count, modes) {
  let empty = App.el(`#empty_state`)
  let count = App.el(`#status_count`)
  let total = App.items.length

  if (empty) {
    if (visible_count === 0) {
      if (total === 0) {
        empty.textContent = `No visited pages found for ${App.settings.homepage}`
      }
      else if (modes.includes(`favorites`)) {
        empty.textContent = `No favorite items match. Click an item icon to star it.`
      }
      else {
        empty.textContent = `No matching items`
      }

      empty.classList.remove(`hidden`)
    }
    else {
      empty.classList.add(`hidden`)
    }
  }

  if (count) {
    if (visible_count === total) {
      count.textContent = App.plural(total, `item`, `items`)
    }
    else {
      count.textContent = `${visible_count} / ${App.plural(total, `item`, `items`)}`
    }
  }
}

// Clear filter
App.clear_filter = function () {
  App.el(`#filter`).value = ``
}

// Focus the filter
App.focus_filter = function () {
  App.el(`#filter`).focus()
}

// Prepare filter buttons
App.setup_filter = function () {
  // When a user types something
  App.el(`#filter`).addEventListener(`input`, function () {
    if (App.editor_on) {
      return
    }

    App.do_filter()
  })

  // When the filter all button is pressed
  App.el(`#filter_btn_all`).addEventListener(`click`, function () {
    App.show_all()
  })

  // When the filter home button is pressed
  let home_btn = App.el(`#filter_btn_home`)

  home_btn.addEventListener(`click`, function () {
    App.open_tab(App.normalize_url_open(App.settings.homepage))
  })

  home_btn.addEventListener(`auxclick`, function (e) {
    if (e.button === 1) {
      e.preventDefault()
      App.open_tab(App.normalize_url_open(App.settings.homepage), false)
    }
  })

  // When the filter editor button is pressed
  App.el(`#filter_btn_editor`).addEventListener(`click`, function () {
    App.show_editor()
  })

  App.focus_filter()
}

// Clear filter and buttons
App.show_all = function () {
  App.deactivate_all_buttons()
  App.clear_filter()
  App.do_filter()
  App.focus_filter()
}
