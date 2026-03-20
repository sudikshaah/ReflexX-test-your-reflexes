import os
from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

# Absolute basedir for reliable local and Render deployments
basedir = os.path.abspath(os.path.dirname(__file__))

app = Flask(__name__)

# Absolute Path ensures the database doesn't break on a remote server
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'reaction.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

class Score(db.Model):
    __tablename__ = 'scores'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(50), nullable=False)
    time_ms = db.Column(db.Integer, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

# Auto-initialize DB on startup
with app.app_context():
    db.create_all()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/submit', methods=['POST'])
def submit():
    data = request.get_json()
    name = data.get('name')
    time_ms = data.get('time_ms')
    
    if not name or time_ms is None:
        return jsonify({'error': 'Invalid data'}), 400
        
    new_score = Score(name=name, time_ms=time_ms)
    db.session.add(new_score)
    db.session.commit()
    
    return jsonify({'success': True}), 200

@app.route('/leaderboard', methods=['GET'])
def leaderboard():
    # Fetch top 5 scores ordered by time_ms ascending (fastest reaction wins)
    top_scores = Score.query.order_by(Score.time_ms.asc()).limit(5).all()
    scores = [{'name': score.name, 'time_ms': score.time_ms} for score in top_scores]
    return jsonify(scores), 200

if __name__ == '__main__':
    # Dual-compatible Setup: Local vs Render
    is_production = os.environ.get('RENDER') or os.environ.get('FLASK_ENV') == 'production'
    
    port = int(os.environ.get('PORT', 5000))
    host = '0.0.0.0' if is_production else '127.0.0.1'
    debug = not is_production
    
    app.run(host=host, port=port, debug=debug)
