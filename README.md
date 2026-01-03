This is a small Vue 3 + Vite app for viewing and inspecting support requests.

## Run the project

- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Build for production: `npm run build`
- Lint: `npm run lint`

## Project structure

- `src/main.js` - app and router setup
- `src/App.vue` - root component
- `src/views` - pages (`HomeView.vue`, `RequestDetails.vue`)
- `src/components` - reusable UI (`SupportRequestList.vue`, `Metrics.vue`)
- `src/api/supportRequests.js` - API layer (local JSON in `src/data/requests.json`)

## Avoiding mutation-related bugs

- Never mutate props directly; emit events or update parent/store instead.
- Work with copies: use spread (`{...obj}`) when updating lists.

## Assumptions

- The app reads sample data from `src/data/requests.json` rather than a remote server.
- Browser environment supports modern JavaScript (ES2020+).

## What I'd improve with one extra day

- More charts showing detailed state of all support requests (split by customer etc.)
- Filters for more fields.

---