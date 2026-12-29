# Gifted exam practice (תרגול למבחן מחוננים)

Free, open-source Hebrew practice exams that runs entirely in the browser: no login, no server, no tracking.
Answers are kept in `localStorage`.

**Live: https://iq145.github.io/gifted-exam-practice/**

This is an independent project. It is not affiliated with or endorsed by the Israeli Ministry of Education,
and all questions in it are original.

## What's inside
- 3 full practice exams, each with 6 sections of 12 questions: verbal reasoning, number series, analogies, logic, math and shapes
- 90-minute timer per exam (it runs only while the exam is open)
- Multiple choice, typed answers and drag-and-drop
- Answers and explanations after you submit
- Progress saved in the browser, with reset per exam or for everything

## Develop
No build step and no dependencies.

    npm start   # http://localhost:8000
    npm test

## Adding questions
Exams are in [`exams/`](exams/). Use the builders in [`exams/lib.js`](exams/lib.js): give the correct option first,
and for anything that can be computed, give a `verify`/`solve` function so `npm test` checks the answer.

Page content is inserted as HTML, so review contributed questions as you would review code.
Raise an exam's `version` when you reorder or remove questions, so saved answers don't land on the wrong one.

## License
MIT
