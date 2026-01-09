# 🔑 How to Get a New Google Gemini API Key

## ⚠️ Current Issue
Your Google API key has **EXPIRED**. You need to get a new one.

## 📝 Steps to Fix (Takes 2 minutes):

### 1. Get a FREE API Key from Google AI Studio

**Go to:** https://aistudio.google.com/app/apikey

### 2. Sign in with your Google Account
- Use any Google/Gmail account
- No credit card required - it's FREE!

### 3. Create API Key
- Click the **"Create API Key"** button
- Choose **"Create API key in new project"** or select existing project
- Copy the API key (starts with `AIza...`)

### 4. Update the .env file

Open: `d:/careloop-frontend/ai-agent-specialist/.env`

Replace this line:
```
GOOGLE_API_KEY=YOUR_NEW_API_KEY_HERE
```

With your new key:
```
GOOGLE_API_KEY=AIzaSyABCDEFGHIJKLMNOPQRSTUVWXYZ123456
```

### 5. Restart the Service

In terminal:
```bash
cd d:\careloop-frontend\ai-agent-specialist
npm start
```

Or just press `Ctrl+C` to stop the current service and run `npm start` again.

## ✅ Done!

Once you update the API key and restart, the AI Specialist Finder will work perfectly!

## 📊 API Key Limits (FREE Tier)

- **60 requests per minute** - More than enough!
- **1,500 requests per day** - Plenty for development
- **Completely FREE** - No charges ever

## 🔒 Security Note

- Keep your API key private
- Never commit `.env` file to Git
- The `.gitignore` already excludes it

## ❓ Need Help?

If you see "API key expired" again in the future, just repeat these steps to get a fresh key!

---

**Quick Link:** https://aistudio.google.com/app/apikey
