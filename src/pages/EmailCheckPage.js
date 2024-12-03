import React, { useState } from 'react';
import axios from 'axios';
import { db } from '../firebase'; // Import Firestore database
import { collection, addDoc, Timestamp } from 'firebase/firestore'; // Firestore functions
import { getAuth } from 'firebase/auth'; // Firebase Authentication functions

// Using the backend URL stored in the environment variable
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const EmailCheckPage = () => {
    const [email, setEmail] = useState('');
    const [breaches, setBreaches] = useState(null); // Initially null to handle both messages and data
    const [error, setError] = useState(null); // To handle errors
    const [loading, setLoading] = useState(false); // To indicate loading state

    const handleCheck = async () => {
        const url = `${BACKEND_URL}/check-email/?email=${email}`;
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(url);

            if (Array.isArray(response.data)) {
                setBreaches(response.data);
                await storeEmailCheckResults(email, response.data); // Store results in Firestore
            } else if (response.data.message) {
                setBreaches(response.data.message); // Set message if no breaches found
                await storeEmailCheckResults(email, []); // Store result as no breaches
            } else {
                setBreaches("Unexpected response format.");
            }
        } catch (error) {
            if (error.response && error.response.status === 404) {
                setBreaches("Email not found in HIBP.");
                await storeEmailCheckResults(email, []); // Store result as no breaches
            } else {
                console.error('Error checking email:', error);
                setError("An error occurred while checking the email.");
            }
        } finally {
            setLoading(false);
        }
    };

    const storeEmailCheckResults = async (email, breachResults) => {
        try {
            const auth = getAuth();
            const userId = auth.currentUser ? auth.currentUser.uid : 'anonymous';

            await addDoc(collection(db, "emailChecks"), {
                email,
                breaches: breachResults,
                breachCount: breachResults.length,
                timeStamp: Timestamp.fromDate(new Date()),
                userId,
            });
        } catch (error) {
            console.error("Error storing email check results in Firestore:", error);
        }
    };

    return (
        <div>
            <h1>Email Breach Check</h1>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
            />
            <button onClick={handleCheck} disabled={loading}>
                {loading ? "Checking..." : "Check Email"}
            </button>

            {error && <p style={{ color: 'red' }}>{error}</p>} {/* Display error message */}

            {breaches !== null && (
                <div>
                    {typeof breaches === 'string' ? (
                        <p>{breaches}</p> // If breaches is a string (error message or no breaches)
                    ) : breaches.length === 0 ? (
                        <p>No breaches found.</p>
                    ) : (
                        <ul>
                            {breaches.map((breach, index) => (
                                <li key={index}>{breach.Name}</li> // Render each breach name
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
};

export default EmailCheckPage;
