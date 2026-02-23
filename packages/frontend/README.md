1. Install packages

```
npm install
```

2. Run local dev server

```
npm run dev
```

Note: For the widget to get responses, the backend server in `packages/backend` must also be running.

## Format

The project uses prettier to format the code:

```
npm run format
```

## Build

The build process bundles the React app into one `.js` file that destapnaargezonder.nl can easily load.

```
npm run build
```

The output is found at:

```
dist/ai-widget.js
```

In theory, destapnaargezonder.nl only need to add this one line to their site, if the script is hosted on a server:

```html
<script src="https://server.com/ai-widget.js" async defer></script>
```

## Local Development on Live Site (using Tampermonkey browser extension)

To test the widget directly on https://www.destapnaargezonder.nl/ without deploying it:

1. Build and Serve Build the project and start a local file server to host the widget file:

```bash
npm run build
npm run serve
```

This serves the dist folder at http://localhost:3000.

2. Install the Tampermonkey extension on your browser (seems to work best on Firefox).

3. Create the Injector Script. Click the Tampermonkey icon -> "Create a new script" and paste the following code. This script will automatically inject `ai-widget.js` whenever you visit the site.

```js
// ==UserScript==
// @name         AI Widget Injector
// @namespace    [http://tampermonkey.net/](http://tampermonkey.net/)
// @version      1.0
// @description  Inject local AI widget into destapnaargezonder.nl
// @author       Dev
// @match        [https://www.destapnaargezonder.nl/](https://www.destapnaargezonder.nl/)*
// @grant        none
// ==/UserScript==

(function () {
  'use strict';
  var script = document.createElement('script');
  script.src = 'http://localhost:3000/ai-widget.js';
  script.async = true;
  script.defer = true;
  document.body.appendChild(script);
})();
```
