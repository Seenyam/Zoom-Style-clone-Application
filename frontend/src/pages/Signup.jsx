import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/http.js";
import { AuthForm } from "../components/auth/AuthForm.jsx";
import { useAuth } from "../context/useAuth.js";

export const Signup = () => {
  const { signup, isAuthenticated } = useAuth();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async ({ name, email, password }) => {
    setError("");
    setIsSubmitting(true);

    try {
      await signup({ name, email, password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="container-page grid min-h-[calc(100vh-8rem)] place-items-center py-12">
      <div className="w-full max-w-md">
        <AuthForm mode="signup" onSubmit={handleSubmit} error={error} isSubmitting={isSubmitting} />
      </div>
    </section>
  );
};
