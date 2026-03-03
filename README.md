# KGEI WTI Scenario Analysis

Interactive financial analysis tool for KGEI stock valuation based on WTI oil price scenarios.

## Features

- **Live WTI Calculator**: Interactive slider to see real-time impact of oil prices
- **Scenario Analysis**: Pre-configured scenarios from Bear to Super Bull markets
- **Financial Metrics**: EBITDA, Net Income, EPS, and Implied Stock Price calculations
- **Interactive Charts**: Visualize EBITDA, Net Income, and Implied Price vs WTI
- **Comprehensive Assumptions**: Transparent model with all key assumptions displayed

## Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Deploy to Vercel

### Option 1: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Option 2: Deploy via Git

1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Vercel will auto-detect Vite and deploy

### Option 3: Deploy via Vercel Dashboard

1. Build the project: `npm run build`
2. Go to [vercel.com](https://vercel.com)
3. Drag and drop the `dist` folder

## Project Structure

```
kgei-analysis/
├── src/
│   ├── App.jsx          # Main application component
│   └── main.jsx         # React entry point
├── index.html           # HTML template
├── package.json         # Dependencies
├── vite.config.js       # Vite configuration
└── README.md           # This file
```

## Model Assumptions

- **Production**: 5,000 BOEPD average (conservative estimate)
- **Oil Mix**: ~70% oil, 30% gas/NGL
- **Royalty Rate**: 20%
- **Operating Costs**: $7.20/BOE
- **G&A**: $5.8M/year
- **D&A**: $18M/year
- **Interest**: $2.5M/year
- **Tax Rate**: 21%
- **Net Debt**: $28.9M
- **Shares Outstanding**: 35.5M

## Technologies

- React 18
- Vite
- Recharts (for data visualization)

## License

Private - For internal use only
