import os
import secrets
from pathlib import Path
from urllib.parse import urlsplit

from flask import Flask, jsonify, render_template

from .content import PROFILE, SKILLS, PASSWORD_MANAGER
from .ascii_art import generate_gallery


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_mapping(
        APP_VERSION=os.getenv("APP_VERSION", "v1.0.1"),
        PASSWORD_MANAGER_DOWNLOAD_URL=os.getenv("PASSWORD_MANAGER_DOWNLOAD_URL", ""),
        PASSWORD_MANAGER_REPOSITORY_URL=os.getenv("PASSWORD_MANAGER_REPOSITORY_URL", ""),
        APP_ENV=os.getenv("APP_ENV", "local"),
        GIT_SHA=os.getenv("GIT_SHA", "uncommitted"),
        APP_PLATFORM=os.getenv("APP_PLATFORM", "Local Python / Flask"),
    )
    if test_config:
        app.config.update(test_config)

    @app.get("/")
    def index():
        cv_available = (Path(app.static_folder) / "docs" / "cv.pdf").is_file()
        gallery = generate_gallery()
        artwork = secrets.choice(gallery)
        return render_template("index.html", profile=PROFILE, skills=SKILLS,
                               cv_available=cv_available, version=app.config["APP_VERSION"],
                               gallery=gallery, artwork=artwork,
                               password_manager=PASSWORD_MANAGER,
                               password_download=public_https_url(app.config["PASSWORD_MANAGER_DOWNLOAD_URL"]),
                               password_repository=public_https_url(app.config["PASSWORD_MANAGER_REPOSITORY_URL"]))

    @app.get("/health")
    def health():
        return jsonify(status="healthy")

    @app.get("/api/version")
    def version():
        return jsonify(version=app.config["APP_VERSION"], environment=app.config["APP_ENV"],
                       commit=app.config["GIT_SHA"], platform=app.config["APP_PLATFORM"])

    @app.after_request
    def headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; script-src 'self'; style-src 'self'; "
            "img-src 'self' data:; connect-src 'self'; object-src 'none'; "
            "base-uri 'self'; frame-ancestors 'none'"
        )
        if response.is_json or response.mimetype == "text/html":
            response.headers["Cache-Control"] = "no-store"
        return response

    return app


def public_https_url(value):
    """Only render configured public HTTPS links; never credentials or script URLs."""
    if not isinstance(value, str) or not value or any(c.isspace() for c in value):
        return None
    try:
        parsed = urlsplit(value)
        if parsed.scheme == "https" and parsed.hostname and not parsed.username and not parsed.password:
            return value
    except ValueError:
        pass
    return None
