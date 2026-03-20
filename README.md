📄 PROJECT: ReflexX – High-Precision Reaction Timer
Developer Documentation & Setup Guide

📌 1. Project Overview
ReflexX is a full-stack web application designed to measure human reaction speed with millisecond precision. It features a modern, high-contrast "Neon Dark" interface and utilizes a Flask-based backend to manage a global leaderboard.

🛠️ 2. Tech Stack
Backend: Python 3.x, Flask (Web Framework)

Database: SQLite (Lightweight Relational Database)

ORM: Flask-SQLAlchemy

Frontend: HTML5, CSS3 (Glassmorphism & Neon UI), Vanilla JavaScript

Timer Engine: JavaScript performance.now() API for high-resolution timing.

✨ 3. Key Features
Precision Tracking: Measures reaction time from "Green" trigger to user click.

Global Leaderboard: Real-time Top 5 rankings fetched via REST API.

Smart Validation: Prevents "cheating" by detecting early clicks during the wait phase.

Persistent Identity: Uses localStorage to remember the user's name and Personal Best (PB).

Responsive Design: Optimized for both Desktop and Mobile browsers.

🚀 4. Installation & Local Setup
To run this project on your local machine, follow these steps:

Extract the Files: Unzip the project folder to your desired directory.

Install Dependencies: Open your terminal/command prompt and run:

Bash
pip install -r requirements.txt
Launch the Server: Run the following command to start the Flask application:

Bash
python app.py
Access the App: Open your web browser and go to:
https://reflexx.onrender.com/

📂 5. File Structure
app.py: Main server logic and API routes.

templates/index.html: Main UI and Frontend logic.

requirements.txt: List of necessary Python libraries.

reaction.db: (Auto-generated) SQLite database file.

🎓 6. For Viva/Examination
How it works: The backend uses a random delay generator (2-5 seconds). Once the screen turns green, a timestamp is recorded. The user's click triggers a second timestamp, and the difference is calculated as the reaction speed.

Data Flow: Frontend (JS) → POST Request → Flask API → SQLite Database.
