import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signup } from "../services/api";
import "./Signup.css";


export default function Signup() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "HR",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  

  const validate = () => {
    const newErrors = {};
    if (!form.username.trim()) newErrors.username = "Username is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email))
      newErrors.email = "Invalid email format";
    if (!form.password) newErrors.password = "Password is required";
    else if (form.password.length < 12)
      newErrors.password = "Password must be at least 12 characters";
    if(!confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    else if(form.password !== confirmPassword) 
      newErrors.confirmPassword = "Passwords do not match";
    return newErrors;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    try {
      await signup(form);
      alert("Signup successful!");
      navigate("/login");
    } catch (err) {
      setErrors({ api: err.response?.data?.error || "Signup failed" });
    }
  };

  return (
    <div className="auth-container">
  <div className="auth-header">SoftTech Solution</div>
  <form onSubmit={handleSubmit}>
    <div className="auth-title">Signup</div>


        {errors.api && <div className="error">{errors.api}</div>}

        <input
          type="text"
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
        />
        {errors.username && <div className="error">{errors.username}</div>}

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />
        {errors.email && <div className="error">{errors.email}</div>}

        <div className="password-wrapper">
  <input
    type={showPassword ? "text" : "password"}
    name="password"
    placeholder="Password (min 12 chars)"
    value={form.password}
    onChange={handleChange}
  />
  <span
    className="toggle"
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? "Hide" : "Show"}
  </span>
</div>
{errors.password && <div className="error">{errors.password}</div>}

<div className="password-wrapper">
  <input
    type={showPassword ? "text" : "password"}
    placeholder="Confirm Password"
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
  />
</div>
{errors.confirmPassword && (
  <div className="error">{errors.confirmPassword}</div>
)}


        <select name="role" value={form.role} onChange={handleChange}>
          <option value="HR">HR</option>
          <option value="Applicant">Applicant</option>
          <option value="Developer">Manager</option>
        </select>

        <button type="submit">Signup</button>
        <p style={{ textAlign: "center", marginTop: "12px" }}>
  Already have an account?{" "}
  <Link to="/login" style={{ color: "#2563eb", fontWeight: "600" }}>
    Login
  </Link>
</p>

      </form>
    </div>
  );
}
