# 🌐 Deployment Guide - AI Chatbot

Comprehensive guide for deploying the AI Chatbot to production environments.

---

## Table of Contents

1. [Local Deployment](#local-deployment)
2. [Render Deployment](#render-deployment)
3. [Heroku Deployment](#heroku-deployment)
4. [Vercel + Backend](#vercel--backend)
5. [AWS Deployment](#aws-deployment)
6. [Docker Deployment](#docker-deployment)
7. [Production Checklist](#production-checklist)

---

## Local Deployment

### Development Server (For Testing)

```bash
# Activate virtual environment
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt

# Run development server
python app.py
```

**Access:** http://localhost:5000

### Production Server (For Local Hosting)

```bash
# Install Gunicorn
pip install gunicorn

# Run with Gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app

# With auto-reload
gunicorn -w 4 -b 0.0.0.0:5000 --reload app:app
```

---

## Render Deployment

### ✅ Recommended for Beginners

Render is free and requires minimal configuration.

### Step 1: Prepare Code

Update `app.py`:

```python
import os

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(
        host='0.0.0.0',
        port=port,
        debug=False
    )
```

### Step 2: Update requirements.txt

```bash
pip freeze > requirements.txt
```

Ensure it includes gunicorn:
```
Flask==2.3.3
Flask-SQLAlchemy==3.0.5
gunicorn==21.2.0
```

### Step 3: Push to GitHub

```bash
git add .
git commit -m "Prepare for deployment"
git push origin main
```

### Step 4: Create Render Account

1. Go to [render.com](https://render.com)
2. Click "Get Started"
3. Sign up with GitHub
4. Authorize Render

### Step 5: Create Web Service

1. Dashboard → "New +"
2. Select "Web Service"
3. Connect your repository
4. Select the repository

### Step 6: Configure Deployment

| Setting | Value |
|---------|-------|
| Name | `ai-chatbot` |
| Environment | `Python 3` |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `gunicorn app:app` |

### Step 7: Environment Variables

1. Click "Advanced"
2. Add environment variables:

| Key | Value |
|-----|-------|
| `FLASK_SECRET_KEY` | Generate random string |
| `FLASK_ENV` | `production` |

### Step 8: Deploy

1. Click "Create Web Service"
2. Wait 2-3 minutes
3. Your app will be live!

### Your Live URL

```
https://ai-chatbot-xxx.onrender.com
```

### Free Tier Limitations

- Spins down after 15 minutes of inactivity
- 0.5 CPU cores
- 512MB RAM
- Limited bandwidth

**Upgrade to Paid** ($7+/month) for always-on server.

---

## Heroku Deployment

### Preparation

```bash
# Install Heroku CLI
# Windows: https://cli-assets.heroku.com/branches/main/windows/heroku-x64.exe
# macOS: brew install heroku

# Login to Heroku
heroku login

# Create Procfile
echo "web: gunicorn app:app" > Procfile

# Create runtime.txt
echo "python-3.11.4" > runtime.txt

# Commit
git add Procfile runtime.txt
git commit -m "Add Heroku configuration"
```

### Deploy

```bash
# Create Heroku app
heroku create ai-chatbot

# Set environment variables
heroku config:set FLASK_SECRET_KEY=your-secret-key

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Database Persistence

Note: Heroku's ephemeral filesystem means database resets on dyno restart.
For persistent data, upgrade to paid tier or use PostgreSQL addon.

---

## Vercel + Backend

### Frontend on Vercel + Backend on Render

**Recommended for** keeping frontend and backend separate.

### Step 1: Separate Frontend

Create `public/` folder with static files:

```
vercel-frontend/
├── index.html
├── static/
│   ├── style.css
│   └── script.js
└── vercel.json
```

### Step 2: Update API Calls

In `script.js`:

```javascript
const API_BASE = 'https://your-backend.onrender.com';

fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    body: JSON.stringify(data)
})
```

### Step 3: Deploy Backend (as before)

Deploy Flask app to Render.

### Step 4: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Import project
4. Deploy

---

## AWS Deployment

### Using AWS EC2

### Step 1: Launch EC2 Instance

1. Go to [AWS Console](https://console.aws.amazon.com)
2. EC2 → Instances → Launch Instance
3. Choose Ubuntu 22.04 LTS
4. Instance type: t2.micro (free tier)
5. Configure security group (allow ports 80, 443, 22)

### Step 2: Connect and Setup

```bash
# SSH into instance
ssh -i your-key.pem ubuntu@your-instance-ip

# Update system
sudo apt update
sudo apt upgrade -y

# Install Python and pip
sudo apt install python3 python3-pip -y

# Install dependencies
pip3 install flask flask-sqlalchemy gunicorn
```

### Step 3: Upload Code

```bash
# Using SCP
scp -i your-key.pem -r ai-chatbot-project ubuntu@your-ip:~/

# Or use Git
git clone https://github.com/yourusername/ai-chatbot-project.git
```

### Step 4: Run with Supervisor

```bash
# Install Supervisor
sudo apt install supervisor -y

# Create config file
sudo nano /etc/supervisor/conf.d/chatbot.conf
```

Add:
```ini
[program:chatbot]
directory=/home/ubuntu/ai-chatbot-project
command=/usr/bin/python3 -m gunicorn -w 4 -b 0.0.0.0:5000 app:app
autostart=true
autorestart=true
user=ubuntu
```

### Step 5: Configure Nginx

```bash
# Install Nginx
sudo apt install nginx -y

# Configure reverse proxy
sudo nano /etc/nginx/sites-available/default
```

Add:
```nginx
location / {
    proxy_pass http://localhost:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

### Step 6: Setup Domain

Use AWS Route 53 or point domain registrar to EC2 IP.

---

## Docker Deployment

### Create Dockerfile

Create `Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Expose port
EXPOSE 5000

# Run application
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "app:app"]
```

### Create Docker Compose File

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  chatbot:
    build: .
    ports:
      - "5000:5000"
    environment:
      FLASK_SECRET_KEY: your-secret-key
      FLASK_ENV: production
    volumes:
      - ./chatbot.db:/app/chatbot.db
```

### Build and Run

```bash
# Build image
docker build -t ai-chatbot .

# Run container
docker run -p 5000:5000 ai-chatbot

# Or with Docker Compose
docker-compose up
```

### Deploy to Docker Hub

```bash
# Login
docker login

# Tag image
docker tag ai-chatbot yourusername/ai-chatbot:latest

# Push
docker push yourusername/ai-chatbot:latest
```

---

## Production Checklist

### Security

- [ ] Change `FLASK_SECRET_KEY` to random string
- [ ] Set `DEBUG = False` in production
- [ ] Use HTTPS (SSL/TLS certificate)
- [ ] Validate all user inputs
- [ ] Sanitize HTML output
- [ ] Use security headers
- [ ] Enable CORS only for trusted domains
- [ ] Implement rate limiting
- [ ] Use environment variables for secrets
- [ ] Enable database encryption

### Performance

- [ ] Enable caching
- [ ] Compress static files
- [ ] Use CDN for assets
- [ ] Optimize database queries
- [ ] Monitor response times
- [ ] Setup auto-scaling
- [ ] Enable gzip compression
- [ ] Minimize JavaScript/CSS

### Monitoring

- [ ] Setup error logging
- [ ] Monitor server metrics
- [ ] Track application performance
- [ ] Setup alerts for failures
- [ ] Monitor disk usage
- [ ] Track database size
- [ ] Monitor API response times
- [ ] Setup uptime monitoring

### Backup & Recovery

- [ ] Backup database regularly
- [ ] Test recovery procedures
- [ ] Keep backups off-site
- [ ] Document recovery steps
- [ ] Test disaster recovery plan

### Testing

- [ ] Run all unit tests
- [ ] Perform load testing
- [ ] Test all API endpoints
- [ ] Test on production-like environment
- [ ] Verify SSL certificate
- [ ] Test mobile responsiveness

### Deployment

- [ ] Update README for deployment
- [ ] Document environment variables
- [ ] Create deployment runbook
- [ ] Backup current version
- [ ] Test rollback procedure
- [ ] Plan maintenance window (if needed)
- [ ] Notify users if needed

---

## Environment Variables Template

Create `.env` in production:

```env
# Security
FLASK_SECRET_KEY=your-random-secret-key-here
FLASK_ENV=production
DEBUG=False

# Database
DATABASE_URL=sqlite:///chatbot.db

# Logging
LOG_LEVEL=INFO

# Optional: OpenAI Integration
OPENAI_API_KEY=your-api-key-here

# Server
PORT=5000
```

---

## SSL/TLS Certificate

### Using Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get certificate
sudo certbot certonly --nginx -d yourdomain.com

# Configure Nginx
sudo nano /etc/nginx/sites-available/default
```

Add:
```nginx
ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
ssl_protocols TLSv1.2 TLSv1.3;
```

### Auto-renewal

```bash
# Enable auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

## Monitoring & Logging

### Application Logging

Add to `app.py`:

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)

@app.before_request
def log_request():
    logger.info(f"{request.method} {request.path}")
```

### Uptime Monitoring

Use services like:
- [Pingdom](https://www.pingdom.com/)
- [UptimeRobot](https://uptimerobot.com/)
- [Datadog](https://www.datadoghq.com/)

---

## Troubleshooting Production

### Port Already in Use

```bash
# Find process on port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Database Lock

```bash
# Remove lock file
rm chatbot.db-journal

# Restart application
```

### Memory Leak

```bash
# Monitor memory
watch -n 1 'ps aux | grep gunicorn'

# Restart workers
supervisorctl restart chatbot
```

---

## Cost Comparison

| Platform | Free Tier | Paid |
|----------|-----------|------|
| Render | Yes (cold starts) | $7+/month |
| Heroku | No | $7+/month |
| AWS EC2 | 12 months | $3-10/month |
| Vercel | Yes (frontend) | Varies |
| Docker Hub | Yes | $5+/month |

---

## Recommended Setup

**Best Overall:** Render (simple, free, reliable)
**Best Performance:** AWS EC2 (more control)
**Best Scalability:** Docker + Kubernetes
**Best for Learning:** Local server + Ngrok for sharing

---

## Next Steps

1. Choose deployment platform
2. Follow step-by-step guide
3. Test thoroughly
4. Monitor production
5. Setup backups
6. Plan scaling strategy

---

**Happy deploying! 🚀**
