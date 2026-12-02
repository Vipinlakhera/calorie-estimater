# NutriAI — Calorie Estimator

A responsive, browser-based nutrition tracking project designed as a student AI-project prototype.

## Features
- Food search with a built-in sample nutrition database
- Portion/serving adjustment and estimated calories + protein/carbs/fat
- Daily food diary with meal categories and remove controls
- Custom food entry
- Daily calorie and macro targets with progress bars
- Rule-based Smart Coach that adapts its tips to logged meals
- Meal idea cards
- BMI calculator
- Local browser storage (your diary and goals persist on this device)
- Responsive layout for desktop and mobile

## Run
1. Download and extract the project ZIP.
2. Open `index.html` in a modern browser.
3. No installation or server is required.

## Important project note
This version uses a transparent, rule-based nutrition database and coach logic. It does **not** run a trained machine-learning model or recognize food from photos. Nutrition values are approximate and vary by serving size, recipe, and brand. For a genuine AI extension, connect a backend API to a food-recognition model and validate its output against a nutrition database; keep API keys on the backend, never in browser JavaScript.

## Suggested next AI extension
- Upload a meal photo
- Send it from a secure backend to a food-image recognition model
- Ask the model for likely food items and portion estimates
- Map recognized foods to a nutrition database
- Show confidence/uncertainty and let the user confirm before logging

## Files
- `index.html` — app structure
- `style.css` — responsive interface
- `app.js` — food data, calorie calculations, diary, goals, and coach rules
