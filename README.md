# 🤖 AI Chatbot Web Application

A modern, fully-featured AI chatbot web application built with Python Flask, SQLite database, and a ChatGPT-style responsive interface.

![Python](https://img.shields.io/badge/Python-3.8%2B-blue)
![Flask](https://img.shields.io/badge/Flask-2.3-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 📋 Table of Contents

1. [Features](#-features)
2. [Project Structure](#-project-structure)
3. [Prerequisites](#-prerequisites)
4. [Installation](#-installation)
5. [Running the Application](#-running-the-application)
6. [API Documentation](#-api-documentation)
7. [Database Schema](#-database-schema)
8. [Configuration](#-configuration)
9. [Troubleshooting](#-troubleshooting)
10. [GitHub Upload](#-github-upload)
11. [Deployment on Render](#-deployment-on-render)
12. [Internship Submission](#-internship-submission-guide)

---

## ✨ Features

### Core Features
- ✅ **ChatGPT-Style Interface** - Modern, responsive chat UI
- ✅ **Real-time Chat** - Send and receive messages instantly
- ✅ **Typing Animation** - Visual feedback with animated dots
- ✅ **Dark/Light Mode** - Toggle between themes
- ✅ **Chat History** - View and manage conversation history
- ✅ **Sidebar Navigation** - Quick access to chat history
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile
- ✅ **Database Storage** - SQLite for persistent data
- ✅ **Auto-scroll** - Smooth scrolling to latest messages
- ✅ **Statistics** - Track message count and conversations
- ✅ **Export Chat** - Download chat history as JSON
- ✅ **Settings Modal** - Manage preferences and view stats

### Advanced Features
- 🔮 Rule-based AI responses (easily replaceable with OpenAI API)
- 💾 Chat history with timestamps
- 🎨 Customizable UI themes
- 📱 Mobile-first responsive design
- 🔒 Character limit validation
- ⚡ Fast, lightweight performance

---

## 📁 Project Structure

```
ai-chatbot-project/
│
├── app.py                          # Flask backend application
├── requirements.txt                # Python dependencies
├── README.md                       # This file
│
├── templates/
│   └── index.html                  # HTML template (ChatGPT-style UI)
│
├── static/
│   ├── style.css                   # Modern CSS styling
│   └── script.js                   # JavaScript functionality
│
├── chatbot.db                      # SQLite database (created automatically)
│
└── .github/
    └── copilot-instructions.md     # GitHub Copilot instructions
```

### File Descriptions

| File | Purpose |
|------|---------|
| `app.py` | Flask backend with chat API, database models, and routes |
| `requirements.txt` | All Python package dependencies |
| `templates/index.html` | Frontend HTML with ChatGPT-style interface |
| `static/style.css` | Professional CSS with dark/light mode |
| `static/script.js` | JavaScript for interactivity and API calls |
| `chatbot.db` | SQLite database (auto-created on first run) |

---

## 🔧 Prerequisites

Before installation, ensure you have:

- **Python 3.8 or higher** - [Download Python](https://www.python.org/downloads/)
- **pip** - Python package manager (comes with Python)
- **Git** - Version control (optional, for GitHub)
- **Virtual Environment** - For isolated Python environment

### Check Python Installation

```bash
python --version
pip --version
```

---

## 📦 Installation

### Step 1: Clone or Download the Project

**Option A: Clone from GitHub**
```bash
git clone https://github.com/yourusername/ai-chatbot-project.git
cd ai-chatbot-project
```

**Option B: Download as ZIP**
- Download the project folder
- Extract the ZIP file
- Open terminal/command prompt in the project folder

### Step 2: Create Virtual Environment

Create an isolated Python environment to avoid conflicts:

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` at the beginning of your terminal line.

### Step 3: Install Dependencies

Install all required Python packages:

```bash
pip install -r requirements.txt
```

**What gets installed:**
- Flask - Web framework
- Flask-SQLAlchemy - Database ORM
- SQLAlchemy - Database toolkit
- python-dotenv - Environment variables
- requests - HTTP library
- Werkzeug - WSGI utilities

### Step 4: Verify Installation

```bash
python -c "import flask; print('Flask version:', flask.__version__)"
```

---

## 🚀 Running the Application

### Start the Development Server

```bash
python app.py
```

**Expected output:**
```
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
 * Press CTRL+C to quit
```

### Access the Application

1. Open your web browser
2. Go to: `http://localhost:5000`
3. Start chatting!

### Stop the Server

Press `CTRL+C` in the terminal to stop the server.

---

## 📡 API Documentation

### 1. Send Chat Message

**Endpoint:** `POST /api/chat`

**Request:**
```json
{
    "user_message": "Hello, how are you?"
}
```

**Response:**
```json
{
    "success": true,
    "user_message": "Hello, how are you?",
    "bot_response": "I'm doing great! Thanks for asking.",
    "timestamp": "2024-05-29 10:30:45"
}
```

### 2. Get Chat History

**Endpoint:** `GET /api/history`

**Query Parameters:**
- `limit` (int): Number of messages to retrieve (default: 50, max: 100)
- `offset` (int): Number of messages to skip (default: 0)

**Response:**
```json
{
    "success": true,
    "messages": [
        {
            "id": 1,
            "user_message": "Hello",
            "bot_response": "Hi there!",
            "timestamp": "2024-05-29 10:30:45"
        }
    ],
    "count": 1
}
```

### 3. Clear Chat History

**Endpoint:** `DELETE /api/history`

**Response:**
```json
{
    "success": true,
    "message": "Chat history cleared successfully"
}
```

### 4. Get/Set Theme

**GET Endpoint:** `GET /api/settings/theme`

**Response:**
```json
{
    "success": true,
    "theme": "dark"
}
```

**POST Endpoint:** `POST /api/settings/theme`

**Request:**
```json
{
    "theme": "dark"
}
```

### 5. Get Statistics

**Endpoint:** `GET /api/stats`

**Response:**
```json
{
    "success": true,
    "total_messages": 25,
    "total_conversations": 13,
    "theme": "dark"
}
```

### 6. Export Chat History

**Endpoint:** `GET /api/export`

**Response:**
```json
{
    "exported_at": "2024-05-29 10:30:45",
    "total_messages": 25,
    "messages": [...]
}
```

---

## 💾 Database Schema

### ChatMessage Table

Stores all user and bot messages.

```sql
CREATE TABLE chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_message VARCHAR(500) NOT NULL,
    bot_response VARCHAR(1000) NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id` - Unique message identifier
- `user_message` - User's input (max 500 chars)
- `bot_response` - Bot's response (max 1000 chars)
- `timestamp` - When the message was created

### UserSetting Table

Stores user preferences.

```sql
CREATE TABLE user_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    theme VARCHAR(10) DEFAULT 'dark',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id` - Setting identifier
- `theme` - 'dark' or 'light'
- `created_at` - When setting was created
- `updated_at` - Last update time

---

## ⚙️ Configuration

### Backend Configuration (app.py)

```python
# Change Secret Key (Important for production!)
app.config['SECRET_KEY'] = 'your-secret-key-change-this-in-production'

# Database location
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///chatbot.db'

# Server settings
if __name__ == '__main__':
    app.run(
        debug=True,           # Set to False in production
        host='0.0.0.0',       # Set to '127.0.0.1' for local only
        port=5000             # Change port if needed
    )
```

### Environment Variables

Create a `.env` file for sensitive data:

```env
FLASK_SECRET_KEY=your-secret-key-here
OPENAI_API_KEY=your-openai-key-here (for future integration)
```

Load in app.py:
```python
from dotenv import load_dotenv
load_dotenv()

app.config['SECRET_KEY'] = os.getenv('FLASK_SECRET_KEY')
```

---

## 🐛 Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'flask'"

**Solution:**
```bash
pip install -r requirements.txt
```

### Issue: Port 5000 already in use

**Solution:**
```python
# Change port in app.py
app.run(port=5001)  # Use different port
```

Or:
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Issue: Database locked error

**Solution:**
```bash
# Delete the database and restart
rm chatbot.db
python app.py
```

### Issue: Static files not loading

**Solution:**
```bash
# Clear browser cache (Ctrl+Shift+Delete in Chrome)
# Or restart Flask with:
python app.py
```

### Issue: CORS errors when fetching from frontend

**Solution:**
The app runs on `localhost:5000`. Ensure:
- Frontend URL matches backend URL
- API calls use correct endpoints
- No typos in fetch URLs

---

## 📤 GitHub Upload

### Step 1: Create GitHub Account

1. Go to [github.com](https://github.com)
2. Sign up for a free account
3. Verify your email

### Step 2: Create a New Repository

1. Click the "+" icon in top right
2. Select "New repository"
3. Repository name: `ai-chatbot-project`
4. Description: "A modern AI chatbot web application using Flask"
5. Make it Public (for portfolio)
6. Click "Create repository"

### Step 3: Initialize Git (First Time Only)

```bash
# Navigate to project folder
cd ai-chatbot-project

# Initialize git
git init

# Add all files
git add .

# Create .gitignore file
echo "venv/" > .gitignore
echo "*.pyc" >> .gitignore
echo "*.db" >> .gitignore
echo "__pycache__/" >> .gitignore
echo ".env" >> .gitignore

# Commit files
git commit -m "Initial commit: AI Chatbot web application"
```

### Step 4: Connect to GitHub

```bash
# Add remote repository
git remote add origin https://github.com/yourusername/ai-chatbot-project.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 5: Verify on GitHub

1. Go to your GitHub repository URL
2. Verify all files are uploaded
3. Add a nice description in "About" section

---

## 🌐 Deployment on Render

### Step 1: Prepare for Deployment

Update `app.py` for production:

```python
if __name__ == '__main__':
    # Production settings
    app.run(
        debug=False,        # Disable debug mode
        host='0.0.0.0',
        port=int(os.environ.get('PORT', 5000))
    )
```

### Step 2: Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Authorize Render to access your GitHub

### Step 3: Deploy from GitHub

1. Click "New +" button
2. Select "Web Service"
3. Connect your GitHub repository
4. Select `ai-chatbot-project` repository

### Step 4: Configure Deployment

- **Name:** `ai-chatbot`
- **Environment:** `Python 3`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `gunicorn app:app`
- **Environment Variables:**
  - Key: `FLASK_SECRET_KEY`
  - Value: Your secret key

### Step 5: Deploy

1. Click "Create Web Service"
2. Wait 2-3 minutes for deployment
3. Get your URL (e.g., `https://ai-chatbot-xxx.onrender.com`)
4. Share with others!

### Step 6: Monitor Deployment

- Check deployment logs
- Monitor application performance
- Restart if needed

---

## 📝 Code Explanation Guide

### app.py - Backend Breakdown

#### 1. Imports & Setup (Lines 1-30)
```python
from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
```
- Imports Flask framework and database tools
- Creates Flask application instance

#### 2. Database Models (Lines 40-80)
```python
class ChatMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_message = db.Column(db.String(500))
    bot_response = db.Column(db.String(1000))
    timestamp = db.Column(db.DateTime)
```
- Defines how messages are stored in database
- Each field represents a column in the table

#### 3. Chat Route (Lines 150-200)
```python
@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json()
    user_message = data.get('user_message')
    bot_response = chatbot.get_response(user_message)
    return jsonify({'success': True, 'bot_response': bot_response})
```
- Receives messages from frontend
- Generates response
- Returns JSON to frontend

#### 4. Chatbot Engine (Lines 90-130)
```python
class ChatbotEngine:
    def get_response(self, user_input):
        # Rule-based responses
        if 'hello' in user_input.lower():
            return "Hello!"
```
- Simple rule-based chatbot
- Can be replaced with OpenAI API

### index.html - Frontend Structure

#### 1. Sidebar (Lines 30-80)
- Logo and branding
- "New Chat" button
- Chat history list
- Theme toggle

#### 2. Main Chat Area (Lines 85-150)
- Chat header
- Messages container
- Input form

#### 3. Settings Modal (Lines 155-195)
- Theme selection
- Statistics display
- Export button

### script.js - Interactivity

#### 1. Send Message Function
```javascript
async function handleSendMessage(event) {
    const message = elements.messageInput.value;
    const response = await fetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ user_message: message })
    });
}
```
- Gets message from input
- Sends to backend API
- Displays response

#### 2. Theme Toggle
```javascript
function toggleTheme() {
    document.body.classList.toggle('light-mode');
}
```
- Adds/removes CSS class
- CSS handles visual changes

#### 3. Auto-scroll
```javascript
function scrollToBottom() {
    container.scrollTop = container.scrollHeight;
}
```
- Automatically scrolls to latest message

---

## 📋 Internship Submission Guide

### What to Include in Your Submission

#### 1. Project Description
```
AI Chatbot Web Application - A full-stack web application that demonstrates
modern web development practices, including frontend UI design, backend API
development, and database integration.
```

#### 2. Technology Stack Summary
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Python Flask
- **Database:** SQLite
- **Architecture:** REST API

#### 3. Features Implemented
- ✅ Real-time chat messaging
- ✅ Dark/light mode theme toggle
- ✅ Chat history storage and management
- ✅ Responsive design (mobile-friendly)
- ✅ Typing animations
- ✅ Settings and preferences
- ✅ Export chat history
- ✅ Statistics tracking

#### 4. Key Accomplishments
- Built complete full-stack application
- Implemented modern UI/UX patterns (ChatGPT-style)
- Created RESTful API with proper error handling
- Designed responsive layouts for all devices
- Integrated SQLite database with ORM
- Added theme customization system

#### 5. Learning Outcomes
- Full-stack web development
- Flask framework expertise
- Frontend JavaScript for dynamic interactions
- Database design and management
- RESTful API design principles
- Responsive web design
- Git version control

#### 6. Live Demo Link
```
https://your-app-name.onrender.com
```

#### 7. GitHub Repository
```
https://github.com/yourusername/ai-chatbot-project
```

#### 8. README File
- Clear project description
- Installation instructions
- How to run locally
- API documentation
- Screenshots (optional)
- Future enhancements

#### 9. Code Quality Highlights
- Well-commented code
- Proper error handling
- Input validation
- Security best practices
- Clean code structure
- Consistent naming conventions

#### 10. Deployment Certificate
- Show evidence of deployment on Render
- Screenshot of live application
- Working API endpoints

---

## 🚀 Future Enhancements

### Short Term
- [ ] User authentication (login/signup)
- [ ] Multiple chat threads
- [ ] Message search functionality
- [ ] Improved chatbot responses
- [ ] Voice input/output

### Medium Term
- [ ] OpenAI API integration
- [ ] Different AI models
- [ ] User profiles
- [ ] Message encryption
- [ ] Admin dashboard

### Long Term
- [ ] Machine learning models
- [ ] Custom training data
- [ ] Mobile app (React Native)
- [ ] Team collaboration features
- [ ] Advanced analytics

---

## 📚 Resources & Learning

### Official Documentation
- [Flask Documentation](https://flask.palletsprojects.com/)
- [SQLAlchemy](https://www.sqlalchemy.org/)
- [MDN Web Docs](https://developer.mozilla.org/)

### Tutorials
- [Flask Mega-Tutorial](https://blog.miguelgrinberg.com/post/the-flask-mega-tutorial-part-i-hello-world)
- [JavaScript.info](https://javascript.info/)
- [CSS-Tricks](https://css-tricks.com/)

### Tools
- [Visual Studio Code](https://code.visualstudio.com/) - Code editor
- [Postman](https://www.postman.com/) - API testing
- [DB Browser for SQLite](https://sqlitebrowser.org/) - Database viewer

---

## 📄 License

This project is open source and available under the MIT License. Feel free to use, modify, and distribute for personal and commercial projects.

---

## 👨‍💼 About This Project

This AI Chatbot Web Application is a comprehensive learning project that covers:
- Modern web development practices
- Full-stack development workflow
- Professional code organization
- Deployment and DevOps basics
- Project management and documentation

Perfect for:
- Internship portfolios
- Learning full-stack development
- Interview demonstrations
- Starting your development career

---

## 📞 Support & Questions

If you encounter issues:

1. **Check README** - Most common issues are here
2. **Review Code Comments** - Detailed explanations in code
3. **Check Terminal Output** - Error messages are informative
4. **Test API** - Use Postman to test endpoints
5. **Check Browser Console** - Frontend errors shown here (F12)

---

## 🎉 Get Started Now!

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Run the application
python app.py

# 3. Open browser
# Visit http://localhost:5000

# 4. Start chatting!
```

---

**Happy coding! 🚀**

*Built with ❤️ by AI Chatbot Team*

Last Updated: May 29, 2024
"# ai-chatbot-project" 
