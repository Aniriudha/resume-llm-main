import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendOtp, verifyOtp } from "../services/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validateEmail = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email))
      newErrors.email = "Invalid email format";
    return newErrors;
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const validationErrors = validateEmail();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    try {
      await sendOtp(email);
      alert("OTP sent to email");
      setStep(2);
    } catch (err) {
      setErrors({ api: err.response?.data?.error || "Failed to send OTP" });
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!otp) {
      setErrors({ otp: "OTP required" });
      return;
    }

    try {
      const res = await verifyOtp(email, otp);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      alert("Login successful!");
      navigate("/home");
    } catch (err) {
      setErrors({ api: err.response?.data?.error || "Invalid OTP" });
    }
  };

  return (
    <div className="container">
      <header>SoftTech Solution</header>
      <form onSubmit={step === 1 ? handleSendOtp : handleVerifyOtp}>
        <h2>Login</h2>

        {errors.api && <div className="error">{errors.api}</div>}

        {step === 1 && (
          <>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <div className="error">{errors.email}</div>}
            <button type="submit">Send OTP</button>
          </>
        )}

        {step === 2 && (
          <>
            <input
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            {errors.otp && <div className="error">{errors.otp}</div>}
            <button type="submit">Login</button>
          </>
        )}
      </form>
    </div>
  );
}
