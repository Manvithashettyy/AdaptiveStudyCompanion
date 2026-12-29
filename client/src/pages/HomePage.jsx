
function HomePage({
    topic,
    setTopic,
    level,
    setLevel,
    goal,
    setGoal,
    onGenerate,
    loading,
    message
}) {
    return (
        <div className="home-page">
            <div className="home-card">
                <h1>Adaptive Study Companion</h1>
                <p>Learn smarter with AI-powered personalized study material.</p>

                <form onSubmit={onGenerate}>
                    <label>Topic</label>
                    <input
                        type="text"
                        placeholder="Enter a topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        required
                    />

                    <label>Your Level</label>
                    <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                    >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                    </select>

                    <label>Learning Goal</label>
                    <textarea
                        placeholder="What do you want to learn?"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        required
                    />

                    {message && <p className="error">{message}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Generating..." : "Generate Study Material"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default HomePage;
