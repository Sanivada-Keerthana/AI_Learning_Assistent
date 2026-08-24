import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuLock, LuMail, LuUser } from "react-icons/lu";

import AuthLayout from "../../components/layout/AuthLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { register } from "../../services/authService";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // ------------------------------------------
    // Handle input changes
    // ------------------------------------------

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        if (error) {
            setError("");
        }
    };

    // ------------------------------------------
    // Handle registration
    // ------------------------------------------

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        // Password confirmation
        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        // Basic password validation
        if (form.password.length < 8) {
            setError("Password must be at least 8 characters");
            return;
        }

        setLoading(true);

        try {
            const userData = {
                name: form.fullName.trim(),
                email: form.email.trim().toLowerCase(),
                password: form.password,
            };

            console.log("Sending registration data:", {
                name: userData.name,
                email: userData.email,
            });

            const response = await register(userData);

            console.log("Registration response:", response);

            // Registration succeeded
            alert("Registration successful!");

            // Go to login page
            navigate("/login");

        } catch (err) {
            console.error("Registration error:", err);

            // Backend returned an HTTP error
            if (err.response) {
                console.error(
                    "Status:",
                    err.response.status
                );

                console.error(
                    "Response:",
                    err.response.data
                );

                const detail = err.response.data?.detail;

                if (Array.isArray(detail)) {
                    setError(
                        detail
                            .map((item) => item.msg)
                            .join(", ")
                    );
                } else if (detail) {
                    setError(detail);
                } else {
                    setError("Registration failed");
                }

            // Request was sent but no response received
            } else if (err.request) {
                console.error(
                    "No response from backend:",
                    err.request
                );

                setError(
                    "Unable to connect to the server. Please make sure the backend is running."
                );

            // Something else happened
            } else {
                console.error(
                    "Error message:",
                    err.message
                );

                setError(
                    "Registration failed. Please try again."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <main>
                <div>
                    <h1 className="text-3xl font-bold">
                        Create Account
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Start your AI-powered DSA learning journey
                    </p>
                </div>

                {error && (
                    <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="mt-8 space-y-5"
                >
                    <Input
                        variant="light"
                        id="fullName"
                        name="fullName"
                        type="text"
                        label="Full Name"
                        placeholder="Enter your name"
                        autoComplete="name"
                        required
                        value={form.fullName}
                        onChange={handleChange}
                        leftIcon={
                            <LuUser
                                className="size-4 text-gray-400"
                                aria-hidden="true"
                            />
                        }
                    />

                    <Input
                        variant="light"
                        id="email"
                        name="email"
                        type="email"
                        label="Email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        leftIcon={
                            <LuMail
                                className="size-4 text-gray-400"
                                aria-hidden="true"
                            />
                        }
                    />

                    <Input
                        variant="light"
                        id="password"
                        name="password"
                        type="password"
                        label="Password"
                        placeholder="Create a password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={form.password}
                        onChange={handleChange}
                        leftIcon={
                            <LuLock
                                className="size-4 text-gray-400"
                                aria-hidden="true"
                            />
                        }
                    />

                    <Input
                        variant="light"
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        label="Confirm Password"
                        placeholder="Confirm your password"
                        autoComplete="new-password"
                        required
                        value={form.confirmPassword}
                        onChange={handleChange}
                        error={error}
                        leftIcon={
                            <LuLock
                                className="size-4 text-gray-400"
                                aria-hidden="true"
                            />
                        }
                    />

                    <Button
                        type="submit"
                        loading={loading}
                        className="mt-2 w-full"
                    >
                        Create Account
                    </Button>
                </form>

                <p className="mt-8 text-center text-sm text-gray-500">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-primary-600 hover:text-primary-500"
                    >
                        Login
                    </Link>
                </p>
            </main>
        </AuthLayout>
    );
}

export default Register;