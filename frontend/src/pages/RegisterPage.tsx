import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { useAuth } from "../context/useAuth";
import { getApiErrorMessage } from "../services/getApiErrorMessage";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    try {
      await register({ name, email, password });
      navigate("/");
    } catch (error) {
      setError(
        getApiErrorMessage(
          error,
          "No se pudo crear la cuenta. Usa otro email o revisa los datos."
        )
      );
    }
  }

  return (
    <AuthLayout
      title="Crea tu cuenta"
      subtitle="Tus notas quedarán asociadas solo a tu usuario."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <p className="error-text">{error}</p>}
        <label>
          Nombre
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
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
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button type="submit">Crear cuenta</button>
        <p className="form-link">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
