# Gifted exam practice (תרגול למבחן מחוננים)

A free, open-source Hebrew practice exam that runs entirely in the browser: no login, no server, no tracking.
Answers are kept in `localStorage`.

**Live: https://iq145.github.io/gifted-exam-practice/**

This is an independent project. It is not affiliated with or endorsed by the Israeli Ministry of Education,
and all questions in it are original.

## Features
- Sentence completion, number series, logic, analogies, math and shape puzzles
- Multiple choice, typed answers and drag-and-drop (mouse, touch or keyboard)
- Question bar, flags, font size, scoring and review at the end

## Develop
No build step and no dependencies.

    npm start   # http://localhost:8000
    npm test

## Adding questions
Edit [`questions.js`](questions.js). Each section is a list of pages:

| type | fields |
|---|---|
| `info` | `html` |
| `choice` | `html`, `choices` (HTML strings), `answer` (index), `explain` |
| `text` | `html`, `answer` (string), `explain` |
| `drag` | `html`, `tiles`, `slots`, `answer` (tile index for each slot), `explain` |

Page content is inserted as HTML, so review contributed questions as you would review code.
Increase `version` when you reorder or remove pages, so saved answers don't land on the wrong question.

## License
MIT
