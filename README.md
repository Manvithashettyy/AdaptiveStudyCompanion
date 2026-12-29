# Adaptive Study Companion

An AI-powered study app that helps students learn topics based on their learning level and goals. It generates study material, flashcards and quizzes, and helps students practise topics they find difficult.

## Features

- Enter a topic and select a learning level.
- Generate summaries and key concepts using AI.
- Get flashcards and multiple-choice questions.
- Check quiz scores and identify weak topics.
- Generate additional explanations and practice questions for weak topics.

## Technologies Used

- React
- JavaScript
- Node.js
- Express.js
- Groq API (GPT-OSS-20B)
- MySQL (connection setup)

## Running the Project

1. Clone the repository.
2. Install the dependencies in both the `client` and `server` folders using `npm install`.
3. Create a `.env` file inside the `server` folder and add your Groq API key and required configuration.
4. Start the backend using `npm run dev` inside the server folder.
5. Start the frontend using `npm run dev` inside the client folder.
6. Open the local URL provided by Vite.

## Future Improvements

- Add user authentication.
- Store study sessions and quiz results in a database.
- Track learning progress over time.