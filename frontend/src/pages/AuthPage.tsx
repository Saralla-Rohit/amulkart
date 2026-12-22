import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Milk, ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { api, messageOf } from "../api/client";
export function AuthPage({
  onLogin,
  error,
  clearError,
}: {
  onLogin: (u: string, p: string) => Promise<void>;
  error: string;
  clearError: () => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    username: "",
    password: "",
    fullName: "",
    mobileNumber: "",
  });
  const change = (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    clearError();
    setNotice("");
    try {
      if (mode === "login") await onLogin(form.username, form.password);
      else {
        await api.post("/auth/register", { ...form });
        setNotice(
          "Your registration has been submitted. The distributor will review your request.",
        );
        setMode("login");
      }
    } catch (err) {
      setNotice(mode === "register" ? messageOf(err) : "");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-screen">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="brand-mark">
            <Milk size={24} />
          </div>
          <b>
            amul<span>kart</span>
          </b>
        </div>
        <div className="auth-hero">
          <span className="eyebrow">A BETTER WAY TO ORDER DAILY</span>
          <h1>
            Your everyday
            <br />
            <em>dairy, delivered</em>
            <br />
            with ease.
          </h1>
          <p>
            A simpler daily routine for the freshest essentials. Set your order
            once, make changes when you need to.
          </p>
          <div className="auth-perks">
            <span>
              <ShieldCheck size={17} /> Secure customer accounts
            </span>
            <span>
              <Milk size={17} /> Your daily order, ready
            </span>
          </div>
        </div>
        <div className="auth-bottom">
          A little freshness goes a long way. <span>✳</span>
        </div>
      </div>
      <div className="auth-right">
        <form className="auth-form" onSubmit={submit}>
          <div className="form-kicker">
            {mode === "login" ? "WELCOME BACK" : "GET STARTED"}
          </div>
          <h2>
            {mode === "login" ? "Sign in to AmulKart" : "Create your account"}
          </h2>
          <p className="muted">
            {mode === "login"
              ? "Your daily essentials are just a moment away."
              : "Register to start managing your daily dairy order."}
          </p>
          {mode === "register" && (
            <>
              <label>
                Full name
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={change}
                  placeholder="Your full name"
                  required
                />
              </label>
              <label>
                Mobile number
                <input
                  name="mobileNumber"
                  value={form.mobileNumber}
                  onChange={change}
                  placeholder="10-digit mobile number"
                  pattern="[0-9]{10,15}"
                  required
                />
              </label>
            </>
          )}
          <label>
            Username
            <input
              name="username"
              value={form.username}
              onChange={change}
              placeholder="Enter your username"
              required
            />
          </label>
          <label>
            Password
            <div className="password-wrap">
              <input
                type={show ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={change}
                placeholder="Enter your password"
                minLength={8}
                required
              />
              <button type="button" onClick={() => setShow(!show)}>
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          {error && mode === "login" && (
            <div className="alert error">{error}</div>
          )}
          {notice && (
            <div
              className={`alert ${notice.includes("submitted") ? "success" : "error"}`}
            >
              {notice}
            </div>
          )}
          <button className="btn btn-primary auth-submit" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : "Submit registration"}
            <ArrowRight size={17} />
          </button>
          <div className="auth-switch">
            {mode === "login"
              ? "Don't have an account?"
              : "Already registered?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setNotice("");
                clearError();
              }}
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </div>
          <div className="auth-security">
            <ShieldCheck size={15} /> Your information is protected and securely
            stored.
          </div>
        </form>
      </div>
    </div>
  );
}
