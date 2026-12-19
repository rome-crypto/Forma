# Forma — modular furniture studio

[Open the 3D studio](https://rome-crypto.github.io/Forma/) · [API tests](api.test.js) · [Grid tests](model.test.js)

Design a shelving unit in the browser and export a specification before requesting a furniture quote. The model is generated from dimensions and module types. There are no product renders to preload.

![Forma: configurable oak shelving with a live estimate](preview.png)

1. Change the width and height in bays, then use the front layout to cycle through open storage, a door and drawers. The stage shows the overall dimensions.
2. Compare the four finishes. In 3D, orbit the model and switch styling off to view the bare unit. Styling never affects the quote.
3. Check the itemized estimate and download a text specification or share a snapshot. Pricing is illustrative, in EUR. This is not a manufacturing drawing.

## Run locally

Use Node.js 22.13+ and npm. The 3D preview requires WebGL 2. If it is unavailable or the context is lost, the studio shows a live front elevation instead. The editor, estimate, save/share and export work in both modes.

```sh
npm ci
npm test
npm run build
npm start
```

Open http://127.0.0.1:3000. Use `npm run dev` for frontend-only development.

`npm run pages` tests and rebuilds the static `docs/` directory served by GitHub Pages. Commit the generated files with UI changes.

## Architecture

- `model.js` validates the grid, keeps the lower-left cells anchored on resize and computes the quote. The browser and server use the same functions. Each 44 cm bay costs €79 plus finish; the base is €80, doors €38 and drawer sets €69.
- `studio.js` builds a Three.js scene with procedural grain, orbit controls and ray picking. `app.js` connects the scene, accessible grid and export.
- **Save** stores a local draft. On GitHub Pages and Vite dev, **Share** encodes the design in the URL fragment. On the Node server it creates an immutable SQLite snapshot with a random ID. Anyone with the URL can view it. Localhost links require access to that server.

See the [studio design notes](DESIGN.md) for examples and the visual rationale.

`POST /api/projects` accepts JSON such as `{"width":2,"height":1,"finish":0,"fronts":[0,1]}`. `GET /api/projects/:id` returns the design and recalculated estimate. The local server binds to loopback; configure `PORT` and `DB_FILE` to change its defaults. The API tests use an in-memory database.
