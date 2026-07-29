import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuLock, LuMail } from "react-icons/lu";

import AuthLayout from "../../components/layout/AuthLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { Heading, Text } from "../../components/ui/Typography";
import { useAppContext } from "../../context/AppContext";

function Login() {
  const navigate = useNavigate();
  const { setProfile } = useAppContext();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setProfile((prev) => ({ ...prev, email: form.email }));
      navigate("/dashboard");
    }, 800);
  };

  return (
    <AuthLayout variant="login">
      <main aria-label="Login">
        <Heading as="h1" level="h2" className="text-gray-900">Welcome Back! 👋</Heading>
        <Text variant="muted" className="mt-2 text-gray-500">Login to continue your learning journey</Text>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <Input variant="light" id="email" name="email" type="email" label="Email" placeholder="you@example.com" autoComplete="email" required value={form.email} onChange={handleChange} leftIcon={<LuMail className="size-4 text-gray-400" aria-hidden="true" />} />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
              <Link to="/forgot-password" className="text-sm text-primary-600 transition hover:text-primary-500">Forgot Password?</Link>
            </div>
            <Input variant="light" id="password" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" required value={form.password} onChange={handleChange} leftIcon={<LuLock className="size-4 text-gray-400" aria-hidden="true" />} />
          </div>

          <Button type="submit" loading={loading} className="mt-2 w-full">Login</Button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-500">Don&apos;t have an account? <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-500">Sign up</Link></p>
      </main>
    </AuthLayout>
  );
}

export default Login;
