import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuLock, LuMail, LuUser } from "react-icons/lu";

import AuthLayout from "../../components/layout/AuthLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { Heading, Text } from "../../components/ui/Typography";
import { useAppContext } from "../../context/AppContext";

function Register() {
  const navigate = useNavigate();
  const { setProfile } = useAppContext();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setProfile((prev) => ({ ...prev, name: form.fullName, email: form.email }));
      navigate("/profile-setup");
    }, 800);
  };

  return (
    <AuthLayout variant="register">
      <main aria-label="Register">
        <Heading as="h1" level="h2" className="text-gray-900">Create Account</Heading>
        <Text variant="muted" className="mt-2 text-gray-500">Start your AI-powered DSA learning journey</Text>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <Input variant="light" id="fullName" name="fullName" type="text" label="Full Name" placeholder="Enter your name" autoComplete="name" required value={form.fullName} onChange={handleChange} leftIcon={<LuUser className="size-4 text-gray-400" aria-hidden="true" />} />
          <Input variant="light" id="email" name="email" type="email" label="Email" placeholder="you@example.com" autoComplete="email" required value={form.email} onChange={handleChange} leftIcon={<LuMail className="size-4 text-gray-400" aria-hidden="true" />} />
          <Input variant="light" id="password" name="password" type="password" label="Password" placeholder="Create a password" autoComplete="new-password" required minLength={8} value={form.password} onChange={handleChange} leftIcon={<LuLock className="size-4 text-gray-400" aria-hidden="true" />} />
          <Input variant="light" id="confirmPassword" name="confirmPassword" type="password" label="Confirm Password" placeholder="Confirm your password" autoComplete="new-password" required value={form.confirmPassword} onChange={handleChange} error={error} leftIcon={<LuLock className="size-4 text-gray-400" aria-hidden="true" />} />

          <Button type="submit" loading={loading} className="mt-2 w-full">Create Account</Button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-500">Already have an account? <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-500">Login</Link></p>
      </main>
    </AuthLayout>
  );
}

export default Register;
