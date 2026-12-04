# Jason Ye's Personal Website

A personal website featuring an introduction, research interests, publications, projects, and awards.

The site includes a simulated terminal for browsing profile pages and public GitHub repositories, along with a read-only Vim-style file viewer. Navigation links and terminal commands update content in place without adding entries to the browser's history.

## Visit

https://jason-yeah.github.io/

## Local Preview

No build step or package installation is required. After cloning the repository, start a static HTTP server from the project root:

```sh
cd jason-yeah.github.io
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000/ in browser.

Page content is loaded from Markdown files using `fetch`, so opening `index.html` directly with a `file://` URL is not supported. Python 3 is only one option for local preview; any static HTTP server, such as VS Code Live Server, will work. No application backend is needed.

The deployed GitHub Pages site already serves these files over HTTPS. Online visitors do not need Python or a local server.

