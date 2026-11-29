# GHOST//SHELL — Zhivko Petkov

Terminal-inspired portfolio built with Flask, Jinja, CSS and vanilla JavaScript.
Release v1.0.1 contains the retro redesign and expanded ASCII gallery. CV and password manager downloads are deferred. The Git tag and AWS deployment require separate approval.

## Release changes

- Fourteen-subject ASCII gallery: procedural ghost, robot, digital and pixel skulls, cat, satellite, moth, portal, CRT terminal, and the owner's supplied Doge, Linux penguin, SpongeBob, compact disc and Garfield drawings.
- Each browser reload advances a shuffled deck. No immediate repeats; every subject appears before the next cycle. Artwork still renders if storage is unavailable; cross-reload history requires storage.
- Supplied drawings in `app/artwork/` retain their complete contents; wider art scales within the existing frame.
- The homepage uses beveled windows, archive thumbnails, a simulated terminal, and a live status panel in a responsive layout. The visitor display and guestbook are decorative.
- Password manager project card follows the archive design. Description and technology stack are explicitly pending; download is disabled until configured.
- Portfolio project copy now reflects Docker, GitHub Actions, ECR and ECS delivery instead of calling them planned.
- Version defaults to v1.0.1, including both deployment workflows. Existing test/build/publish jobs and the manual workflow remain; automatic deployment still requires a main push and `ENABLE_ECS_DEPLOY == 'true'`.

## Local preview

The previous review container is `ghost-shell-v101-preview` at http://localhost:8082. The redesign preview uses `ghost-shell-retro-preview` at http://localhost:8083.
The redesign preview is bound to localhost. Stop it with `docker stop ghost-shell-retro-preview`.

To build another preview in PowerShell:

```powershell
$releaseSha = git rev-parse HEAD
docker build --build-arg "GIT_SHA=$releaseSha" -t ghost-shell-portfolio:retro-preview .
docker run -d --name ghost-shell-retro-preview -p 127.0.0.1:8083:8080 -e APP_ENV=local-preview ghost-shell-portfolio:retro-preview
Invoke-RestMethod http://localhost:8083/health
Invoke-RestMethod http://localhost:8083/api/version
```

If that container already exists, use `docker start ghost-shell-retro-preview` for the existing image, or a different container name and host port for a newly built image.

Local builds use the supplied Git HEAD as their commit metadata. Rebuild after committing to include the release SHA. CI builds with `${{ github.sha }}`, and an approved ECS deployment receives that same SHA. A plain local Python run defaults to `uncommitted` unless `GIT_SHA` is explicitly supplied.

For Python development:

```powershell
.\.venv\Scripts\python.exe -m flask --app app run --host 127.0.0.1 --port 5000
```

On a fresh machine, create a Python 3.12 virtual environment and install `requirements.txt` and `requirements-dev.txt`. `.env.example` documents environment variables; Flask does not automatically load it.

## Password manager metadata

Edit the approved title, description and technology list in `app/content.py` once the app is supplied. Configure optional links through environment variables:

- `PASSWORD_MANAGER_DOWNLOAD_URL`: public HTTPS download URL, preferably `https://github.com/OWNER/REPO/releases/download/vX.Y.Z/ASSET`.
- `PASSWORD_MANAGER_REPOSITORY_URL`: public HTTPS GitHub repository URL.

Empty or invalid links do not render actionable links. A configured download opens the external release asset; the portfolio does not host executables. Supplying a URL does not verify its existence. Check the real asset before enabling it. No application binary or credentials should be added to the repository or image. `.dockerignore` excludes common binaries and credential files.

Missing information: confirmed app title/features, languages/frameworks, repository URL, supported OS, release version and public release asset URL. No encryption or security claims are made without evidence.

## Verification

```powershell
.\.venv\Scripts\python.exe -m pytest -q --basetemp=.pytest_cache/release-101-tmp
node tests/ascii.test.cjs
node --check app/static/js/ascii.js
git diff --check
```

Verify that the Docker container is healthy, both endpoints respond successfully, and the ASCII art and archive fit the viewport.

For visual review:

1. Open http://localhost:8083 and confirm v1.0.1 in the footer and system monitor.
2. Reload to view all fourteen subjects, including the five supplied drawings. Confirm a different subject on each reload.
3. Visit http://localhost:8083/#password-manager. Confirm pending metadata and the disabled Download unavailable button.
4. Test desktop/mobile sizes, navigation, keyboard focus, project dossier and Refresh status.
5. Review the portfolio project's updated stack and delivery description.

## Release commands — only after review

The release includes the gated deployment job. Keep `ENABLE_ECS_DEPLOY` set to `false` while committing and pushing. The push runs tests, builds the Docker image, and publishes it to ECR. Tagging and ECS rollout are deferred.

```powershell
cd "C:\Users\zhivk\Desktop\2kurs shit\protwebsite"
git status
git diff --check
git diff
gh variable get ENABLE_ECS_DEPLOY
# Confirm the result is false before continuing.
git add -- .dockerignore .env.example Dockerfile README.md .github/workflows/ci.yml .github/workflows/deploy.yml app/__init__.py app/ascii_art.py app/artwork/doge.txt app/artwork/linux.txt app/artwork/spongebob.txt app/artwork/disc.txt app/artwork/garfield.txt app/content.py app/static/css/style.css app/static/js/ascii.js app/static/js/main.js app/static/images/binary-grid.svg app/templates/index.html tests/test_app.py tests/ascii.test.cjs
git diff --cached --stat
git diff --cached
git commit -m "release: update portfolio to v1.0.1"
git push origin main
```

Do not manually trigger deployment or set `ENABLE_ECS_DEPLOY` to true until separately approved. Existing `/health` and `/api/version` routes are preserved; runtime environment values override defaults.
