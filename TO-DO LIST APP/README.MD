Notes & Tips

All data is stored in localStorage under key todo_tasks_v2. Clearing browser storage will remove tasks.

Sound effects use the WebAudio API — the browser may require a user gesture to enable audio (clicking "Add" or toggling dark mode will unlock audio in most browsers).

Sorting by priority is enabled by default (you selected "Yes"); un-check the checkbox to view newest-first.

Edit uses a modal overlay; press Esc to cancel.

Priority colors are shown as the left border of each task: High = red, Medium = yellow, Low = green.

Progress bar shows live completion percent and count.

The code uses simple id generation via Date.now().toString() — safe for this local app.

Screenshots(#assets)