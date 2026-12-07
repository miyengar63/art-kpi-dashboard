# ART KPI Dashboard — GitHub Pages Demo

This version runs as a static React app with embedded mock data. **No Java, Maven, backend server, or local installation is needed.** GitHub Actions builds and deploys it.

## Deploy on GitHub (free for a public repository)

1. Create a new **public** GitHub repository, e.g. `art-kpi-dashboard`.
2. Upload all contents of this folder to the repository root (including the hidden `.github` folder).
3. Commit the files to the `main` branch.
4. Open repository **Settings → Pages**.
5. Under **Build and deployment → Source**, select **GitHub Actions**.
6. Open the **Actions** tab and wait for `Deploy ART KPI Dashboard to GitHub Pages` to finish successfully.
7. In **Settings → Pages**, click **Visit site**.

The URL will look like:
`https://YOUR-USERNAME.github.io/art-kpi-dashboard/`

Every push to `main` will trigger a new deployment.

## Important
- This is a dummy dashboard with sample values.
- It is publicly accessible when published on GitHub Pages. Do not put company Jira data, credentials, or confidential information in this public repository.
- The React dashboard includes sample Product, PI, and Sprint filters and three sample KPIs.
- The Java backend folder is retained for reference but is not used by the GitHub Pages demo.
