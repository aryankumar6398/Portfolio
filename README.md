# Aryan — Mechanical Engineering Portfolio

A clean, responsive static portfolio for a Mechanical Engineering student, built with vanilla HTML, CSS, and JavaScript (no build step required).

## Features

- **Precision Engineering Design**: Dark carbon and blueprint-light theme toggle (`data-theme="light"`), drafting grid backdrop, and animated planetary gear CAD viewport.
- **Mechanical Engineering Content**: Sections for About, Industrial Training & SAE Experience, Filterable Projects (`CAD & FEA`, `Thermal / CFD`, `Fabrication`) with specification modals, Technical Toolkit & Software, Education & Certifications, and Contact.
- **Zero-Dependency Static Build**: Opens directly in any browser or deploys immediately to Netlify / GitHub Pages.

## Project Structure

```text
├── index.html
├── style.css
├── script.js
├── netlify.toml
├── .gitignore
└── assets/
    └── img/
        └── favicon.svg
```

## Local Preview

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Push to GitHub

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

## Deploy on Netlify

1. Sign in to [Netlify](https://app.netlify.com/) and click **Add new site → Import an existing project**.
2. Connect your GitHub account and select your repository.
3. Keep the publish settings from `netlify.toml` (Publish directory: `.` and no build command needed).
4. Click **Deploy site**.
