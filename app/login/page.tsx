"use client"

import { useState } from "react"
import { Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"
import { authService } from '@/services/authService'


export default function AuthPage() {

  const router = useRouter()

  const [mode,setMode] = useState<"login" | "register">("login")

  const [form,setForm] = useState({
    name:"",
    email:"",
    password:""
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e:any)=>{
    setForm({...form,[e.target.name]:e.target.value})
    setError('')
  }

  const handleSubmit = async (e:any)=>{
    e.preventDefault()
    setError('')

    // client side validation
    if (!form.email.trim()) {
      setError('Email is required');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Please enter a valid email address');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (mode === 'register' && form.name.trim().length < 2) {
      setError('Name must be at least 2 characters');
      return;
    }

    setLoading(true)

    try {
      let resp
      if (mode === 'login') {
        resp = await authService.login({
          email: form.email,
          password: form.password,
        })
      } else {
        resp = await authService.register({
          name: form.name,
          email: form.email,
          password: form.password,
          confirmPassword: form.password,
        })
        // if registration succeeded but backend didn't issue token,
        // try to login automatically so user can proceed to dashboard
        if (resp.success && !resp.access_token) {
          const loginResp = await authService.login({
            email: form.email,
            password: form.password,
          });
          resp = loginResp;
        }
      }

      if (resp.success) {
        // ✅ STORE TOKEN
        if (resp.access_token) {
          localStorage.setItem("token", resp.access_token)
        }
        router.push('/dashboard')
      } else {
        setError(resp.message || 'Authentication failed')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (

  <div className="relative flex min-h-screen items-center justify-center bg-[#0C0C0D] px-4 overflow-hidden">

    {/* Background Glow */}

    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.18),transparent_70%)]" />

    {/* CARD */}

    <div className="relative w-full max-w-md rounded-xl border border-[#1e2536] bg-[#16161B] p-8 shadow-[0_0_60px_rgba(37,99,235,0.12)]">

      {/* HEADER */}

      <div className="flex items-center gap-2 mb-2">

        <Sparkles className="text-blue-400" size={22}/>

        <h1 className="text-2xl font-semibold text-blue-400">
          InterviewAI
        </h1>

      </div>

      <p className="text-gray-400 text-sm mb-6">
        Master your technical interviews with AI-powered coaching
      </p>


      {/* TOGGLE */}

      <div className="flex bg-[#1e1e23] rounded-lg p-1 mb-6">

        <button
          onClick={()=>setMode("login")}
          className={`flex-1 py-1 text-sm rounded-lg transition ${
            mode==="login"
              ? "bg-black text-white"
              : "text-gray-400"
          }`}
        >
          Login
        </button>

        <button
          onClick={()=>setMode("register")}
          className={`flex-1 py-1 text-sm rounded-lg transition ${
            mode==="register"
              ? "bg-black text-white"
              : "text-gray-400"
          }`}
        >
          Register
        </button>

      </div>


      {/* FORM */}

      {error && (
        <div className="mb-4 rounded bg-red-600/80 text-white px-4 py-2 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        {mode === "register" && (

          <div>

            <label className="text-sm text-gray-300">
              Full Name
            </label>

            <input
              name="name"
              placeholder="John Doe"
              onChange={handleChange}
              className="text-white text-sm w-full mt-1 px-3 py-2 rounded-lg bg-[#0f0f14] border border-[#2a2a35] focus:outline-none focus:border-blue-500"
            />

          </div>

        )}

        {/* EMAIL */}

        <div>

          <label className="text-sm text-gray-300">
            Email
          </label>

          <input
            name="email"
            placeholder="@gmail.com"
            onChange={handleChange}
            className="text-white text-sm w-full mt-1 px-3 py-2 rounded-lg bg-[#0f0f14] border border-[#2a2a35] focus:outline-none focus:border-blue-500"
          />

        </div>


        {/* PASSWORD */}

        <div>

          <label className="text-sm text-gray-300">
            Password
          </label>

          <input
            type="password"
            name="password"
            placeholder="••••••••"
            onChange={handleChange}
            className="text-white text-sm w-full mt-1 px-3 py-2 rounded-lg bg-[#0f0f14] border border-[#2a2a35] focus:outline-none focus:border-blue-500"
          />

        </div>


        {/* BUTTON */}

        {error && (
          <p className="text-sm text-red-500 mb-2">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full text-white bg-blue-600 hover:bg-blue-700 transition py-2 rounded-lg font-medium disabled:opacity-50"
        >
          {loading
            ? mode === 'login'
              ? 'Logging in…'
              : 'Creating…'
            : mode === 'login'
            ? 'Login'
            : 'Create Account'}
        </button>

      </form>

    </div>

  </div>

  )
}