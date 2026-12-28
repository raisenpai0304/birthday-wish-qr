# Interactive Birthday Wish QR

A mobile-friendly birthday surprise website built with HTML, CSS, JavaScript, Python Flask, and SQLite.

## Project contents

- `app.py` — Flask routes, wish submission, creator login, and dashboard
- `templates/index.html` — recipient birthday experience
- `templates/admin_login.html` — private creator login
- `templates/dashboard.html` — private wish inbox
- `static/css/style.css` — responsive styling and animations
- `static/js/main.js` — scene flow, music controls, candle interaction, and wish submission
- `static/audio/` — place a music file here only if you have permission to use it
- `instance/` — local SQLite database; created automatically and excluded from Git

## 1. Open the project in VS Code

Extract the ZIP, then open the `birthday-wish-qr` folder in VS Code.

## 2. Create a virtual environment

Windows PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, you can run the environment's Python directly:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

## 3. Install dependencies

```powershell
python -m pip install -r requirements.txt
```

## 4. Configure creator login

Copy `.env.example` to `.env`.

Generate a password hash (replace `YourStrongPasswordHere` with your own password):

```powershell
python -c "from werkzeug.security import generate_password_hash; print(generate_password_hash('YourStrongPasswordHere'))"
```

Copy the printed hash into `ADMIN_PASSWORD_HASH` in `.env`. Set your own `ADMIN_USERNAME` and a long random `SECRET_KEY`.

For a local development secret key, generate one with:

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

The app loads `.env` through `python-dotenv` when started with the command below. Do not share the `.env` file or commit it to GitHub.

## 5. Run locally

```powershell
python -m flask --app app run --debug
```

Open `http://127.0.0.1:5000` in your browser.

Creator dashboard: `http://127.0.0.1:5000/creator-login`

## 6. Add music

Put a permitted audio file in `static/audio/` and name it `birthday-track.mp3`, or change the audio source in `templates/index.html`.

Use an original track, properly licensed music, or royalty-free music whose license permits website use. Do not upload a popular song recording without permission.

Music starts only after the visitor taps the opening button. The same audio element stays in the page while scenes change, so playback does not restart between scenes.

## 7. Test the experience

- Open the home page and tap the opening button.
- Test Play/Pause and volume.
- Test the candle tap interaction.
- Optionally test microphone permission and blow detection on `localhost` or HTTPS.
- Submit a test wish.
- Visit the creator login and confirm the wish appears in the private dashboard.
- Test deleting a wish and logging out.

Microphone audio is processed locally in the browser. This project does not record or upload microphone audio. The tap-to-blow option remains available if microphone access is denied or detection is unreliable.

## 8. Before publishing

This is a local development starter, not yet production-hardened. Before public deployment:
- Set a strong `SECRET_KEY`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD_HASH` as hosting environment variables.
- Use HTTPS.
- Use a production server such as Gunicorn if supported by the host.
- Confirm persistent database storage. The local SQLite file may not survive deployments or host restarts on some platforms.
- Consider CSRF protection, rate limiting, backups, and a production database.
- Do not expose the creator dashboard or credentials.
- Generate the final QR code only after the permanent public HTTPS URL is working.

## Personalization

The recipient's name, greeting, theme, and final thank-you message can be edited in `templates/index.html` and `static/css/style.css`.
