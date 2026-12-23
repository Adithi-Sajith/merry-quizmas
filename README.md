# Merry Quizmas! — Flask Christmas Quiz

## Run locally

1. Install Python 3.9 or newer.
2. Open a terminal in this folder.
3. Create and activate a virtual environment (recommended).
4. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

5. Start the Flask app:

   ```bash
   python app.py
   ```

6. Visit http://127.0.0.1:5000

## API

### `GET /api/questions/<level>`
Supported levels: `warmup`, `medium`, `hard`. Returns question text only.

### `POST /api/quiz`
Send JSON:

```json
{
  "level": "warmup",
  "answers": [1, 2, 3, 0, 1]
}
```

The API returns JSON with the score, one-mark-per-correct-answer results, and the correct answer for every question. Answers are checked on the server, not in browser JavaScript.

## Project structure

- `app.py` — Flask routes, question bank and answer checking
- `templates/index.html` — page structure
- `static/style.css` — burgundy Christmas styling and animations
- `static/script.js` — page flow, multiple-choice answers and API calls
- `static/mood-reference.webp` — supplied visual mood reference

The quiz uses interactive multiple-choice questions. Each question displays four answer options, and users select their preferred answer before proceeding to the next question. Results, individual marks, and the correct answers are displayed at the end of the quiz.


The browser submits the selected option indexes (0–3) to the POST API. The server holds the correct answers and returns the score and review.
