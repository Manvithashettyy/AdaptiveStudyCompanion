
function ResultsPage({ quizResult, onAdaptiveGenerate, loading, message }) {
    if (!quizResult) {
        return <p>No quiz results found.</p>;
    }

    return (
        <div className="page">
            <h1>Quiz Results</h1>

            <section className="card">
                <h2>Your Score</h2>
                <h1>{quizResult.score} / {quizResult.total}</h1>
                <p>{quizResult.percentage}%</p>
            </section>

            <section className="card">
                <h2>Subtopic Performance</h2>

                {quizResult.perSubtopic.map((item, index) => (
                    <div key={index}>
                        <h3>{item.subtopic}</h3>
                        <p>
                            {item.correct} / {item.total} correct
                            ({item.accuracy}%)
                        </p>

                        <div className="progress">
                            <div
                                className="progress-fill"
                                style={{ width: `${item.accuracy}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
            </section>

            <section className="card">
                <h2>Answer Review</h2>

                {quizResult.feedback.map((item, index) => (
                    <div className="question" key={index}>
                        <h3>{index + 1}. {item.question}</h3>

                        <p>
                            Your answer: {item.selected || "Not answered"}
                        </p>

                        <p>
                            Correct answer: {item.correct_option}
                        </p>

                        <p>{item.explanation}</p>

                        <strong className={item.isCorrect ? "correct" : "incorrect"}>
                            {item.isCorrect ? "Correct" : "Incorrect"}
                        </strong>
                    </div>
                ))}
            </section>

            {quizResult.weakSubtopics.length > 0 ? (
                <section className="card">
                    <h2>Let's improve your weak topics!</h2>

                    {quizResult.weakSubtopics.map((item, index) => (
                        <p key={index}>{item}</p>
                    ))}

                    {message && <p className="error">{message}</p>}

                    <button onClick={onAdaptiveGenerate} disabled={loading}>
                        {loading ? "Generating..." : "Practice Weak Topics"}
                    </button>
                </section>
            ) : (
                <section className="card">
                    <h2>Great work!</h2>
                    <p>You performed well across all subtopics.</p>
                </section>
            )}
        </div>
    );
}

export default ResultsPage;
