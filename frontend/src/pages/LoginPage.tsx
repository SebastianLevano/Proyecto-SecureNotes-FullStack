import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { useAuth } from "../context/useAuth";
import { getApiErrorMessage } from "../services/getApiErrorMessage";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    try {
      await login({ email, password });
      navigate("/");
    } catch (error) {
      setError(getApiErrorMessage(error, "Revisa tu email y contraseña."));
    }
  }

  return (
    <AuthLayout
      title="Inicia sesión"
      subtitle="Accede a tus notas privadas de forma segura."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <p className="error-text">{error}</p>}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button type="submit">Entrar</button>
        <p className="form-link">
          ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
