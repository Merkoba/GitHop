// Setup items
App.setup_items = function () {
  App.start_item_observer()
}

// Get items from open tabs and browser history
App.get_items = async function () {
  App.items = []
  App.item_urls = new Set()

  if (App.settings.show_tabs) {
    try {
      let tabs = await browser.tabs.query({currentWindow: true})
      tabs = tabs.filter(x => App.matches_homepage(x.url))
      App.process_items(tabs, `tabs`)
    }
    catch (err) {
      App.log(`Failed to read tabs: ${err}`)
    }
  }

  if (App.settings.show_history) {
    try {
      let search_text = App.settings.homepage.trim().replace(/\/+$/, ``)
      let start_time = 0

      if (App.settings.history_months > 0) {
        start_time = Math.max(0, Date.now() - (1000 * 60 * 60 * 24 * 30 * App.settings.history_months))
      }

      let history = await browser.history.search({
        text: search_text,
        maxResults: App.settings.max_results,
        startTime: start_time,
      })

      history = history.filter(x => App.matches_homepage(x.url))
      App.process_items(history, `history`)
    }
    catch (err) {
      App.log(`Failed to read history: ${err}`)
    }
  }

  App.after_process()
}

// When results are found
App.process_items = function (items, from) {
  let favorite_urls = new Set(App.favorites.map(x => x.url.toLowerCase()))
  let list = App.el(`#list`)
  let fragment = document.createDocumentFragment()
  let i = App.items.length
  let now = Date.now()

  for (let item of items) {
    if (!item || typeof item.url !== `string` || !item.url) {
      continue
    }

    let curl = App.pathname(item.url)
    let url = App.clean_url(item.url)
    let url_lower = url.toLowerCase()

    if (App.item_urls.has(url_lower)) {
      continue
    }

    App.item_urls.add(url_lower)

    let el = document.createElement(`div`)
    el.classList.add(`item`)
    el.classList.add(`hidden`)
    el.dataset.index = i
    App.item_observer.observe(el)

    let title = item.title || curl || url

    let obj = {
      index: i,
      title,
      title_lower: title.toLowerCase(),
      url,
      url_lower,
      clean_url: curl,
      favorite: favorite_urls.has(url_lower),
      created: false,
      filled: false,
      hidden: true,
      date: item.lastVisitTime || now,
      element: el,
      id: item.id,
      from,
    }

    App.items.push(obj)
    fragment.append(el)
    i += 1
  }

  list.append(fragment)
}

App.after_process = function () {
  // Initial filter
  App.do_filter()
}

// Start intersection observer to check visibility
// Used for lazy-loading components
App.start_item_observer = function () {
  let options = {
    root: App.el(`#list`),
    rootMargin: `40px`,
    threshold: 0.05,
  }

  App.item_observer = new IntersectionObserver(function (entries) {
    for (let entry of entries) {
      if (!entry.isIntersecting) {
        continue
      }

      let item = App.items[entry.target.dataset.index]

      if (item && item.created && !item.hidden && !item.filled) {
        App.fill_item_element(item)
        App.item_observer.unobserve(entry.target)
      }
    }
  }, options)
}

// Create an item element
App.create_item_element = function (item) {
  let icon = document.createElement(`canvas`)
  icon.classList.add(`item_icon`)
  icon.width = 25
  icon.height = 25

  if (App.settings.max_favorites > 0) {
    icon.title = `Click to toggle favorite`
  }

  item.element.append(icon)

  let text = document.createElement(`div`)
  text.classList.add(`item_text`)

  let text_content

  if (App.settings.text_mode === `url`) {
    text_content = item.clean_url || item.url
  }
  else {
    text_content = item.title || item.clean_url || item.url
  }

  text_content = text_content.trim()

  if (text_content.length > App.settings.max_text_length) {
    text_content = `${text_content.substring(0, App.settings.max_text_length).trim()}\u2026`
  }

  let prefix = ``

  if (item.from === `tabs` && App.settings.tab_icon) {
    prefix = `${App.settings.tab_icon}\u00A0\u00A0`
  }
  else if (item.from === `history` && App.settings.history_icon) {
    prefix = `${App.settings.history_icon}\u00A0\u00A0`
  }

  text.textContent = `${prefix}${text_content}`

  item.element.append(text)
  item.created = true
}

// Fully create the item element
App.fill_item_element = function (item) {
  if (App.settings.text_mode === `url`) {
    item.element.title = item.title
  }
  else {
    item.element.title = item.url
  }

  if (App.settings.max_favorites > 0 && item.favorite) {
    item.element.classList.add(`favorite`)
  }

  let icon = App.el(`.item_icon`, item.element)
  jdenticon.update(icon, App.get_unit(item.clean_url, item.url).toLowerCase())

  item.filled = true
}

// Get next item that is visible
App.get_next_visible_item = function (o_item) {
  let waypoint = !o_item

  for (let i = 0; i < App.items.length; i++) {
    let item = App.items[i]

    if (waypoint) {
      if (item.created && !item.hidden) {
        return item
      }
    }

    if (item === o_item) {
      waypoint = true
    }
  }
}

// Get prev item that is visible
App.get_prev_visible_item = function (o_item) {
  let waypoint = !o_item

  for (let i = App.items.length - 1; i >= 0; i--) {
    let item = App.items[i]

    if (waypoint) {
      if (item.created && !item.hidden) {
        return item
      }
    }

    if (item === o_item) {
      waypoint = true
    }
  }
}

// Hide all items
App.hide_all_items = function () {
  for (let item of App.items) {
    App.hide_item(item)
  }
}

// Get an item by its URL (case-insensitive)
App.get_item_by_url = function (url) {
  let key = url.toLowerCase()

  for (let item of App.items) {
    if (item.url_lower === key) {
      return item
    }
  }
}

// Make item visible
App.show_item = function (item) {
  item.hidden = false

  if (!item.created) {
    App.create_item_element(item)
  }

  item.element.classList.remove(`hidden`)
}

// Make an item not visible
App.hide_item = function (item) {
  item.hidden = true

  if (!item.created) {
    return
  }

  item.element.classList.add(`hidden`)
}

// Make an item selected and unselect the previous one
App.select_item = function (s_item, scroll = true) {
  if (App.selected_item && App.selected_item.element) {
    App.selected_item.element.classList.remove(`selected`)
  }

  App.selected_item = s_item

  if (!App.selected_item) {
    return
  }

  App.selected_item.element.classList.add(`selected`)

  if (scroll) {
    App.selected_item.element.scrollIntoView({block: `nearest`})
  }
}

// Resolve how to open an item
App.resolve_open = async function (item) {
  if (App.settings.focus_tab && item.from === `tabs`) {
    let focused = await App.focus_tab(item.id)

    if (focused) {
      window.close()
      return
    }
  }

  if (App.settings.new_tab) {
    await App.open_tab(item.url)
  }
  else {
    await App.change_url(item.url)
  }
}

// Focus an open tab, returning false if it no longer exists
App.focus_tab = async function (id) {
  try {
    await browser.tabs.update(id, {active: true})
    return true
  }
  catch (err) {
    return false
  }
}
