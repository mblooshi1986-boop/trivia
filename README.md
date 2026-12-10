# Trivia Quiz

A browser trivia game built with [Next.js](https://nextjs.org) (App Router) and React.

## Features
- One page, 5 questions from **Entertainment: Film**, loaded live from
  [Open Trivia DB](https://opentdb.com) (category 11) — a new set every game
- Loading and error states; if the API can't be reached you can retry or
  play 5 offline backup questions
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
- `components/StatusMessage.js`: loading and error messages
- `lib/opentdb.js`: fetches and decodes questions from Open Trivia DB
- `data/questions.js`: offline backup questions

Questions are from Open Trivia DB, licensed under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
