// Escape non alphanumeric chars
App.escape_special_chars = function (s) {
  return s.replace(/[^A-Za-z0-9]/g, `\\$&`)
}

// Remove root url from the start of a url
App.pathname = function (url) {
  try {
    return new URL(url).pathname.replace(/\/$/, ``).replace(/^\//, ``)
  }
  catch (err) {
    return ``
  }
}

// Get first part of a url path, falling back to hostname for root URLs
App.get_unit = function (curl, fallback_url = ``) {
  let unit = curl.split(`/`)[0].split(`?`)[0].split(`#`)[0]

  if (unit) {
    return unit
  }

  if (fallback_url) {
    try {
      return new URL(fallback_url).hostname
    }
    catch (err) {
      return ``
    }
  }

  return ``
}

// Ensure a homepage URL has a scheme before opening it
App.normalize_url_open = function (url) {
  let trimmed = url.trim()

  if (!trimmed) {
    return `https://github.com`
  }

  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    return trimmed
  }

  return `https://${trimmed}`
}

// Check if a URL belongs to the configured homepage
App.matches_homepage = function (url) {
  if (!url || typeof url !== `string`) {
    return false
  }

  let home = App.settings.homepage.trim().replace(/\/+$/, ``).toLowerCase()

  if (!home) {
    return true
  }

  let lower_url = url.toLowerCase()

  if (home.includes(`://`)) {
    if (!lower_url.startsWith(home)) {
      return false
    }

    let next_char = lower_url[home.length]
    return next_char === undefined || next_char === `/` || next_char === `?` || next_char === `#`
  }

  try {
    let parsed = new URL(lower_url)
    let host_and_path = `${parsed.hostname}${parsed.pathname}`.replace(/\/+$/, ``)

    if (!host_and_path.startsWith(home)) {
      return false
    }

    let next_char = host_and_path[home.length]
    return next_char === undefined || next_char === `/`
  }
  catch (err) {
    return lower_url.includes(home)
  }
}

// Open a new tab with a url
App.open_tab = async function (url, close = true) {
  try {
    await browser.tabs.create({url, active: close})

    if (close) {
      window.close()
    }
  }
  catch (err) {
    //
  }
}

// Change the url of the current tab
App.change_url = async function (url, close = true) {
  try {
    let tabs = await browser.tabs.query({active: true, currentWindow: true})

    if (tabs.length === 0) {
      await App.open_tab(url, close)
      return
    }

    await browser.tabs.update(tabs[0].id, {url})

    if (close) {
      window.close()
    }
  }
  catch (err) {
    //
  }
}

// Centralized function to get localStorage objects
App.get_local_storage = function (ls_name) {
  let raw = localStorage.getItem(ls_name)

  if (raw === null) {
    return null
  }

  try {
    return JSON.parse(raw)
  }
  catch (err) {
    localStorage.removeItem(ls_name)
    return null
  }
}

// Centralized function to save localStorage objects
App.save_local_storage = function (ls_name, obj) {
  try {
    localStorage.setItem(ls_name, JSON.stringify(obj))
  }
  catch (err) {
    //
  }
}

// Select a single element
App.el = function (query, root = document) {
  return root.querySelector(query)
}

// Select an array of elements
App.els = function (query, root = document) {
  return Array.from(root.querySelectorAll(query))
}

// Count path segments separated by a delimiter (empty string has level 0)
App.count = function (s, b) {
  if (!s) {
    return 0
  }

  return s.split(b).length
}

// Get hours diff from now for a timestamp in milliseconds
App.get_hours = function (timestamp) {
  return (Date.now() - timestamp) / 1000 / 60 / 60
}

// Get singular or plural
App.plural = function (n, singular, plural) {
  if (n === 1) {
    return `${n} ${singular}`
  }

  return `${n} ${plural}`
}

// Print a message
App.log = function (s) {
  // eslint-disable-next-line no-console
  console.log(s)
}

// Strip query string, hash fragment, and trailing slashes from a url
App.clean_url = function (s) {
  return s.split(`?`)[0].split(`#`)[0].replace(/\/+$/, ``)
}
