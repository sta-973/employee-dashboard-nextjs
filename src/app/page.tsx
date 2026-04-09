"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { login } from "@/store/authSlice";



export default function Home() {
  const router = useRouter();
  const dispatch = useDispatch();


  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dummyUser = {
    email: "admin@gmail.com",
    password: "123456",
    name: "Aku Admin_HR",
  };

  const handleLogin = () => {
    if (!email || !password) {
      alert("Email dan password wajib diisi");
      return;
    }

    if (
      email !== dummyUser.email ||
      password !== dummyUser.password
    ) {
      alert("Email atau password Salah");
      return;
    }

    localStorage.setItem("userName", dummyUser.name);
    dispatch(login(dummyUser.name));
    router.push("/dashboard");
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8">
        <h1 className="text-2xl font-bold text-center mb-6">
          Employee Dashboard Login
        </h1>

        <div className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg p-3"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg p-3"
          />

          <button
            onClick={handleLogin}
            className="w-full border rounded-lg p-3 font-semibold"
          >
            Login
          </button>
        </div>
      </div>
    </main>
  );
}
