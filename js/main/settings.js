// Information
App.name = `GitHop`

// localStorage settings
App.ls_favorites = `favorites_v1`
App.ls_button_state = `button_state_v1`
App.ls_settings = `settings_v1`

// Check if a value is a plain non-null object
App.is_plain_object = function (val) {
  return val !== null && typeof val === `object` && !Array.isArray(val)
}

// Show an inline error message in the editor
App.show_editor_message = function (msg) {
  let el = App.el(`#editor_message`)

  if (!el) {
    return
  }

  el.textContent = msg
  el.classList.remove(`hidden`)
}

// Clear the inline error message in the editor
App.clear_editor_message = function () {
  let el = App.el(`#editor_message`)

  if (!el) {
    return
  }

  el.textContent = ``
  el.classList.add(`hidden`)
}

// Reset the two-step Defaults confirmation button
App.reset_defaults_button = function () {
  let btn = App.el(`#editor_defaults`)
  App.defaults_armed = false

  if (App.defaults_timer) {
    clearTimeout(App.defaults_timer)
    App.defaults_timer = undefined
  }

  if (btn) {
    btn.textContent = `Defaults`
    btn.classList.remove(`danger`)
  }
}

// Validate and save the current editor contents
App.save_editor = function () {
  if (!App.nice_editor) {
    return
  }

  let value = App.nice_editor.getValue()
  App.clear_editor_message()

  if (App.original_editor_value === value) {
    App.hide_editor()
    return
  }

  let obj

  try {
    obj = JSON.parse(value)
  }
  catch (parse_err) {
    try {
      // Try to repair invalid JSON automatically
      let repaired = App.json_repair(value)
      obj = JSON.parse(repaired)
    }
    catch (repair_err) {
      App.show_editor_message(`Invalid JSON: ${parse_err.message}`)
      App.nice_editor.focus()
      return
    }
  }

  if (App.check_setting_types(obj, true)) {
    App.nice_editor.focus()
    return
  }

  // Fill any omitted settings with defaults and preserve canonical key order
  for (let p in App.default_settings) {
    if (obj[p] === undefined) {
      obj[p] = structuredClone(App.default_settings[p])
    }
  }

  App.save_settings(App.order_settings(obj), true)
}

// Setup the settings editor
App.start_nice_editor = function () {
  App.nice_editor = ace.edit(`editor`)

  App.nice_editor.session.setOptions({
    mode: `ace/mode/json`,
    tabSize: 2,
  })

  App.nice_editor.session.on(`change`, function () {
    App.clear_editor_message()
  })

  App.el(`#editor_done`).addEventListener(`click`, function () {
    App.save_editor()
  })

  App.el(`#editor_cancel`).addEventListener(`click`, function () {
    App.hide_editor()
  })

  App.el(`#editor_defaults`).addEventListener(`click`, function () {
    if (App.defaults_armed) {
      App.reset_defaults_button()
      App.save_settings(structuredClone(App.default_settings), true)
      return
    }

    let btn = App.el(`#editor_defaults`)
    App.defaults_armed = true
    btn.textContent = `Confirm Defaults?`
    btn.classList.add(`danger`)

    App.defaults_timer = setTimeout(function () {
      App.reset_defaults_button()
    }, 4000)
  })

  App.el(`#editor_help`).addEventListener(`click`, function () {
    let panel = App.el(`#editor_help_panel`)

    if (panel.classList.contains(`hidden`)) {
      App.show_help()
    }
    else {
      App.hide_help()
    }
  })

  App.el(`#editor_help_close`).addEventListener(`click`, function () {
    App.hide_help()
  })
}

// Show the editor
App.show_editor = function () {
  App.editor_on = true

  if (!App.nice_editor) {
    App.start_nice_editor()
  }

  App.clear_editor_message()
  App.hide_help()
  App.reset_defaults_button()

  let ver = ``

  if (typeof browser !== `undefined` && browser.runtime && browser.runtime.getManifest) {
    ver = browser.runtime.getManifest().version
  }

  let info = ver ? `${App.name} v${ver}` : App.name
  App.el(`#editor_info`).textContent = info

  App.el(`#main`).classList.add(`hidden`)
  App.el(`#editor_container`).classList.remove(`hidden`)

  let value = JSON.stringify(App.settings, undefined, 2)

  App.nice_editor.setValue(value)
  App.nice_editor.clearSelection()
  App.nice_editor.gotoLine(1)
  App.nice_editor.resize()
  App.nice_editor.focus()

  App.original_editor_value = App.nice_editor.getValue()
}

// Hide the editor
App.hide_editor = function () {
  App.editor_on = false
  App.clear_editor_message()
  App.hide_help()
  App.reset_defaults_button()
  App.el(`#main`).classList.remove(`hidden`)
  App.el(`#editor_container`).classList.add(`hidden`)
  App.focus_filter()
}

// These buttons are always present
App.buttons_core = {
  Favorites: {name: `Favorites`, mode: `favorites`, tooltip: `Favorite items. Click an item's icon to toggle`},
}

// Initialize default settings and load persisted settings
App.setup_settings = function () {
  App.default_settings = {
    theme: `dark`,
    homepage: `https://github.com`,
    max_results: 1000,
    history_months: 12,
    text_mode: `title`,
    max_text_length: 250,
    max_favorites: 200,
    show_tabs: true,
    show_history: true,
    tab_icon: `\uD83D\uDFE2`,
    history_icon: ``,
    new_tab: false,
    focus_tab: true,
    buttons: [
      {name: `Commits`, path: `/commit/`},
      {name: `Issues`, path: `/issues/`},
      {name: `Discussions`, path: `/discussions/`},
      {name: `Pulls`, path: `/pull/`},
      {name: `Tags`, path: `/tag/`},
      {name: `Day`, hours: 24},
      {name: `1`, level: 1},
      {name: `2`, level: 2},
    ],
  }

  App.get_settings()
}

// Get the saved settings
App.get_settings = function () {
  let stored = App.get_local_storage(App.ls_settings)
  let save = false

  if (!App.is_plain_object(stored)) {
    App.settings = structuredClone(App.default_settings)
    save = true
  }
  else {
    App.settings = stored
  }

  for (let p in App.default_settings) {
    if (App.settings[p] === undefined) {
      App.settings[p] = structuredClone(App.default_settings[p])
      App.log(`Setting '${p}' set to default`)
      save = true
    }
  }

  for (let p in App.settings) {
    if (App.default_settings[p] === undefined) {
      delete App.settings[p]
      App.log(`Setting '${p}' removed`)
      save = true
    }
  }

  if (App.check_setting_types(App.settings)) {
    save = true
  }

  if (save) {
    App.settings = App.order_settings(App.settings)
    App.save_settings(App.settings)
  }

  let buttons = []

  if (App.settings.max_favorites > 0) {
    buttons.push(App.buttons_core.Favorites)
  }

  buttons.push(...App.settings.buttons)
  App.buttons = structuredClone(buttons)
}

// Save settings obj
App.save_settings = function (obj, restart = false) {
  App.save_local_storage(App.ls_settings, obj)

  if (restart) {
    window.location.reload()
  }
}

// Order the settings object
App.order_settings = function (obj) {
  return {
    theme: obj.theme,
    homepage: obj.homepage,
    max_results: obj.max_results,
    history_months: obj.history_months,
    text_mode: obj.text_mode,
    max_text_length: obj.max_text_length,
    max_favorites: obj.max_favorites,
    show_tabs: obj.show_tabs,
    show_history: obj.show_history,
    tab_icon: obj.tab_icon,
    history_icon: obj.history_icon,
    new_tab: obj.new_tab,
    focus_tab: obj.focus_tab,
    buttons: obj.buttons,
  }
}

// Show the inline help panel inside the editor
App.show_help = function () {
  App.el(`#editor_help_panel`).classList.remove(`hidden`)
}

// Hide the inline help panel inside the editor
App.hide_help = function () {
  let panel = App.el(`#editor_help_panel`)

  if (panel) {
    panel.classList.add(`hidden`)
  }
}

// Validate a custom buttons array, returning an error message or empty string
App.validate_buttons = function (buttons) {
  if (!Array.isArray(buttons)) {
    return `Invalid value for "buttons". It must be an array of button objects.`
  }

  for (let i = 0; i < buttons.length; i++) {
    let btn = buttons[i]

    if (!App.is_plain_object(btn)) {
      return `Invalid button at index ${i}. Each button must be an object.`
    }

    if (typeof btn.name !== `string` || !btn.name.trim()) {
      return `Invalid button at index ${i}. Each button must have a non-empty "name" string.`
    }

    if (btn.path !== undefined && typeof btn.path !== `string`) {
      return `Invalid "path" on button "${btn.name}". It must be a string.`
    }

    if (btn.title !== undefined && typeof btn.title !== `string`) {
      return `Invalid "title" on button "${btn.name}". It must be a string.`
    }

    if (btn.tooltip !== undefined && typeof btn.tooltip !== `string`) {
      return `Invalid "tooltip" on button "${btn.name}". It must be a string.`
    }

    if (btn.hours !== undefined && (typeof btn.hours !== `number` || !Number.isFinite(btn.hours) || btn.hours < 0)) {
      return `Invalid "hours" on button "${btn.name}". It must be a number >= 0.`
    }

    if (btn.level !== undefined && (typeof btn.level !== `number` || !Number.isInteger(btn.level) || btn.level < 0)) {
      return `Invalid "level" on button "${btn.name}". It must be an integer >= 0.`
    }
  }

  return ``
}

// Validate setting types and bounds
App.check_setting_types = function (obj, do_error = false) {
  if (!App.is_plain_object(obj)) {
    if (do_error) {
      App.show_editor_message(`Settings must be a JSON object.`)
    }

    return true
  }

  let changed = false

  function fail (key, msg) {
    if (do_error) {
      App.show_editor_message(msg)
      return true
    }

    if (key in App.default_settings) {
      obj[key] = structuredClone(App.default_settings[key])
    }
    else {
      delete obj[key]
    }

    App.log(msg)
    changed = true
    return false
  }

  for (let key in obj) {
    if (!(key in App.default_settings)) {
      if (fail(key, `Unknown setting "${key}".`)) {
        return true
      }

      continue
    }

    let val = obj[key]
    let expected = typeof App.default_settings[key]

    if (key === `buttons`) {
      let err = App.validate_buttons(val)

      if (err && fail(key, err)) {
        return true
      }

      continue
    }

    if (typeof val !== expected) {
      if (fail(key, `Invalid type for "${key}". Expected ${expected}.`)) {
        return true
      }

      continue
    }

    if (key === `theme` && val !== `dark` && val !== `light`) {
      if (fail(key, `Invalid value for "theme". Use "dark" or "light".`)) {
        return true
      }
    }
    else if (key === `text_mode` && val !== `title` && val !== `url`) {
      if (fail(key, `Invalid value for "text_mode". Use "title" or "url".`)) {
        return true
      }
    }
    else if ((key === `max_results` || key === `max_text_length`) && (!Number.isInteger(val) || val < 1)) {
      if (fail(key, `Invalid value for "${key}". Must be an integer >= 1.`)) {
        return true
      }
    }
    else if (key === `max_favorites` && (!Number.isInteger(val) || val < 0)) {
      if (fail(key, `Invalid value for "max_favorites". Must be an integer >= 0.`)) {
        return true
      }
    }
    else if (key === `history_months` && (!Number.isFinite(val) || val < 0)) {
      if (fail(key, `Invalid value for "history_months". Must be a number >= 0.`)) {
        return true
      }
    }
  }

  return changed
}
