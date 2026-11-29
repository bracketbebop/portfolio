# Developer Portfolio

A responsive developer portfolio built with plain HTML, CSS, and JavaScript. It includes a terminal-style introduction, skills, project cards and write-ups, blog posts, and contact information.

## Run Locally

From this directory, start a local web server:

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a browser, then press `Ctrl+C` to stop the server.

## Project Structure

- `index.html` — portfolio landing page and sections
- `styles.css` — layout, responsive styles, and theme
- `app.js` — terminal commands, mobile navigation, and copy buttons
- `projects/` — individual project write-ups
- `blog/` — individual blog posts
- `assets/` — local font, illustrations, and icons

The site has no build step or package dependencies.

## Work In Progress
### Tasks:
- Update `blogs` implementation to integrate posts via PostgreSQL, rather than static HTML pages
- Replace place-holder content (lorem ipsum and images)
- Rewrite in React (TBA)

## Screenshot Of Current Version

![Alt text](portfolio_screenshot.png "portfolio screenshot")
