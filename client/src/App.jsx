

import { useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import axios from "axios";

import HomePage from "./pages/HomePage";
import StudyPage from "./pages/StudyPage";
import ResultsPage from "./pages/ResultsPage";
import AdaptivePage from "./pages/AdaptivePage";

function App() {
    const navigate = useNavigate();

    const [topic, setTopic] = useState("");
    const [level, setLevel] = useState("Beginner");
    const [goal, setGoal] = useState("");

    const [studyId, setStudyId] = useState("");
    const [studyMaterial, setStudyMaterial] = useState(null);
    const [quizResult, setQuizResult] = useState(null);

    const [adaptiveMaterial, setAdaptiveMaterial] = useState(null);
    const [adaptiveResult, setAdaptiveResult] = useState(null);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleGenerate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const res = await axios.post(
                "http://localhost:5000/study/generate",
                { topic, level, goal }
            );

            setStudyId(res.data.studyId);
            setStudyMaterial(res.data.material);
            setQuizResult(null);
            setAdaptiveMaterial(null);
            setAdaptiveResult(null);

            navigate("/study");
        } catch (err) {
            console.log(err);
            setMessage("Could not generate study material.");
        }

        setLoading(false);
    };

    const handleQuizSubmit = async (answers) => {
        setLoading(true);

        try {
            const res = await axios.post(
                "http://localhost:5000/study/submit",
                { studyId, answers }
            );

            setQuizResult(res.data);
            navigate("/results");
        } catch (err) {
            console.log(err);
            setMessage("Quiz submission failed.");
        }

        setLoading(false);
    };

    const handleAdaptiveGenerate = async () => {
        setLoading(true);

        try {
            const res = await axios.post(
                "http://localhost:5000/study/adaptive",
                {
                    studyId,
                    weakSubtopics: quizResult.weakSubtopics
                }
            );

            setAdaptiveMaterial(res.data);
            setAdaptiveResult(null);
            navigate("/adaptive");
        } catch (err) {
            console.log(err);
            setMessage("Could not generate adaptive quiz.");
        }

        setLoading(false);
    };

    const handleAdaptiveSubmit = async (answers) => {
        setLoading(true);

        try {
            const res = await axios.post(
                "http://localhost:5000/study/adaptive/submit",
                { studyId, answers }
            );

            setAdaptiveResult(res.data);
        } catch (err) {
            console.log(err);
            setMessage("Adaptive quiz submission failed.");
        }

        setLoading(false);
    };

    return (
        <Routes>
            <Route
                path="/"
                element={
                    <HomePage
                        topic={topic}
                        setTopic={setTopic}
                        level={level}
                        setLevel={setLevel}
                        goal={goal}
                        setGoal={setGoal}
                        onGenerate={handleGenerate}
                        loading={loading}
                        message={message}
                    />
                }
            />

            <Route
                path="/study"
                element={
                    <StudyPage
                        studyMaterial={studyMaterial}
                        onSubmit={handleQuizSubmit}
                        loading={loading}
                    />
                }
            />

            <Route
                path="/results"
                element={
                    <ResultsPage
                        quizResult={quizResult}
                        onAdaptiveGenerate={handleAdaptiveGenerate}
                        loading={loading}
                        message={message}
                    />
                }
            />

            <Route
                path="/adaptive"
                element={
                    <AdaptivePage
                        adaptiveMaterial={adaptiveMaterial}
                        adaptiveResult={adaptiveResult}
                        onSubmit={handleAdaptiveSubmit}
                        loading={loading}
                        message={message}
                    />
                }
            />
        </Routes>
    );
}

export default App;
