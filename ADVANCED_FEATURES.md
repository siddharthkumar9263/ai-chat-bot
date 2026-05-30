# 🔮 Advanced Features Guide

This guide explains how to add advanced features to the AI Chatbot.

---

## Table of Contents

1. [OpenAI Integration](#openai-integration)
2. [Voice Support](#voice-support)
3. [User Authentication](#user-authentication)
4. [Multiple Chat Themes](#multiple-chat-themes)
5. [AI-Generated Responses](#ai-generated-responses)
6. [Export Chat History](#export-chat-history)
7. [Advanced Analytics](#advanced-analytics)

---

## OpenAI Integration

### Step 1: Get API Key

1. Go to [openai.com](https://platform.openai.com)
2. Sign up or login
3. Get API key from Settings
4. Add to `.env`:

```env
OPENAI_API_KEY=sk-...your-key...
```

### Step 2: Install Library

```bash
pip install openai
```

### Step 3: Update requirements.txt

```bash
echo "openai==0.27.0" >> requirements.txt
```

### Step 4: Modify app.py

Replace the `ChatbotEngine` class:

```python
import os
from openai import OpenAI

class ChatbotEngine:
    def __init__(self):
        self.client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
    
    def get_response(self, user_input):
        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "user",
                        "content": user_input
                    }
                ],
                max_tokens=150,
                temperature=0.7
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"Sorry, I encountered an error: {str(e)}"
```

### Step 5: Test

```bash
python app.py
```

Type a message - it will now use ChatGPT!

### Pricing

- $0.0005 per 1K tokens (input)
- $0.0015 per 1K tokens (output)

Free trial: $5 credit

### Cost Control

Add token limiting:

```python
def get_response(self, user_input):
    if len(user_input) > 200:
        return "Message is too long, please keep it under 200 characters"
    
    # ... rest of code
```

---

## Voice Support

### Step 1: Install Text-to-Speech

```bash
pip install pyttsx3
```

### Step 2: Add Voice Response

Add to `app.py`:

```python
import pyttsx3

class VoiceEngine:
    def __init__(self):
        self.engine = pyttsx3.init()
        self.engine.setProperty('rate', 150)  # Speed
        self.engine.setProperty('volume', 0.9)  # Volume
    
    def speak(self, text):
        self.engine.say(text)
        self.engine.runAndWait()

voice_engine = VoiceEngine()

@app.route('/api/chat', methods=['POST'])
def chat():
    # ... existing code ...
    
    # Add voice response
    voice_engine.speak(bot_response)
    
    return jsonify({...})
```

### Step 3: Add Voice Input (Frontend)

Add to `script.js`:

```javascript
const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();

function startVoiceInput() {
    recognition.start();
}

recognition.onresult = function(event) {
    const transcript = event.results[0][0].transcript;
    elements.messageInput.value = transcript;
};

// Add button to HTML
// <button onclick="startVoiceInput()">🎤 Voice</button>
```

### Step 4: Add Microphone Button to UI

Add to `templates/index.html`:

```html
<button class="voice-btn" onclick="startVoiceInput()" title="Voice input">
    <svg viewBox="0 0 24 24">
        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
        <path d="M17 16.91c-1.48 1.46-3.51 2.36-5.7 2.36-2.2 0-4.23-.9-5.7-2.36M19 12h2c0-3.53-2.61-6.43-6-6.92V3c0-.55-.45-1-1-1s-1 .45-1 1v2.08C6.61 5.57 4 8.47 4 12H6"/>
    </svg>
</button>
```

---

## User Authentication

### Step 1: Install Auth Libraries

```bash
pip install flask-login flask-bcrypt
```

### Step 2: Update requirements.txt

```bash
echo "flask-login==0.6.2" >> requirements.txt
echo "flask-bcrypt==1.0.1" >> requirements.txt
```

### Step 3: Add User Model

Add to `app.py`:

```python
from flask_login import UserMixin, LoginManager
from werkzeug.security import generate_password_hash, check_password_hash

login_manager = LoginManager()
login_manager.init_app(app)

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password, password)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))
```

### Step 4: Add Login Routes

```python
from flask_login import login_user, logout_user, login_required

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if User.query.filter_by(username=username).first():
        return jsonify({'success': False, 'error': 'Username exists'}), 400
    
    user = User(username=username, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    
    login_user(user)
    return jsonify({'success': True, 'message': 'Registered successfully'})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(username=data.get('username')).first()
    
    if user and user.check_password(data.get('password')):
        login_user(user)
        return jsonify({'success': True, 'message': 'Logged in successfully'})
    
    return jsonify({'success': False, 'error': 'Invalid credentials'}), 401

@app.route('/api/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'success': True, 'message': 'Logged out'})
```

### Step 5: Protect Routes

```python
@app.route('/api/chat', methods=['POST'])
@login_required  # Add this decorator
def chat():
    # ... existing code ...
```

---

## Multiple Chat Themes

### Step 1: Add Theme Model

```python
class Theme(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True)
    primary_color = db.Column(db.String(7))  # Hex color
    secondary_color = db.Column(db.String(7))
    accent_color = db.Column(db.String(7))

# Add themes
themes = [
    Theme(name='dark', primary_color='#0d0d0d', secondary_color='#1a1a1a', accent_color='#10a37f'),
    Theme(name='light', primary_color='#ffffff', secondary_color='#f7f7f8', accent_color='#10a37f'),
    Theme(name='ocean', primary_color='#0f1419', secondary_color='#1a2332', accent_color='#0ea5e9'),
    Theme(name='forest', primary_color='#0f2818', secondary_color='#1a4d2e', accent_color='#16a34a'),
]
```

### Step 2: Add Theme Endpoint

```python
@app.route('/api/themes', methods=['GET'])
def get_themes():
    themes = Theme.query.all()
    return jsonify({
        'success': True,
        'themes': [{
            'name': theme.name,
            'colors': {
                'primary': theme.primary_color,
                'secondary': theme.secondary_color,
                'accent': theme.accent_color
            }
        } for theme in themes]
    })
```

### Step 3: Apply Themes (Frontend)

```javascript
function applyTheme(theme) {
    document.documentElement.style.setProperty('--bg-primary', theme.colors.primary);
    document.documentElement.style.setProperty('--bg-secondary', theme.colors.secondary);
    document.documentElement.style.setProperty('--accent-color', theme.colors.accent);
}
```

---

## AI-Generated Responses

### Using Claude API

```bash
pip install anthropic
```

```python
from anthropic import Anthropic

class ClaudeEngine:
    def __init__(self):
        self.client = Anthropic()
        self.conversation_history = []
    
    def get_response(self, user_input):
        self.conversation_history.append({
            "role": "user",
            "content": user_input
        })
        
        response = self.client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=1024,
            messages=self.conversation_history
        )
        
        assistant_message = response.content[0].text
        self.conversation_history.append({
            "role": "assistant",
            "content": assistant_message
        })
        
        return assistant_message
```

### Using Google Gemini API

```bash
pip install google-generativeai
```

```python
import google.generativeai as genai

class GeminiEngine:
    def __init__(self):
        genai.configure(api_key=os.getenv('GOOGLE_API_KEY'))
        self.model = genai.GenerativeModel('gemini-pro')
    
    def get_response(self, user_input):
        response = self.model.generate_content(user_input)
        return response.text
```

---

## Advanced Analytics

### Step 1: Add Analytics Model

```python
class Analytics(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer)
    action = db.Column(db.String(50))  # 'message', 'theme_change', etc.
    details = db.Column(db.JSON)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
```

### Step 2: Track Events

```python
def track_event(action, details=None):
    event = Analytics(
        action=action,
        details=details or {}
    )
    db.session.add(event)
    db.session.commit()

@app.route('/api/chat', methods=['POST'])
def chat():
    # ... existing code ...
    track_event('message_sent', {
        'message_length': len(user_message)
    })
```

### Step 3: Analytics Endpoint

```python
@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    total_messages = Analytics.query.filter_by(action='message_sent').count()
    unique_users = db.session.query(Analytics.user_id).distinct().count()
    
    return jsonify({
        'success': True,
        'total_messages': total_messages,
        'unique_users': unique_users
    })
```

---

## Message Search

### Step 1: Add Search Endpoint

```python
@app.route('/api/search', methods=['GET'])
def search_messages():
    query = request.args.get('q', '')
    
    if not query or len(query) < 2:
        return jsonify({'success': False, 'error': 'Query too short'})
    
    messages = ChatMessage.query.filter(
        ChatMessage.user_message.ilike(f'%{query}%')
    ).all()
    
    return jsonify({
        'success': True,
        'results': [msg.to_dict() for msg in messages]
    })
```

### Step 2: Frontend Search (script.js)

```javascript
async function searchMessages(query) {
    const response = await fetch(`/api/search?q=${query}`);
    const data = await response.json();
    
    if (data.success) {
        // Display search results
        displaySearchResults(data.results);
    }
}
```

---

## Rate Limiting

### Step 1: Install Flask-Limiter

```bash
pip install flask-limiter
```

### Step 2: Configure Limiter

```python
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

@app.route('/api/chat', methods=['POST'])
@limiter.limit("10 per minute")
def chat():
    # ... existing code ...
```

---

## Websockets for Real-time Updates

### Step 1: Install Flask-SocketIO

```bash
pip install flask-socketio python-socketio python-engineio
```

### Step 2: Setup SocketIO

```python
from flask_socketio import SocketIO, emit, join_room

socketio = SocketIO(app, cors_allowed_origins="*")

@socketio.on('connect')
def handle_connect():
    emit('response', {'data': 'Connected'})

@socketio.on('message')
def handle_message(data):
    # Process message
    emit('response', {'data': bot_response}, broadcast=True)
```

### Step 3: Frontend WebSocket

```javascript
const socket = io();

socket.on('connect', () => {
    console.log('Connected to server');
});

socket.emit('message', { text: userMessage });

socket.on('response', (data) => {
    displayMessage(data.data);
});
```

---

## Environment-Specific Configuration

### Create config.py

```python
import os

class Config:
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SECRET_KEY = os.getenv('FLASK_SECRET_KEY', 'dev-key')

class DevelopmentConfig(Config):
    DEBUG = True
    SQLALCHEMY_ECHO = True

class ProductionConfig(Config):
    DEBUG = False
    SQLALCHEMY_ECHO = False

class TestingConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'

config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}
```

### Use in app.py

```python
config_name = os.getenv('FLASK_ENV', 'development')
app.config.from_object(config[config_name])
```

---

## Performance Optimization

### Database Indexing

```python
class ChatMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_message = db.Column(db.String(500), index=True)
    timestamp = db.Column(db.DateTime, index=True)
```

### Caching

```bash
pip install flask-caching
```

```python
from flask_caching import Cache

cache = Cache(app, config={'CACHE_TYPE': 'simple'})

@app.route('/api/stats')
@cache.cached(timeout=60)
def get_stats():
    # ... code ...
```

---

## Next Steps

1. Choose features to implement
2. Follow step-by-step guides
3. Test thoroughly
4. Deploy updates
5. Monitor performance

---

**Ready to build amazing features! 🚀**
