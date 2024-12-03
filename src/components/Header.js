import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
    return (
        <nav>
            <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/chat">Chat</Link></li>
                <li><Link to="/email-check">Email Check</Link></li>
                <li><Link to="/dashboard">Dashboard</Link></li>
            </ul>
        </nav>);
}
export default Header;