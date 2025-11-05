import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./Login.scss";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      navigate("/dashboard");
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="loginContainer">
      <div className="loginBox">
        <h1 className="title">🚚 Fuvarozó Rendszer</h1>

        <form onSubmit={handleSubmit}>
          <div className="formGroup">
            <label>Email cím</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="formGroup">
            <label>Jelszó</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="errorMessage">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="submitButton"
          >
            {loading ? "Bejelentkezés..." : "Bejelentkezés"}
          </button>
        </form>

        {/* -- TESZT FIÓKOK -- 
        
        <div className="testAccounts">
          <strong>Teszt fiókok:</strong>
          <div>
            <strong>Admin:</strong> admin@delivery.com / password123
          </div>
          <div>
            <strong>Fuvarozó 1:</strong> janos@delivery.com / password123
          </div>
          <div>
            <strong>Fuvarozó 2:</strong> peter@delivery.com / password123
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default Login;
