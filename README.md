# Trivia Quiz

A browser trivia game built with [Next.js](https://nextjs.org) (App Router) and React.

## Features
- One page, 5 questions from **Entertainment: Film** (local dummy data)
- 4 answer buttons per question
- After each click: the right answer turns green, a wrong pick turns red,
  and a banner says if you were right or wrong
- Score is always visible at the top
- At the end: your final score and a **Play again** button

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
- `components/Quiz.js`: game state (current question, selected answer, score)
- `components/ScoreBoard.js`: the always-visible score
- `components/QuestionCard.js`: one question, its answers and the right/wrong feedback
- `components/AnswerButton.js`: a single answer button (idle / correct / wrong / neutral)
- `components/ResultScreen.js`: final score and Play again
- `data/questions.js`: the 5 local questions (edit or add your own here)
