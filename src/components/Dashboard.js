import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase'; // Firestore database
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [linkScans, setLinkScans] = useState([]);
    const [emailChecks, setEmailChecks] = useState([]);

    useEffect(() => {
        if (user) {
            fetchResults();
        }
    }, [user]);

    async function fetchResults() {
        try {
            // Fetch link scans
            const linkQuery = query(
                collection(db, 'scans'),
                where('userId', '==', user.uid)
            );
            const linkSnapshot = await getDocs(linkQuery);
            const linkResults = linkSnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setLinkScans(linkResults);

            // Fetch email checks
            const emailQuery = query(
                collection(db, 'emailChecks'),
                where('userId', '==', user.uid)
            );
            const emailSnapshot = await getDocs(emailQuery);
            const emailResults = emailSnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setEmailChecks(emailResults);
        } catch (error) {
            console.error('Error fetching user results:', error);
        }
    }

    async function handleLogout() {
        try {
            await logout();
            navigate('/login');
        } catch {
            console.error('Failed to logout');
        }
    }

    return (
        <div>
            <h1>Dashboard</h1>
            <p>Welcome {user.email}</p>


            <h2>Your Link Scans</h2>
            {linkScans.length === 0 ? (
                <p>No link scans found.</p>
            ) : (
                <ul>
                    {linkScans.map((scan) => (
                        <li key={scan.id}>
                            <strong>Type:</strong> Link Scan <br />
                            <strong>Link:</strong> {scan.link || 'N/A'} <br />
                            <strong>Malicious:</strong>{' '}
                            {scan.isMalicious ? 'Yes' : 'No'} <br />
                            <strong>Score:</strong> {scan.score} <br />
                            <strong>Categories:</strong>{' '}
                            {scan.categories.join(', ')} <br />
                            <strong>Timestamp:</strong>{' '}
                            {scan.timeStamp?.toDate().toLocaleString() || 'N/A'} <br />
                            <br />
                        </li>

                    ))}
                </ul>
            )}

            <h2>Your Email Checks</h2>
            {emailChecks.length === 0 ? (
                <p>No email checks found.</p>
            ) : (
                <ul>
                    {emailChecks.map((check) => (
                        <li key={check.id}>
                            <strong>Type:</strong> Email Check <br />
                            <strong>Email:</strong> {check.email || 'N/A'} <br />
                            <strong>Breaches:</strong>{' '}
                            {check.breaches?.length > 0 ? (
                                <ul>
                                    {check.breaches.map((breach, index) => (
                                        <li key={index}>
                                            {breach.Name} <br />
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                'No breaches found'
                            )}{' '}
                            <br />
                            <strong>Timestamp:</strong>{' '}
                            {check.timeStamp?.toDate().toLocaleString() || 'N/A'} <br />
                            <br />
                        </li>
                    ))}
                </ul>
            )}
            <button onClick={handleLogout}>Logout</button>
        </div>
    );
}
