# Deployment Guide for KGEI Scenario Analysis

## Quick Deploy to Vercel (3 Steps)

### Step 1: Install Dependencies
```bash
cd kgei-analysis
npm install
```

### Step 2: Test Locally (Optional)
```bash
npm run dev
```
Visit http://localhost:5173 to see your app running locally.

### Step 3: Deploy to Vercel

#### Option A: Using Vercel CLI (Fastest)
```bash
# Install Vercel CLI globally
npm install -g vercel

# Deploy (follow the prompts)
vercel

# For production deployment
vercel --prod
```

#### Option B: Using Git + Vercel Dashboard
1. Initialize git repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: KGEI Scenario Analysis"
   ```

2. Push to GitHub:
   ```bash
   # Create a new repository on GitHub first, then:
   git remote add origin https://github.com/YOUR_USERNAME/kgei-analysis.git
   git branch -M main
   git push -u origin main
   ```

3. Deploy on Vercel:
   - Go to https://vercel.com/new
   - Click "Import Project"
   - Select your GitHub repository
   - Vercel will auto-detect Vite settings
   - Click "Deploy"

#### Option C: Manual Upload
1. Build the project:
   ```bash
   npm run build
   ```

2. Go to https://vercel.com/new
3. Drag and drop the `dist` folder

## Your App is Ready! 🎉

After deployment, Vercel will give you a URL like:
- `https://kgei-analysis.vercel.app`
- `https://kgei-analysis-username.vercel.app`

## Updating Your Deployment

### If using Vercel CLI:
```bash
vercel --prod
```

### If using Git:
```bash
git add .
git commit -m "Update analysis"
git push
```
Vercel will automatically redeploy!

## Troubleshooting

### Build fails?
Make sure you ran `npm install` first.

### Port already in use?
Change the port in `vite.config.js` or kill the process using port 5173.

### Need help?
Check the Vercel logs in your dashboard at https://vercel.com/dashboard

## Project Structure
```
kgei-analysis/
├── src/
│   ├── App.jsx          # Your scenario analysis component
│   └── main.jsx         # React entry point
├── index.html           # HTML template
├── package.json         # Dependencies
├── vite.config.js       # Vite configuration
├── vercel.json          # Vercel deployment config
└── README.md           # Documentation
```

## What's Included

✅ Complete React + Vite setup
✅ Recharts for data visualization
✅ Responsive design
✅ Interactive WTI slider
✅ Scenario comparison table
✅ EBITDA and price charts
✅ Ready for Vercel deployment
✅ Git-ready with .gitignore

## Next Steps

1. Customize the analysis parameters in `src/App.jsx`
2. Update company information
3. Add your own branding
4. Deploy and share!
