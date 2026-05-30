from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import random, os

app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-key')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///chatbot.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JSON_SORT_KEYS'] = False
app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {'pool_pre_ping': True, 'pool_recycle': 3600}

db = SQLAlchemy(app)

class ChatMessage(db.Model):
    __tablename__ = 'chat_messages'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_message = db.Column(db.String(500), nullable=False, index=True)
    bot_response = db.Column(db.String(1000), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False, index=True)
    
    def to_dict(self):
        return {'id': self.id, 'user_message': self.user_message, 'bot_response': self.bot_response, 'timestamp': self.timestamp.strftime('%Y-%m-%d %H:%M:%S')}
class UserSetting(db.Model):
    __tablename__ = 'user_settings'
    id = db.Column(db.Integer, primary_key=True)
    theme = db.Column(db.String(10), default='dark', index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {'id': self.id, 'theme': self.theme}

class ChatbotEngine:
    def __init__(self):
        self.responses = {
            'hello': 'Hello! 👋 How can I help you today?',
            'hi': 'Hi there! 👋 What can I do for you?',
            'how are you': 'I\'m doing great! Thanks for asking. How are you?',
            'what is your name': 'I\'m your chatbot assistant. Tell me your name and I will remember it.',
            'who are you': 'I am a chatbot built to answer your questions, learn from conversations, and keep things simple.',
            'bye': 'Goodbye! 👋 Have a great day!',
            'thank you': 'You\'re welcome! Happy to help!',
            'thanks': 'You\'re welcome! Happy to help!',
            'help': 'I\'m here to help! Ask me about tech, school, chat features, or anything else.',
            'what can you do': 'I can chat, remember our history, change theme settings, and answer many kinds of questions.',
            'joke': 'Why did the programmer quit his job? Because he didn\'t get arrays! 😄',
            'ai': 'AI is a way for computers to learn patterns and help people with questions and tasks.',
            'python': 'Python is a popular language for web apps, automation, and data science.',
            'github': 'GitHub is a code platform where developers share projects and collaborate.',
            'render': 'Render is a hosting platform for web apps and APIs.',
            'database': 'A database stores data so apps can retrieve it quickly and safely.',
        }
        self.fallback = [
            'That sounds interesting. Can you tell me more?',
            'Good question. I can help explain or explore that further.',
            'I can answer that too. What else would you like to know?',
            'I\'m learning from your questions — keep them coming.',
            'I don\'t know everything yet, but I can give a useful answer.',
        ]

    def get_response(self, user_input):
        lower = user_input.lower().strip()
        if not lower:
            return 'Please say something so I can help.'
        if 'time' in lower:
            return f'The current time is {datetime.now().strftime("%H:%M:%S")}. '
        if 'date' in lower:
            return f"Today's date is {datetime.now().strftime('%Y-%m-%d')}."
        for key, response in self.responses.items():
            if key in lower:
                return response
        if lower.endswith('?'):
            return 'That\'s a great question. I\'ll try to answer it as best as I can.'
        if any(word in lower for word in ('what', 'why', 'how', 'where', 'when', 'who')):
            return 'I can answer that. Ask me more details and I will respond clearly.'
        return random.choice(self.fallback)

chatbot = ChatbotEngine()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json() or {}
        msg = data.get('user_message', '').strip()
        if not msg or len(msg) > 500:
            return jsonify({'success': False, 'error': 'Invalid message'}), 400
        response = chatbot.get_response(msg)
        try:
            m = ChatMessage(user_message=msg, bot_response=response)
            db.session.add(m)
            db.session.commit()
        except:
            db.session.rollback()
        return jsonify({'success': True, 'user_message': msg, 'bot_response': response, 'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')}), 200
    except:
        return jsonify({'success': False, 'error': 'Error'}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    try:
        limit = min(int(request.args.get('limit', 50)), 100)
        offset = max(int(request.args.get('offset', 0)), 0)
        msgs = ChatMessage.query.order_by(ChatMessage.timestamp.desc()).limit(limit).offset(offset).all()
        total = ChatMessage.query.count()
        return jsonify({'success': True, 'messages': [m.to_dict() for m in reversed(msgs)], 'count': total}), 200
    except:
        return jsonify({'success': False, 'error': 'Error'}), 500

@app.route('/api/history', methods=['DELETE'])
def clear_history():
    try:
        ChatMessage.query.delete()
        db.session.commit()
        return jsonify({'success': True, 'message': 'Cleared'}), 200
    except:
        db.session.rollback()
        return jsonify({'success': False, 'error': 'Error'}), 500

@app.route('/api/settings/theme', methods=['GET', 'POST'])
def theme():
    try:
        if request.method == 'GET':
            s = UserSetting.query.first()
            if not s:
                s = UserSetting(theme='dark')
                db.session.add(s)
                db.session.commit()
            return jsonify({'success': True, 'theme': s.theme}), 200
        data = request.get_json() or {}
        t = data.get('theme', 'dark')
        if t not in ['dark', 'light']:
            return jsonify({'success': False, 'error': 'Invalid'}), 400
        s = UserSetting.query.first()
        if not s:
            s = UserSetting(theme=t)
            db.session.add(s)
        else:
            s.theme = t
            s.updated_at = datetime.utcnow()
        db.session.commit()
        return jsonify({'success': True, 'theme': t}), 200
    except:
        db.session.rollback()
        return jsonify({'success': False, 'error': 'Error'}), 500

@app.route('/api/stats', methods=['GET'])
def stats():
    try:
        total = ChatMessage.query.count()
        s = UserSetting.query.first()
        return jsonify({'success': True, 'total_messages': total, 'total_conversations': (total + 1) // 2, 'theme': s.theme if s else 'dark'}), 200
    except:
        return jsonify({'success': False, 'error': 'Error'}), 500

@app.route('/api/export', methods=['GET'])
def export_chat():
    try:
        msgs = ChatMessage.query.all()
        return jsonify({'exported_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'total_messages': len(msgs), 'messages': [m.to_dict() for m in msgs]}), 200
    except:
        return jsonify({'success': False, 'error': 'Error'}), 500

@app.errorhandler(404)
def not_found(e):
    return jsonify({'success': False, 'error': 'Not found'}), 404

@app.errorhandler(500)
def server_error(e):
    db.session.rollback()
    return jsonify({'success': False, 'error': 'Server error'}), 500

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=False, host='0.0.0.0', port=5000, threaded=True)
