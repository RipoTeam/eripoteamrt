# Deploy to Netlify

## Method 1: Drag and Drop (Easiest)

1. Go to [netlify.com](https://netlify.com)
2. Sign up or log in
3. Drag the entire folder to the deploy area
4. Your site will be live in minutes!

## Method 2: Git Integration

1. Create a GitHub repository
2. Push your code to GitHub
3. Connect Netlify to your GitHub repository
4. Deploy automatically

## Method 3: Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod --dir .
```

## Files to Deploy

Make sure these files are in your deployment:
- `index.html` (main app)
- `netlify.toml` (configuration)
- `README.md` (documentation)

## Firebase Configuration

The Firebase configuration is already set up in the code. Make sure your Firebase project has:
- Authentication enabled
- Firestore database enabled
- Proper security rules
