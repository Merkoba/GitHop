// Add buttons next to the filter
App.make_buttons = function () {
  let buttons = App.el(`#buttons`)

  function click_single (btn) {
    if (btn.activated) {
      let num = App.get_active_buttons().length

      if (num === 1) {
        click_toggle(btn)
        return
      }
    }

    App.activate_single_button(btn)
    App.do_filter()
    App.focus_filter()
  }

  function click_toggle (btn) {
    App.toggle_activate_button(btn)
    App.do_filter()
    App.focus_filter()
  }

  for (let button of App.buttons) {
    button.activated = false
    let el = document.createElement(`button`)
    el.type = `button`
    el.textContent = button.name
    el.classList.add(`button`)
    el.setAttribute(`aria-pressed`, `false`)

    if (button.tooltip) {
      el.title = button.tooltip
    }
    else {
      let titles = []

      if (button.path !== undefined) {
        titles.push(`Path: ${button.path}`)
      }

      if (button.level !== undefined) {
        titles.push(`Level: ${button.level}`)
      }

      if (button.hours !== undefined) {
        titles.push(`Last ${button.hours}h`)
      }

      if (button.title !== undefined) {
        titles.push(`Title: ${button.title}`)
      }

      el.title = titles.join(` | `)
    }

    // Avoid reference problems
    let btn = button

    el.addEventListener(`click`, function (e) {
      if (e.shiftKey) {
        click_toggle(btn)
      }
      else {
        click_single(btn)
      }
    })

    button.element = el
    buttons.append(el)
  }
}

// Get remembered mode state
App.get_button_state = function () {
  let stored = App.get_local_storage(App.ls_button_state)

  if (!Array.isArray(stored)) {
    App.button_state = []
    return
  }

  App.button_state = stored
  let saved = stored.slice()

  for (let name of saved) {
    let btn = App.get_button(name)

    if (btn && !btn.activated) {
      App.toggle_activate_button(btn, false)
    }
  }

  App.update_button_state()
}

// Saves the last mode localStorage object
App.save_button_state = function () {
  App.save_local_storage(App.ls_button_state, App.button_state)
}

// Prepare buttons
App.setup_buttons = function () {
  App.make_buttons()
  App.get_button_state()

  let buttons = App.el(`#buttons`)
  let left = App.el(`#buttons_left`)
  let right = App.el(`#buttons_right`)

  buttons.addEventListener(`wheel`, function (e) {
    if (e.deltaY === 0) {
      return
    }

    e.preventDefault()

    if (e.deltaY > 0) {
      App.scroll_buttons_right()
    }
    else {
      App.scroll_buttons_left()
    }
  }, {passive: false})

  left.addEventListener(`click`, function () {
    App.scroll_buttons_left()
  })

  right.addEventListener(`click`, function () {
    App.scroll_buttons_right()
  })
}

// Show or hide button bar scroll arrows based on actual overflow
App.update_button_scroll_arrows = function () {
  let buttons = App.el(`#buttons`)
  let left = App.el(`#buttons_left`)
  let right = App.el(`#buttons_right`)

  left.classList.add(`hidden`)
  right.classList.add(`hidden`)

  if (buttons.scrollWidth > buttons.clientWidth + 1) {
    left.classList.remove(`hidden`)
    right.classList.remove(`hidden`)
  }
}

// Scroll buttons to the right
App.scroll_buttons_right = function () {
  App.el(`#buttons`).scrollLeft += 100
}

// Scroll buttons to the left
App.scroll_buttons_left = function () {
  App.el(`#buttons`).scrollLeft -= 100
}

// Activate or de-activate a button
App.toggle_activate_button = function (button, save = true) {
  if (button.activated) {
    button.element.classList.remove(`highlighted`)
  }
  else {
    button.element.classList.add(`highlighted`)
    button.element.scrollIntoView({block: `nearest`, inline: `nearest`})
  }

  button.activated = !button.activated
  button.element.setAttribute(`aria-pressed`, String(button.activated))

  if (save) {
    App.update_button_state()
  }
}

// Get active mode by checking buttons
App.get_active_mode = function (mode) {
  let modes = []

  for (let button of App.buttons) {
    if (button.activated && (mode in button)) {
      modes.push(button[mode])
    }
  }

  return modes
}

// Update button state
App.update_button_state = function () {
  App.button_state = []

  for (let button of App.buttons) {
    if (button.activated) {
      App.button_state.push(button.name)
    }
  }

  App.save_button_state()
}

// De-activate all buttons
App.deactivate_all_buttons = function () {
  let changed = false

  for (let button of App.buttons) {
    if (button.activated) {
      App.toggle_activate_button(button, false)
      changed = true
    }
  }

  if (changed) {
    App.update_button_state()
  }
}

// Get button by name
App.get_button = function (name) {
  for (let button of App.buttons) {
    if (button.name === name) {
      return button
    }
  }
}

// Make only one button active
App.activate_single_button = function (button) {
  App.deactivate_all_buttons()
  App.toggle_activate_button(button)
}

// Get a list with active buttons
App.get_active_buttons = function () {
  return App.buttons.filter(x => x.activated)
}
