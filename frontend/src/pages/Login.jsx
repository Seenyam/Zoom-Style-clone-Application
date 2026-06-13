import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/http.js";
import { AuthForm } from "../components/auth/AuthForm.jsx";
import { useAuth } from "../context/useAuth.js";

export const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname ?? "/dashboard";

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async ({ email, password }) => {
    setError("");
    setIsSubmitting(true);

    try {
      await login({ email, password });
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="container-page grid min-h-[calc(100vh-8rem)] place-items-center py-12">
      <div className="w-full max-w-md">
        <AuthForm mode="login" onSubmit={handleSubmit} error={error} isSubmitting={isSubmitting} />
      </div>
    </section>
  );
};
