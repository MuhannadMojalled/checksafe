import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState(''); // Add name for registration
    const [error, setError] = useState('');
    const [isLogin, setIsLogin] = useState(true); // Toggle between login and register
    const [isReset, setIsReset] = useState(false); // Toggle for password reset
    const { login, signup, resetPassword } = useAuth(); // Access resetPassword method
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        if (isReset) {
            // Handle password reset
            try {
                await resetPassword(email);
                alert('Password reset email sent. Please check your inbox.');
                setIsReset(false); // Return to login view
            } catch (error) {
                setError('Failed to reset password. Make sure the email is correct.');
            }
        } else {
            try {
                if (isLogin) {
                    await login(email, password); // Login user
                    navigate('/dashboard');
                } else {
                    await signup(email, password, name); // Pass name during registration
                    navigate('/dashboard');
                }
            } catch (error) {
                setError('Failed to ' + (isLogin ? 'login' : 'register'));
            }
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            {error && <div style={{ color: 'red' }}>{error}</div>}

            <div>
                <label>Email</label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            {!isReset && (
                <>
                    {!isLogin && (
                        <div>
                            <label>Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    )}
                    <div>
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                </>
            )}

            <button type="submit">{isReset ? 'Reset Password' : isLogin ? 'Login' : 'Register'}</button>

            {!isReset && (
                <p>
                    Forgot your password?{' '}
                    <span onClick={() => setIsReset(true)} style={{ cursor: 'pointer', color: 'blue' }}>
                        Reset here
                    </span>
                </p>
            )}

            {!isReset && (
                <div>
                    {isLogin ? (
                        <p>
                            Don't have an account?{' '}
                            <span onClick={() => setIsLogin(false)} style={{ cursor: 'pointer', color: 'blue' }}>
                                Register here
                            </span>
                        </p>
                    ) : (
                        <p>
                            Already have an account?{' '}
                            <span onClick={() => setIsLogin(true)} style={{ cursor: 'pointer', color: 'blue' }}>
                                Login here
                            </span>
                        </p>
                    )}
                </div>
            )}

            {isReset && (
                <p>
                    Remembered your password?{' '}
                    <span onClick={() => setIsReset(false)} style={{ cursor: 'pointer', color: 'blue' }}>
                        Go back to login
                    </span>
                </p>
            )}
        </form>
    );
}
