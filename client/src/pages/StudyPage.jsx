

import { useState } from "react";

function StudyPage({ studyMaterial, onSubmit, loading }) {
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [visibleCards, setVisibleCards] = useState([]);

    if (!studyMaterial) {
        return <p>No study material found. Please generate it first.</p>;
    }

    const toggleCard = (index) => {
        if (visibleCards.includes(index)) {
            setVisibleCards(visibleCards.filter((item) => item !== index));
        } else {
            setVisibleCards([...visibleCards, index]);
        }
    };

    const handleAnswer = (questionIndex, option) => {
        setSelectedAnswers({
            ...selectedAnswers,
            [questionIndex]: option
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (Object.keys(selectedAnswers).length !== studyMaterial.questions.length) {
            alert("Please answer all questions.");
            return;
        }

        onSubmit(selectedAnswers);
    };

    return (
        <div className="page">
            <h1>Your Study Material</h1>

            <section className="card">
                <h2>Summary</h2>
                <p>{studyMaterial.summary}</p>
            </section>

            <section className="card">
                <h2>Key Concepts</h2>

                {studyMaterial.key_concepts.map((item, index) => (
                    <div key={index}>
                        <h3>{item.concept}</h3>
                        <p>{item.explanation}</p>
                    </div>
                ))}
            </section>

            <section className="card">
                <h2>Subtopics</h2>

                <ul>
                    {studyMaterial.subtopics.map((item, index) => (
                        <li key={index}>{item}</li>
                    ))}
                </ul>
            </section>

            <section className="card">
                <h2>Flashcards</h2>

                {studyMaterial.flashcards.map((card, index) => (
                    <div className="flashcard" key={index}>
                        <h3>{card.question}</h3>

                        {visibleCards.includes(index) && (
                            <p>{card.answer}</p>
                        )}

                        <button
                            type="button"
                            onClick={() => toggleCard(index)}
                        >
                            {visibleCards.includes(index) ? "Hide Answer" : "Show Answer"}
                        </button>
                    </div>
                ))}
            </section>

            <section className="card">
                <h2>Quiz</h2>

                <form onSubmit={handleSubmit}>
                    {studyMaterial.questions.map((question, index) => (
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

                    <button type="submit" disabled={loading}>
                        {loading ? "Submitting..." : "Submit Quiz"}
                    </button>
                </form>
            </section>
        </div>
    );
}

export default StudyPage;
