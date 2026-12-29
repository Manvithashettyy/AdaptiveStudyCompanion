
import { useState } from "react";

function AdaptivePage({
    adaptiveMaterial,
    adaptiveResult,
    onSubmit,
    loading,
    message
}) {
    const [selectedAnswers, setSelectedAnswers] = useState({});

    if (!adaptiveMaterial) {
        return <p>No adaptive study material found.</p>;
    }

    const handleAnswer = (questionIndex, option) => {
        setSelectedAnswers({
            ...selectedAnswers,
            [questionIndex]: option
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (
            Object.keys(selectedAnswers).length !==
            adaptiveMaterial.questions.length
        ) {
            alert("Please answer all questions.");
            return;
        }

        onSubmit(selectedAnswers);
    };

    return (
        <div className="page">
            <h1>Adaptive Learning</h1>

            <section className="card">
                <h2>Let's Improve Your Weak Topics</h2>
                <p>{adaptiveMaterial.explanation}</p>
            </section>

            <section className="card">
                <h2>Practice Quiz</h2>

                <form onSubmit={handleSubmit}>
                    {adaptiveMaterial.questions.map((question, index) => (
                        <div className="question" key={index}>
                            <h3>{index + 1}. {question.question}</h3>

                            {Object.entries(question.options).map(([key, value]) => (
                                <label className="option" key={key}>
                                    <input
                                        type="radio"
                                        name={`question-${index}`}
                                        value={key}
                                        checked={selectedAnswers[index] === key}
                                        onChange={() => handleAnswer(index, key)}
                                    />
                                    {key}. {value}
                                </label>
                            ))}
                        </div>
                    ))}

                    <button type="submit" disabled={loading || adaptiveResult}>
                        {loading ? "Submitting..." : "Submit Adaptive Quiz"}
                    </button>
                </form>

                {message && <p className="error">{message}</p>}
            </section>

            {adaptiveResult && (
                <section className="card">
                    <h2>Your Adaptive Quiz Results</h2>

                    <h3>
                        Score: {adaptiveResult.score} / {adaptiveResult.total}
                    </h3>

                    <p>{adaptiveResult.percentage}%</p>

                    <h2>Answer Review</h2>

                    {adaptiveResult.feedback.map((item, index) => (
                        <div className="question" key={index}>
                            <h3>{index + 1}. {item.question}</h3>

                            <p>Your answer: {item.selected || "Not answered"}</p>
                            <p>Correct answer: {item.correct_option}</p>
                            <p>{item.explanation}</p>

                            <strong className={item.isCorrect ? "correct" : "incorrect"}>
                                {item.isCorrect ? "Correct" : "Incorrect"}
                            </strong>
                        </div>
                    ))}
                </section>
            )}
        </div>
    );
}

export default AdaptivePage;
