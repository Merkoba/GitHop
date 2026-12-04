// Arrange items depending on space and set the dark or light theme
App.setup_ui = function () {
  if (App.settings.theme === `light`) {
    App.set_css_var(`font_color`, `#1a1f29`)
    App.set_css_var(`muted_color`, `#636c7e`)
    App.set_css_var(`background_color`, `#f6f7f9`)
    App.set_css_var(`surface_color`, `#ffffff`)
    App.set_css_var(`border_color`, `#d4d8e0`)
    App.set_css_var(`selected_background_color`, `#e8f1fd`)
    App.set_css_var(`selected_border_color`, `#2563eb`)
    App.set_css_var(`filter_background_color`, `#ffffff`)
    App.set_css_var(`filter_font_color`, `#1a1f29`)
    App.set_css_var(`button_bg`, `#ffffff`)
    App.set_css_var(`button_hover_bg`, `#edf0f5`)
    App.set_css_var(`button_font_color`, `#1a1f29`)
    App.set_css_var(`button_active_bg`, `#99edc3`)
    App.set_css_var(`button_active_color`, `#0e2a1e`)
    App.set_css_var(`button_active_border`, `#38a169`)
    App.set_css_var(`favorite_outline`, `#7c3aed`)
    App.set_css_var(`error_bg`, `#fdecec`)
    App.set_css_var(`error_border`, `#dc2626`)
    App.set_css_var(`error_color`, `#7f1d1d`)
  }
  else {
    App.set_css_var(`font_color`, `#e6eaf2`)
    App.set_css_var(`muted_color`, `#949eb0`)
    App.set_css_var(`background_color`, `#1e222a`)
    App.set_css_var(`surface_color`, `#282d38`)
    App.set_css_var(`border_color`, `#3c4353`)
    App.set_css_var(`selected_background_color`, `#2f3646`)
    App.set_css_var(`selected_border_color`, `#6ea8fe`)
    App.set_css_var(`filter_background_color`, `#282d38`)
    App.set_css_var(`filter_font_color`, `#e6eaf2`)
    App.set_css_var(`button_bg`, `#282d38`)
    App.set_css_var(`button_hover_bg`, `#343b49`)
    App.set_css_var(`button_font_color`, `#e6eaf2`)
    App.set_css_var(`button_active_bg`, `#49c68d`)
    App.set_css_var(`button_active_color`, `#0c1f16`)
    App.set_css_var(`button_active_border`, `#6ee0aa`)
    App.set_css_var(`favorite_outline`, `#f5c542`)
    App.set_css_var(`error_bg`, `#442026`)
    App.set_css_var(`error_border`, `#e06c75`)
    App.set_css_var(`error_color`, `#ffd6da`)
  }

  App.update_top_layout()
}

// Switch top bar between single-row and stacked layout depending on button width
App.update_top_layout = function () {
  let top = App.el(`#top_container`)
  let filter_container = App.el(`#filter_container`)
  let buttons = App.el(`#buttons`)
  let left = App.el(`#buttons_left`)
  let right = App.el(`#buttons_right`)

  left.classList.add(`hidden`)
  right.classList.add(`hidden`)
  top.classList.remove(`top_container_column`)

  let needed_width = filter_container.offsetWidth + buttons.scrollWidth + 16

  if (needed_width > top.clientWidth) {
    top.classList.add(`top_container_column`)
  }

  App.update_button_scroll_arrows()
}

// Set css variable
App.set_css_var = function (name, value) {
  document.documentElement.style.setProperty(`--${name}`, value)
}
