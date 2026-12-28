from dotenv import load_dotenv
import os
import sqlite3
from datetime import datetime, timezone
from functools import wraps
from pathlib import Path

from flask import Flask, flash, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env')
INSTANCE_DIR = BASE_DIR / "instance"
INSTANCE_DIR.mkdir(exist_ok=True)
DB_PATH = INSTANCE_DIR / "wishes.db"

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-only-change-this-before-publishing")
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024  # Keep requests small.


def get_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_db() as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS wishes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


initialize_database()


def creator_login_required(view):
    @wraps(view)
    def wrapped_view(**kwargs):
        if not session.get("creator_logged_in"):
            return redirect(url_for("admin_login"))
        return view(**kwargs)
    return wrapped_view


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/submit-wish")
def submit_wish():
    message = request.form.get("wish", "").strip()

    if not message:
        return {"ok": False, "error": "Please write your wish first."}, 400
    if len(message) > 1000:
        return {"ok": False, "error": "Your wish is too long. Please keep it under 1,000 characters."}, 400

    created_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    with get_db() as db:
        db.execute(
            "INSERT INTO wishes (message, created_at) VALUES (?, ?)",
            (message, created_at)
        )

    return {"ok": True, "message": "Your wish has been received. Thank you!"}


@app.route("/creator-login", methods=["GET", "POST"])
def admin_login():
    if session.get("creator_logged_in"):
        return redirect(url_for("dashboard"))

    if request.method == "POST":
        username = request.form.get("username", "")
        password = request.form.get("password", "")
        expected_username = os.environ.get("ADMIN_USERNAME", "")
        password_hash = os.environ.get("ADMIN_PASSWORD_HASH", "")

        if not expected_username or not password_hash:
            flash("Creator login is not configured yet. Check the setup instructions.", "error")
        elif username == expected_username and check_password_hash(password_hash, password):
            session.clear()
            session["creator_logged_in"] = True
            return redirect(url_for("dashboard"))
        else:
            flash("Incorrect username or password.", "error")

    return render_template("admin_login.html")


@app.get("/creator-dashboard")
@creator_login_required
def dashboard():
    with get_db() as db:
        wishes = db.execute(
            "SELECT id, message, created_at FROM wishes ORDER BY id DESC"
        ).fetchall()
    return render_template("dashboard.html", wishes=wishes)


@app.post("/delete-wish/<int:wish_id>")
@creator_login_required
def delete_wish(wish_id):
    with get_db() as db:
        db.execute("DELETE FROM wishes WHERE id = ?", (wish_id,))
    flash("Wish deleted.", "success")
    return redirect(url_for("dashboard"))


@app.post("/creator-logout")
@creator_login_required
def admin_logout():
    session.clear()
    return redirect(url_for("admin_login"))


if __name__ == "__main__":
    # Local development only. Use a production WSGI server when deploying.
    app.run(host="0.0.0.0", port=5000, debug=True)
