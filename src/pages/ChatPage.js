import React, { useState } from 'react';
import axios from 'axios';

// Using the backend URL stored in the environment variable
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const ChatPage = () => {
    const [query, setQuery] = useState('');
    const [response, setResponse] = useState('');
    const [loading, setLoading] = useState(false); // Loading state for feedback
    const [error, setError] = useState(''); // Error state for handling errors

    const handleChat = async () => {
        if (!query.trim()) {
            setError('Please ask a question.');
            return;
        }

        setLoading(true);
        setError(''); // Reset error message

        try {
            // Make sure to log the request URL
            const requestUrl = `${BACKEND_URL}/ask-question?question=${encodeURIComponent(query)}`;
            console.log("Request URL:", requestUrl); // Log to check if the URL is correct

            const result = await axios.get(requestUrl);
            console.log("API Response:", result.data.content);
            setResponse(result.data.content);
        } catch (error) {
            console.error('Error with API:', error);
            setError('There was an error processing your request. Please try again later.');
        } finally {
            setLoading(false); // Reset loading state
        }
    };

    return (
        <div>
            <h1>Cyber Safety Chat</h1>
            <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask a question about cyber safety"
                rows="4"
                cols="50"
            />
            <button onClick={handleChat} disabled={loading}>
                {loading ? 'Sending...' : 'Send'}
            </button>

            {error && <p style={{ color: 'red' }}>{error}</p>} {/* Show error message */}
            {response && <p>{response}</p>} {/* Display the response */}
        </div>
    );
};

export default ChatPage;
