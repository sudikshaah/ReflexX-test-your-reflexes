import sqlite3
import os
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)
DB_FILE = 'game.db'

def init_db():
    """Auto-initialize the database with a scores table."""
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            time_ms INTEGER NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

# Auto-initialize on startup
init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/submit', methods=['POST'])
def submit():
    data = request.get_json()
    name = data.get('name')
    time_ms = data.get('time_ms')
    
    if not name or not time_ms:
        return jsonify({'error': 'Invalid data'}), 400
        
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute('INSERT INTO scores (name, time_ms) VALUES (?, ?)', (name, time_ms))
    conn.commit()
    conn.close()
    
    return jsonify({'success': True}), 200

@app.route('/leaderboard', methods=['GET'])
def leaderboard():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute('SELECT name, time_ms FROM scores ORDER BY time_ms ASC LIMIT 5')
    scores = [{'name': row[0], 'time_ms': row[1]} for row in c.fetchall()]
    conn.close()
    
    return jsonify(scores), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
