# 🧪 Testing & Debugging Guide

Comprehensive guide for testing and debugging the AI Chatbot application.

---

## Table of Contents

1. [Manual Testing](#manual-testing)
2. [Unit Testing](#unit-testing)
3. [API Testing](#api-testing)
4. [Frontend Testing](#frontend-testing)
5. [Debugging Tips](#debugging-tips)
6. [Performance Testing](#performance-testing)
7. [Security Testing](#security-testing)

---

## Manual Testing

### Chat Features

- [ ] Send a single word message
- [ ] Send a long message (near 500 characters)
- [ ] Send message with special characters
- [ ] Send message with emojis
- [ ] Leave message input empty and try to send
- [ ] Verify character count updates correctly
- [ ] Verify bot responds appropriately
- [ ] Verify timestamps are displayed

### UI Features

- [ ] Dark mode toggle works
- [ ] Light mode toggle works
- [ ] Settings modal opens
- [ ] Settings modal closes
- [ ] New chat button works
- [ ] Clear history button works
- [ ] Export chat history button works

### History Features

- [ ] Chat history displays after sending messages
- [ ] Click history item (placeholder functionality)
- [ ] History list updates after new messages
- [ ] Clear history removes all items
- [ ] Statistics update correctly

### Responsive Design

- [ ] Test on desktop (1920x1080)
- [ ] Test on tablet (768x1024)
- [ ] Test on mobile (375x667)
- [ ] Sidebar responsive behavior
- [ ] Messages display correctly on mobile
- [ ] Input area works on mobile
- [ ] Modal responsive on all sizes

### Browser Compatibility

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

### Performance

- [ ] Page loads quickly
- [ ] Messages appear instantly
- [ ] Smooth animations
- [ ] No lag on interactions
- [ ] Scrolling is smooth

---

## Unit Testing

### Setup Testing Framework

```bash
pip install pytest pytest-flask
```

### Create test_app.py

```python
import pytest
from app import app, db, ChatMessage, UserSetting
import json

@pytest.fixture
def client():
    """Create a test client"""
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.app_context():
        db.create_all()
        yield app.test_client()
        db.session.remove()
        db.drop_all()

def test_index_page(client):
    """Test main page loads"""
    response = client.get('/')
    assert response.status_code == 200

def test_send_message(client):
    """Test sending a message"""
    response = client.post('/api/chat', 
        json={'user_message': 'Hello'},
        content_type='application/json'
    )
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['success'] == True
    assert data['user_message'] == 'Hello'
    assert 'bot_response' in data

def test_empty_message(client):
    """Test sending empty message"""
    response = client.post('/api/chat',
        json={'user_message': ''},
        content_type='application/json'
    )
    assert response.status_code == 400
    data = json.loads(response.data)
    assert data['success'] == False

def test_message_too_long(client):
    """Test message exceeding character limit"""
    long_message = 'a' * 501
    response = client.post('/api/chat',
        json={'user_message': long_message},
        content_type='application/json'
    )
    assert response.status_code == 400

def test_get_history(client):
    """Test retrieving chat history"""
    # Send a message first
    client.post('/api/chat',
        json={'user_message': 'Hello'},
        content_type='application/json'
    )
    
    # Get history
    response = client.get('/api/history')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['success'] == True
    assert len(data['messages']) == 1

def test_clear_history(client):
    """Test clearing history"""
    # Send a message
    client.post('/api/chat',
        json={'user_message': 'Hello'},
        content_type='application/json'
    )
    
    # Clear history
    response = client.delete('/api/history')
    assert response.status_code == 200
    
    # Verify empty
    response = client.get('/api/history')
    data = json.loads(response.data)
    assert data['count'] == 0

def test_theme_settings(client):
    """Test theme endpoints"""
    # Get default theme
    response = client.get('/api/settings/theme')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['theme'] == 'dark'
    
    # Change theme
    response = client.post('/api/settings/theme',
        json={'theme': 'light'},
        content_type='application/json'
    )
    assert response.status_code == 200
    
    # Verify change
    response = client.get('/api/settings/theme')
    data = json.loads(response.data)
    assert data['theme'] == 'light'

def test_invalid_theme(client):
    """Test invalid theme"""
    response = client.post('/api/settings/theme',
        json={'theme': 'invalid'},
        content_type='application/json'
    )
    assert response.status_code == 400

def test_statistics(client):
    """Test statistics endpoint"""
    response = client.get('/api/stats')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'total_messages' in data
    assert 'total_conversations' in data
    assert 'theme' in data
```

### Run Tests

```bash
# Run all tests
pytest

# Run with verbose output
pytest -v

# Run specific test
pytest test_app.py::test_send_message

# Run with coverage
pip install pytest-cov
pytest --cov=. test_app.py
```

### Expected Output

```
test_app.py::test_index_page PASSED
test_app.py::test_send_message PASSED
test_app.py::test_empty_message PASSED
test_app.py::test_message_too_long PASSED
test_app.py::test_get_history PASSED
test_app.py::test_clear_history PASSED
test_app.py::test_theme_settings PASSED
test_app.py::test_invalid_theme PASSED
test_app.py::test_statistics PASSED

====== 9 passed ======
```

---

## API Testing with Postman

### Download and Install

1. Go to [postman.com](https://www.postman.com/downloads/)
2. Download Postman
3. Install and launch

### Test Endpoints

#### 1. Send Message

- **Method:** POST
- **URL:** `http://localhost:5000/api/chat`
- **Headers:** 
  - Key: `Content-Type`
  - Value: `application/json`
- **Body (raw JSON):**
```json
{
    "user_message": "Hello, how are you?"
}
```
- **Expected Response:**
```json
{
    "success": true,
    "user_message": "Hello, how are you?",
    "bot_response": "I'm doing great! Thanks for asking.",
    "timestamp": "2024-05-29 10:30:45"
}
```

#### 2. Get Chat History

- **Method:** GET
- **URL:** `http://localhost:5000/api/history?limit=10`
- **Expected Response:**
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

#### 3. Get Theme

- **Method:** GET
- **URL:** `http://localhost:5000/api/settings/theme`

#### 4. Set Theme

- **Method:** POST
- **URL:** `http://localhost:5000/api/settings/theme`
- **Body:**
```json
{
    "theme": "light"
}
```

#### 5. Get Statistics

- **Method:** GET
- **URL:** `http://localhost:5000/api/stats`

#### 6. Export Chat

- **Method:** GET
- **URL:** `http://localhost:5000/api/export`

#### 7. Clear History

- **Method:** DELETE
- **URL:** `http://localhost:5000/api/history`

### Save Collection

1. Click "File" → "Export"
2. Choose "Postman Collection v2.1"
3. Save as `chatbot.postman_collection.json`

---

## Frontend Testing

### Browser Developer Tools

#### Open Developer Tools

- **Chrome/Edge:** F12 or Ctrl+Shift+I
- **Firefox:** F12 or Ctrl+Shift+I
- **Safari:** Cmd+Option+I

#### Console Testing

```javascript
// Test API calls
fetch('/api/chat', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({user_message: 'Hello'})
})
.then(r => r.json())
.then(d => console.log(d))

// Check theme
console.log(document.body.classList)

// Verify database
console.log(localStorage)
```

#### Check for Errors

1. Open Console tab (F12)
2. Look for red error messages
3. Check for warnings
4. Monitor network requests (Network tab)

#### Performance Analysis

1. Open Performance tab
2. Click Record
3. Interact with app
4. Click Stop
5. Analyze results

### Test Cases

```javascript
// Test character counter
const input = document.getElementById('messageInput');
input.value = 'Hello';
input.dispatchEvent(new Event('input'));
console.log(document.getElementById('characterCount').textContent); // Should show "5/500"

// Test message sending
document.getElementById('messageForm').dispatchEvent(new Event('submit'));

// Test theme toggle
document.getElementById('themeToggle').click();
console.log(document.body.classList.contains('light-mode'));
```

---

## Debugging Tips

### Common Issues & Solutions

#### Issue: Messages not saving to database

**Debug Steps:**
1. Check app.py console for errors
2. Verify database file exists (`chatbot.db`)
3. Check database permissions
4. Open DB Browser and inspect tables

**Solution:**
```python
# Add debug logging
import logging
logging.basicConfig(level=logging.DEBUG)

# In chat route
try:
    chat_message = ChatMessage(...)
    db.session.add(chat_message)
    db.session.commit()
    print("✅ Message saved")
except Exception as e:
    print(f"❌ Error saving: {e}")
    db.session.rollback()
```

#### Issue: Frontend not receiving bot response

**Debug Steps:**
1. Check browser console (F12)
2. Check Network tab for failed requests
3. Verify API endpoint URL is correct
4. Check Flask server logs

**Solution:**
```javascript
// Add debug logging
fetch('/api/chat', {...})
    .then(r => {
        console.log('Status:', r.status);
        return r.json();
    })
    .then(d => {
        console.log('Response:', d);
    })
    .catch(e => {
        console.error('Error:', e);
    });
```

#### Issue: Styling not applied

**Debug Steps:**
1. Hard refresh (Ctrl+Shift+R)
2. Clear browser cache
3. Check style.css is loading (Network tab)
4. Inspect element (Ctrl+Shift+C)

**Solution:**
```bash
# Restart Flask server
python app.py

# Clear static file cache
# Remove __pycache__ folder
```

#### Issue: Database locked error

**Debug Steps:**
1. Check if multiple instances running
2. Verify file permissions
3. Check for stuck database connections

**Solution:**
```bash
# On Windows
taskkill /F /IM python.exe

# On Mac/Linux
pkill -f "python app.py"

# Delete lock file
rm chatbot.db-journal
```

### Debug Mode

Enable verbose logging in `app.py`:

```python
import logging
from logging.handlers import RotatingFileHandler

if not app.debug:
    if not os.path.exists('logs'):
        os.mkdir('logs')
    file_handler = RotatingFileHandler('logs/chatbot.log',
                                       maxBytes=10240, 
                                       backupCount=10)
    file_handler.setFormatter(logging.Formatter(
        '%(asctime)s %(levelname)s: %(message)s '
        '[in %(pathname)s:%(lineno)d]'
    ))
    file_handler.setLevel(logging.INFO)
    app.logger.addHandler(file_handler)
    app.logger.setLevel(logging.INFO)
    app.logger.info('AI Chatbot startup')
```

### Print Debugging

```python
# Backend debugging
@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json()
    print(f"📨 Received: {data}")
    
    user_message = data.get('user_message', '').strip()
    print(f"📝 User message: {user_message}")
    
    bot_response = chatbot.get_response(user_message)
    print(f"🤖 Bot response: {bot_response}")
    
    return jsonify({...})
```

```javascript
// Frontend debugging
function handleSendMessage(event) {
    console.log('📤 Sending message...');
    
    const userMessage = elements.messageInput.value.trim();
    console.log('💬 Message:', userMessage);
    
    fetch('/api/chat', {...})
        .then(r => {
            console.log('✅ Response received:', r.status);
            return r.json();
        })
        .then(d => {
            console.log('📦 Data:', d);
        });
}
```

---

## Performance Testing

### Load Testing with Apache Bench

```bash
# Install Apache Bench
# Windows: https://httpd.apache.org/docs/
# Mac: brew install httpd
# Linux: sudo apt install apache2-utils

# Test 100 requests
ab -n 100 http://localhost:5000/

# Test with concurrency
ab -n 1000 -c 10 http://localhost:5000/

# Test API endpoint
ab -n 100 -p data.json -T application/json http://localhost:5000/api/chat
```

### Load Testing with Locust

```bash
pip install locust
```

Create `locustfile.py`:

```python
from locust import HttpUser, task, between

class ChatbotUser(HttpUser):
    wait_time = between(1, 5)
    
    @task
    def send_message(self):
        self.client.post('/api/chat', 
            json={'user_message': 'Hello'}
        )
    
    @task
    def get_history(self):
        self.client.get('/api/history')
```

Run:
```bash
locust -f locustfile.py --host=http://localhost:5000
```

Access: http://localhost:8089

---

## Security Testing

### SQL Injection

Test in Postman:
```json
{
    "user_message": "'; DROP TABLE chat_messages; --"
}
```

**Expected:** Should be treated as normal text, not executed.

### XSS (Cross-Site Scripting)

Test in chat:
```
<script>alert('XSS')</script>
```

**Expected:** Should display as text, not execute.

### CSRF Testing

Verify CSRF tokens are validated (if implemented).

### Input Validation

- [ ] Test with null values
- [ ] Test with very long strings
- [ ] Test with special characters
- [ ] Test with emojis
- [ ] Test with HTML tags
- [ ] Test with script tags

---

## Continuous Testing

### Setup GitHub Actions

Create `.github/workflows/tests.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    - uses: actions/setup-python@v2
      with:
        python-version: '3.11'
    
    - name: Install dependencies
      run: |
        pip install -r requirements.txt
        pip install pytest pytest-flask
    
    - name: Run tests
      run: pytest
```

---

## Testing Checklist

Before deployment:

- [ ] All unit tests pass
- [ ] All API endpoints tested
- [ ] Frontend works on all browsers
- [ ] Responsive design verified
- [ ] No console errors
- [ ] No 404 errors
- [ ] Database operations verified
- [ ] Theme toggle works
- [ ] Export functionality works
- [ ] Chat history persists
- [ ] Performance is acceptable
- [ ] Security vulnerabilities checked

---

**Happy testing! 🧪**
