App.setup_events = function () {
  document.addEventListener(`keydown`, function (e) {
    if (App.editor_on) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === `s`) {
        e.preventDefault()
        App.save_editor()
      }
      else if (e.key === `Escape`) {
        let help_panel = App.el(`#editor_help_panel`)

        if (help_panel && !help_panel.classList.contains(`hidden`)) {
          App.hide_help()
          e.preventDefault()
        }
        else if (App.nice_editor && App.original_editor_value === App.nice_editor.getValue()) {
          App.hide_editor()
          e.preventDefault()
        }
      }

      return
    }

    if (e.key === `Escape`) {
      return
    }

    let is_modifier = e.key === `Shift` || e.key === `Control` || e.key === `Alt` || e.key === `Meta`

    if (!is_modifier) {
      App.focus_filter()
    }

    if (e.key === `Enter`) {
      if (App.selected_item) {
        if (e.ctrlKey || e.metaKey) {
          App.open_tab(App.selected_item.url, false)
        }
        else {
          App.resolve_open(App.selected_item)
        }
      }

      e.preventDefault()
    }
    else if (e.key === `ArrowUp`) {
      let item = App.get_prev_visible_item(App.selected_item)

      if (item) {
        App.select_item(item)
      }

      e.preventDefault()
    }
    else if (e.key === `ArrowDown`) {
      let item = App.get_next_visible_item(App.selected_item)

      if (item) {
        App.select_item(item)
      }

      e.preventDefault()
    }
    else if (e.key === `Tab`) {
      App.show_all()
      e.preventDefault()
    }
  })
}
