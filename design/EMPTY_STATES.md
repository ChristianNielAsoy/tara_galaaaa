# Empty states

One component, `GEmptyState`: icon, title, text, optional button. Picture: `empty-states.png`. In place on a page: `screens/6aq.png`.

| Screen | Icon | Title | Text | Button | Members who cannot add see |
|---|---|---|---|---|---|
| 6d Pera, Balances | `balance` | Walang utang, walang problema | Balances show up after the first expense. | Add expense (red) | same as everyone |
| 6k Pera, Gastos | `receipt_long` | Wala pang gastos | Log the first one. Three taps lang. | Add expense (red) | same as everyone |
| 4b Ambagan | `savings` | Wala pang ambagan | Collect money before you book anything. | Set up ambagan (dark) | Bea hasn’t set this up yet. |
| 5c Chat | `forum` | Tahimik pa dito | Say hi, or ask what time the ferry is. | Send a message (dark) | same as everyone |
| 1c Inbox | `inbox` | Wala kang kailangang gawin | Payments, polls and invites will show here. | none | same as everyone |
| 1j Barkada | `groups` | Wala ka pang barkada | Make a group once, use it for every trip. | New barkada (dark) | same as everyone |
| 3b Gawain | `task_alt` | Wala pang gagawin | List what needs booking, then share the load. | Add a task (dark) | Bea hasn’t added tasks yet. |
| 3c Rooms | `bed` | Wala pang kwarto | Add rooms and Gala splits the cost by who sleeps where. | Add a room (dark) | Bea hasn’t added rooms yet. |
| 3g Docs | `folder_open` | Wala pang files | Keep tickets, IDs and bookings here. They open offline. | Upload a file (dark) | same as everyone |

## Rules
- Show it only after loading finishes with zero items. While loading, show the skeleton. On an error, show the error, never "empty".
- Keep the page header and bottom tabs. Hide filters and search.
- Offline with nothing saved on the phone: say it needs signal. Do not say it is empty.
- A filter or search with no result: "Walang tugma" with a Clear filter button.
- If the app has no such permission or action, leave the button out.
