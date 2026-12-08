# Trivia Quiz

A browser trivia game built with [Next.js](https://nextjs.org) (App Router) and React.

## Features
- 10 random questions per game from a bank of 20
- Answers are shuffled every time
- 15-second timer per question
- Shows the right answer after each guess
- Saves your best score in the browser (localStorage)

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

For a production build: `npm run build` then `npm start`.

## Project structure
- `app/layout.js`: root layout and page metadata
- `app/page.js`: home page, renders the quiz
- `app/globals.css`: styling
- `components/Quiz.js`: game state (screens, score, best score)
- `components/StartScreen.js`, `QuestionCard.js`, `ResultScreen.js`: the three screens
- `data/questions.js`: the question bank (add your own questions here)
