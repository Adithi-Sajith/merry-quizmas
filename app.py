from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# The correct option is stored only on the server.
QUIZZES = {
    "warmup": {
        "title": "Warm-Up",
        "subtitle": "A little festive fun to get you started.",
        "questions": [
            {"question": "What are the two most traditional Christmas colors besides white?",
             "options": ["Blue and silver", "Red and green", "Gold and purple", "Pink and teal"], "correct": 1},
            {"question": "Which reindeer has a shiny red nose?",
             "options": ["Dasher", "Comet", "Rudolph", "Blitzen"], "correct": 2},
            {"question": "In the movie Home Alone, where is the McCallister family going on vacation when they leave Kevin behind?",
             "options": ["London", "Rome", "New York", "Paris"], "correct": 3},
            {"question": "What kind of beverage is traditionally left out for Santa on Christmas Eve?",
             "options": ["Milk", "Hot chocolate", "Apple juice", "Tea"], "correct": 0},
            {"question": "According to the song, what did my true love give to me on the first day of Christmas?",
             "options": ["Two turtle doves", "A partridge in a pear tree", "Five golden rings", "A calling bird"], "correct": 1},
        ],
    },
    "medium": {
        "title": "Sweat a Little",
        "subtitle": "You know your Christmas classics… don't you?",
        "questions": [
            {"question": "What popular Christmas song was actually written for Thanksgiving?",
             "options": ["Silent Night", "Jingle Bells", "Deck the Halls", "Joy to the World"], "correct": 1},
            {"question": "In A Christmas Carol, what is the first name of Scrooge's deceased business partner?",
             "options": ["Ebenezer", "Fred", "Jacob", "Timothy"], "correct": 2},
            {"question": "Which country started the tradition of putting up a Christmas tree?",
             "options": ["Germany", "France", "Norway", "Canada"], "correct": 0},
            {"question": "In the movie Elf, what are the four main food groups according to Buddy?",
             "options": ["Fruit, vegetables, bread and cheese", "Cookies, cocoa, candy and pie", "Candy, candy canes, candy corns and syrup", "Sugar, spice, chocolate and marshmallows"], "correct": 2},
            {"question": "What plant do people traditionally kiss under at Christmas?",
             "options": ["Holly", "Poinsettia", "Ivy", "Mistletoe"], "correct": 3},
        ],
    },
    "hard": {
        "title": "Total Brain Freeze",
        "subtitle": "For the ultimate Christmas trivia legend.",
        "questions": [
            {"question": "What was the first company to use Santa Claus in its advertising?",
             "options": ["Coca-Cola", "White Rock Beverages", "Pepsi", "Macy's"], "correct": 1},
            {"question": "How many ghosts show up in Charles Dickens' A Christmas Carol?",
             "options": ["Three", "Five", "Four", "Six"], "correct": 2},
            {"question": "In what year was the first Christmas card sent?",
             "options": ["1843", "1865", "1901", "1820"], "correct": 0},
            {"question": "What is the name of the Grinch's loyal dog in How the Grinch Stole Christmas?",
             "options": ["Buddy", "Max", "Jack", "Baxter"], "correct": 1},
            {"question": "Which US state was the last to declare Christmas an official legal holiday?",
             "options": ["Alaska", "Oregon", "Maine", "Oklahoma"], "correct": 3},
        ],
    },
}

@app.get("/")
def home():
    return render_template("index.html")

@app.get("/api/questions/<level>")
def get_questions(level):
    quiz = QUIZZES.get(level)
    if not quiz:
        return jsonify({"error": "Unknown quiz level."}), 404
    # Do not send the correct option index to the browser.
    return jsonify({
        "level": level,
        "title": quiz["title"],
        "subtitle": quiz["subtitle"],
        "questions": [
            {"question": item["question"], "options": item["options"]}
            for item in quiz["questions"]
        ],
    })

@app.post("/api/quiz")
def submit_quiz():
    if not request.is_json:
        return jsonify({"error": "Send the quiz submission as JSON."}), 415

    payload = request.get_json(silent=True) or {}
    level = payload.get("level")
    answers = payload.get("answers")

    if level not in QUIZZES:
        return jsonify({"error": "Please choose a valid quiz level."}), 400
    if not isinstance(answers, list):
        return jsonify({"error": "Answers must be provided as a list."}), 400

    questions = QUIZZES[level]["questions"]
    if len(answers) != len(questions):
        return jsonify({"error": f"Please submit exactly {len(questions)} answers."}), 400

    results = []
    score = 0
    for number, (question, selected) in enumerate(zip(questions, answers), start=1):
        valid_selection = isinstance(selected, int) and 0 <= selected < len(question["options"])
        correct = valid_selection and selected == question["correct"]
        if correct:
            score += 1
        results.append({
            "number": number,
            "question": question["question"],
            "your_answer": question["options"][selected] if valid_selection else "Not answered",
            "correct_answer": question["options"][question["correct"]],
            "correct": bool(correct),
            "marks": 1 if correct else 0,
        })

    return jsonify({
        "level": level,
        "level_title": QUIZZES[level]["title"],
        "score": score,
        "total": len(questions),
        "message": "Merry Quizmas! You did it." if score == len(questions) else "Every answer is a little more Christmas knowledge.",
        "results": results,
    })

if __name__ == "__main__":
    app.run(debug=True)
