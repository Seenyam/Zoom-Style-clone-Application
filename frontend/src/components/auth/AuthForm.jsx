import { Eye, EyeOff, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Alert } from "../ui/Alert.jsx";
import { Button } from "../ui/Button.jsx";

export const AuthForm = ({ mode, onSubmit, error, isSubmitting }) => {
  const [showPassword, setShowPassword] = useState(false);
  const isSignup = mode === "signup";

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSubmit({
      name: form.get("name")?.toString().trim(),
      email: form.get("email")?.toString().trim(),
      password: form.get("password")?.toString()
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-lg bg-white p-6 shadow-soft">
      <div>
        <h1 className="text-2xl font-bold text-ink">{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-sm text-slate-500">
          {isSignup ? "Start secure video meetings in minutes." : "Sign in to open your meeting dashboard."}
        </p>
      </div>

      {error && <Alert>{error}</Alert>}

      {isSignup && (
        <label className="block space-y-2">
          <span className="label">Name</span>
          <span className="relative block">
            <UserRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input className="input-field pl-9" name="name" autoComplete="name" required minLength={2} />
          </span>
        </label>
      )}

      <label className="block space-y-2">
        <span className="label">Email</span>
        <span className="relative block">
          <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input className="input-field pl-9" name="email" type="email" autoComplete="email" required />
        </span>
      </label>

      <label className="block space-y-2">
        <span className="label">Password</span>
        <span className="relative block">
          <input
            className="input-field pr-10"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            minLength={8}
          />
          <button
            className="focus-ring absolute right-2 top-2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </span>
      </label>

      <Button className="w-full" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Please wait" : isSignup ? "Create account" : "Login"}
      </Button>

      <p className="text-center text-sm text-slate-500">
        {isSignup ? "Already have an account?" : "New to MeetWave?"}{" "}
        <Link className="font-semibold text-ocean hover:text-blue-700" to={isSignup ? "/login" : "/signup"}>
          {isSignup ? "Login" : "Create account"}
        </Link>
      </p>
    </form>
  );
};
