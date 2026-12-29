

require("dotenv").config();

const Groq = require("groq-sdk");
const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const app = express();

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

app.use(cors());
app.use(express.json());

// Store study material temporarily
const studySets = new Map();


// GENERATE STUDY MATERIAL

app.post("/study/generate", async (req, res) => {
    try {
        const { topic, level, goal } = req.body;

        const response = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are an AI study assistant in an Adaptive Study Companion app.

Generate personalized study material based on the student's topic, current level, and learning goal.

Follow these instructions:

1. SUMMARY:
- Explain the topic clearly according to the student's current level.
- Consider their learning goal.

2. KEY CONCEPTS:
- Identify important concepts and briefly explain each.

3. SUBTOPICS:
- Divide the topic into smaller, logically organized subtopics.

4. FLASHCARDS:
- Generate exactly 5 flashcards.
- Each must contain a question and answer.

5. QUIZ:
- Generate exactly 5 multiple-choice questions.
- Each question must have exactly 4 options.
- Include the correct option (A, B, C, or D).
- Include an explanation for the correct answer.
- Associate every question with one generated subtopic.
- Match the difficulty to the student's level.

IMPORTANT:
- Keep content relevant to the topic.
- Avoid repeating information.
- Return ONLY valid JSON. No Markdown or extra text.

Use exactly this JSON structure:

{
    "summary": "Summary here",
    "key_concepts": [
        {
            "concept": "Concept name",
            "explanation": "Explanation"
        }
    ],
    "subtopics": [
        "Subtopic 1",
        "Subtopic 2"
    ],
    "flashcards": [
        {
            "question": "Question here",
            "answer": "Answer here"
        }
    ],
    "questions": [
        {
            "subtopic": "Subtopic 1",
            "question": "Question here",
            "options": {
                "A": "Option A",
                "B": "Option B",
                "C": "Option C",
                "D": "Option D"
            },
            "correct_option": "A",
            "explanation": "Explanation here"
        }
    ]
}`
                },
                {
                    role: "user",
                    content: `Generate study material for:

Topic: ${topic}
Current Level: ${level}
Learning Goal: ${goal}`
                }
            ],
            model: "openai/gpt-oss-20b",
            temperature: 0.7
        });

        const material = JSON.parse(
            response.choices[0].message.content
        );

        const studyId = Date.now().toString();

        studySets.set(studyId, {
            material,
            level,
            adaptiveMaterial: null
        });

        // Send questions without correct answers
        const questions = material.questions.map((q) => ({
            subtopic: q.subtopic,
            question: q.question,
            options: q.options
        }));

        res.json({
            studyId,
            material: {
                ...material,
                questions
            }
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            error: "AI request failed"
        });
    }
});


// SUBMIT INITIAL QUIZ

app.post("/study/submit", (req, res) => {
    try {
        const { studyId, answers } = req.body;

        const studySet = studySets.get(studyId);

        if (!studySet) {
            return res.status(404).json({
                error: "Study set not found"
            });
        }

        const questions = studySet.material.questions;

        let score = 0;
        const subtopicScores = {};
        const feedback = [];

        questions.forEach((question, index) => {
            const selected = answers[index];
            const isCorrect = selected === question.correct_option;

            if (isCorrect) {
                score++;
            }

            if (!subtopicScores[question.subtopic]) {
                subtopicScores[question.subtopic] = {
                    correct: 0,
                    total: 0
                };
            }

            subtopicScores[question.subtopic].total++;

            if (isCorrect) {
                subtopicScores[question.subtopic].correct++;
            }

            feedback.push({
                question: question.question,
                selected,
                correct_option: question.correct_option,
                explanation: question.explanation,
                isCorrect
            });
        });

        const perSubtopic = Object.entries(subtopicScores).map(
            ([subtopic, result]) => ({
                subtopic,
                correct: result.correct,
                total: result.total,
                accuracy: Math.round(
                    (result.correct / result.total) * 100
                )
            })
        );

        const weakSubtopics = perSubtopic
            .filter((item) => item.accuracy < 60)
            .map((item) => item.subtopic);

        res.json({
            score,
            total: questions.length,
            percentage: Math.round(
                (score / questions.length) * 100
            ),
            perSubtopic,
            weakSubtopics,
            feedback
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            error: "Quiz submission failed"
        });
    }
});


// GENERATE ADAPTIVE STUDY MATERIAL

app.post("/study/adaptive", async (req, res) => {
    try {
        const { studyId, weakSubtopics } = req.body;

        const studySet = studySets.get(studyId);

        if (!studySet) {
            return res.status(404).json({
                error: "Study set not found"
            });
        }

        if (!weakSubtopics || weakSubtopics.length === 0) {
            return res.status(400).json({
                error: "No weak subtopics found"
            });
        }

        const response = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are an adaptive AI study assistant.

The student has struggled with certain subtopics in their previous quiz.

Generate a clear explanation and targeted practice questions to help the student improve.

Return ONLY valid JSON using this structure:

{
    "explanation": "Explanation of the weak subtopics",
    "questions": [
        {
            "subtopic": "Weak subtopic",
            "question": "New question",
            "options": {
                "A": "Option A",
                "B": "Option B",
                "C": "Option C",
                "D": "Option D"
            },
            "correct_option": "A",
            "explanation": "Explanation of correct answer"
        }
    ]
}

Rules:
- Generate exactly 5 NEW questions.
- Each question must have exactly 4 options.
- Focus only on the given weak subtopics.
- Do not repeat previous quiz questions.
- Match the student's level.
- Return only valid JSON.`
                },
                {
                    role: "user",
                    content: `Topic: ${studySet.material.summary}

Student level: ${studySet.level}

Weak subtopics:
${weakSubtopics.join(", ")}`
                }
            ],
            model: "openai/gpt-oss-20b",
            temperature: 0.7
        });

        const adaptiveMaterial = JSON.parse(
            response.choices[0].message.content
        );

        studySet.adaptiveMaterial = adaptiveMaterial;

        const questions = adaptiveMaterial.questions.map((q) => ({
            subtopic: q.subtopic,
            question: q.question,
            options: q.options
        }));

        res.json({
            explanation: adaptiveMaterial.explanation,
            questions
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            error: "Adaptive generation failed"
        });
    }
});


// SUBMIT ADAPTIVE QUIZ

app.post("/study/adaptive/submit", (req, res) => {
    try {
        const { studyId, answers } = req.body;

        const studySet = studySets.get(studyId);

        if (!studySet || !studySet.adaptiveMaterial) {
            return res.status(404).json({
                error: "Adaptive quiz not found"
            });
        }

        const questions = studySet.adaptiveMaterial.questions;

        let score = 0;
        const feedback = [];

        questions.forEach((question, index) => {
            const selected = answers[index];
            const isCorrect = selected === question.correct_option;

            if (isCorrect) {
                score++;
            }

            feedback.push({
                question: question.question,
                selected,
                correct_option: question.correct_option,
                explanation: question.explanation,
                isCorrect
            });
        });

        res.json({
            score,
            total: questions.length,
            percentage: Math.round(
                (score / questions.length) * 100
            ),
            feedback
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            error: "Adaptive quiz submission failed"
        });
    }
});


app.listen(5000, () => {
    console.log("Server running on port 5000");
});
