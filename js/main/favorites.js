// Get favorite local storage
App.setup_favorites = function () {
  let stored = App.get_local_storage(App.ls_favorites)

  if (!Array.isArray(stored)) {
    App.favorites = []
    return
  }

  let seen = new Set()
  let cleaned = []

  for (let entry of stored) {
    if (!entry || typeof entry.url !== `string` || !entry.url.trim()) {
      continue
    }

    let url = App.clean_url(entry.url)
    let key = url.toLowerCase()

    if (seen.has(key)) {
      continue
    }

    seen.add(key)

    cleaned.push({
      title: typeof entry.title === `string` ? entry.title : url,
      url,
    })

    if (cleaned.length >= App.settings.max_favorites) {
      break
    }
  }

  App.favorites = cleaned
}

// Saves the favorite localStorage object
App.save_favorites = function () {
  App.save_local_storage(App.ls_favorites, App.favorites)
}

// Add a favorite item
App.add_favorite = function (item) {
  if (App.settings.max_favorites <= 0) {
    return
  }

  let item_key = item.url.toLowerCase()

  // Remove existing entry first so it moves to the front
  for (let i = 0; i < App.favorites.length; i++) {
    if (App.favorites[i].url.toLowerCase() === item_key) {
      App.favorites.splice(i, 1)
      break
    }
  }

  item.favorite = true
  item.element.classList.add(`favorite`)

  let o = {
    title: item.title,
    url: item.url,
  }

  App.favorites.unshift(o)

  let removed = App.favorites.slice(App.settings.max_favorites)
  App.favorites = App.favorites.slice(0, App.settings.max_favorites)

  // Remove items that were evicted past max_favorites
  for (let r of removed) {
    let r_item = App.get_item_by_url(r.url)

    if (r_item) {
      r_item.favorite = false
      r_item.element.classList.remove(`favorite`)
    }
  }

  App.save_favorites()

  if (App.get_active_mode(`mode`).includes(`favorites`)) {
    App.do_filter()
  }
}

// Remove a favorite item
App.remove_favorite = function (item) {
  item.favorite = false
  item.element.classList.remove(`favorite`)

  let item_key = item.url.toLowerCase()

  for (let i = 0; i < App.favorites.length; i++) {
    let it = App.favorites[i]

    if (it.url.toLowerCase() === item_key) {
      App.favorites.splice(i, 1)
      App.save_favorites()
      break
    }
  }

  if (App.get_active_mode(`mode`).includes(`favorites`)) {
    App.do_filter()
  }
}
