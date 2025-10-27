import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { authAPI } from "../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [registerData, setRegisterData] = useState({
    name: "",
    company_name: "",
    major: "",
    industry: "",
    username: "",
    department_key: ""
  });
  const navigate = useNavigate();

  // Reset data when mounted
  useEffect(() => {
    console.log("Login component mounted");
    setEmail("");
    setPassword("");
    setRegisterData({
      name: "",
      company_name: "",
      major: "",
      industry: "",
      username: "",
      department_key: ""
    });
  }, []);

  // Detect user type by email
  const detectUserType = (email) => {
    if (!email || !email.includes("@")) return "employer";
    const emailDomain = email.toLowerCase().split("@")[1];

    const studentDomains = ["unza.zm", "cs.unza.zm"];
    const adminDomains = ["admin.edu", "unza.edu", "university.edu"];

    if (studentDomains.some((domain) => emailDomain === domain || emailDomain.endsWith("." + domain))) {
      return "student";
    }

    if (adminDomains.some((domain) => emailDomain === domain)) {
      return "admin";
    }

    return "employer";
  };

  const lastEmailUpdate = useRef(0);
  const lastPasswordUpdate = useRef(0);

  const handleEmailChange = (e) => {
    const now = Date.now();
    if (now - lastEmailUpdate.current < 30) return;
    lastEmailUpdate.current = now;
    setEmail(e.target.value);
  };

  const handlePasswordChange = (e) => {
    const now = Date.now();
    if (now - lastPasswordUpdate.current < 30) return;
    lastPasswordUpdate.current = now;
    setPassword(e.target.value);
  };

  const updateRegisterData = (field, value) => {
    setRegisterData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Please enter both email and password.");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (password.length < 4) {
      toast.error("Password must be at least 4 characters long.");
      return;
    }

    setLoading(true);

    try {
      console.log("Starting authentication process...");
      let response;

      if (isLogin) {
        console.log("Attempting login for:", email);
        response = await authAPI.login({ email, password });
      } else {
        let userType = detectUserType(email);
        const userData = { email, password };

        if (userType === "student") {
          if (!registerData.name || !registerData.major) {
            toast.error("Please fill in all required fields for student registration.");
            setLoading(false);
            return;
          }
          userData.name = registerData.name;
          userData.major = registerData.major;
        } else if (userType === "employer") {
          if (!registerData.company_name || !registerData.industry) {
            toast.error("Please fill in all required fields for employer registration.");
            setLoading(false);
            return;
          }
          userData.company_name = registerData.company_name;
          userData.industry = registerData.industry;
        } else if (userType === "admin") {
          userData.username = registerData.username || email.split("@")[0];
          userData.department_key = registerData.department_key || "UNI_ADMIN_2024";

          const validKeys = ["UNI_ADMIN_2024", "CS_DEPT_KEY", "INTERNSHIP_ADMIN"];
          if (!validKeys.includes(userData.department_key)) {
            toast.error("Invalid Department Key. Use UNI_ADMIN_2024, CS_DEPT_KEY or INTERNSHIP_ADMIN.");
            setLoading(false);
            return;
          }
        }

        console.log("Attempting registration for:", email, "as", userType);
        console.log("Payload:", userData);
        response = await authAPI.register(userData);
      }

      console.log("Authentication response:", response);

      if (isLogin) {
        if (!response.token || !response.user) {
          throw new Error("Invalid response from server");
        }

        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.user));
        localStorage.setItem("userType", response.userType);

        toast.success(`Welcome back, ${response.user.username || response.user.name || response.user.company_name || response.user.email}!`);

        setTimeout(() => {
          switch (response.userType) {
            case "student":
              navigate("/students");
              break;
            case "employer":
              navigate("/employers/dashboard");
              break;
            case "admin":
              navigate("/admin/dashboard");
              break;
            default:
              navigate("/");
          }
        }, 1200);
      } else {
        const userType = detectUserType(email);

        if (userType === "employer") {
          const employerRegistrationData = {
            email: email,
            company_name: registerData.company_name,
            industry: registerData.industry,
            userId: response.id || response.userId,
            token: response.token
          };
          localStorage.setItem("employerRegistrationData", JSON.stringify(employerRegistrationData));
          toast.success("Account created! Please complete your company profile.");
          setTimeout(() => navigate("/employer/additional-details"), 1500);
        } else if (userType === "admin") {
          toast.success("Admin account created successfully!");
          setTimeout(() => navigate("/admin/dashboard"), 1500);
        } else {
          toast.success("Registration successful! You can now login.");
          setIsLogin(true);
          setRegisterData({
            name: "",
            company_name: "",
            major: "",
            industry: "",
            username: "",
            department_key: ""
          });
          setEmail("");
          setPassword("");
        }
      }
    } catch (error) {
      console.error("Authentication error:", error);
      toast.error(error.message || "Authentication failed. Please try again.");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userType");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterRedirect = () => {
    setIsLogin(!isLogin);
    if (!isLogin) {
      setRegisterData({
        name: "",
        company_name: "",
        major: "",
        industry: "",
        username: "",
        department_key: ""
      });
      setEmail("");
      setPassword("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !loading) handleLogin();
  };

  const detectedUserType = email ? detectUserType(email) : null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-600/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>

        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)`,
            backgroundSize: "50px 50px"
          }}
        ></div>
      </div>

      <div className="relative w-full max-w-6xl flex flex-col lg:flex-row items-center justify-center gap-12">
        <div className="w-full lg:w-1/2 text-center lg:text-left space-y-8">
          <div className="space-y-6">
            <div className="flex justify-center lg:justify-start items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-white">Internship Portal</h1>
            </div>

            <h2 className="text-4xl lg:text-5xl font-bold text-white leading-tight">
              Launch Your{" "}
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Career Journey
              </span>{" "}
              Today
            </h2>

            <p className="text-xl text-gray-300 max-w-2xl">
              Connect with amazing opportunities and build your future with our centralised internship platform for
              Computer Science students and tech companies.
            </p>
          </div>
        </div>

        {/* RIGHT SIDE FORM */}
        <div className="w-full lg:w-1/2 max-w-md">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-8">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-white mb-2">
                {isLogin ? "Welcome Back" : "Join Our Community"}
              </h1>
              <p className="text-gray-300">
                {isLogin ? "Sign in to continue your journey" : "Create your account to get started"}
              </p>
            </div>

            {email && detectedUserType && (
              <div className="mb-6 p-4 bg-white/10 border border-white/20 rounded-2xl">
                <div className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                      detectedUserType === "student"
                        ? "bg-blue-500/20 text-blue-300"
                        : detectedUserType === "employer"
                        ? "bg-purple-500/20 text-purple-300"
                        : "bg-green-500/20 text-green-300"
                    }`}
                  >
                    {detectedUserType === "student" && "🎓"}
                    {detectedUserType === "employer" && "💼"}
                    {detectedUserType === "admin" && "⚙️"}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {detectedUserType.charAt(0).toUpperCase() + detectedUserType.slice(1)} Account
                    </p>
                    <p className="text-xs text-gray-400">Based on your email domain</p>
                  </div>
                </div>
              </div>
            )}

            {/* LOGIN / REGISTER FORM */}
            <div className="space-y-5">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full pl-10 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400"
                value={email}
                onChange={handleEmailChange}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Enter your password"
                className="w-full pl-10 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400"
                value={password}
                onChange={handlePasswordChange}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />

              {/* Registration Fields */}
              {!isLogin && (
                <div className="space-y-4 border-t border-white/10 pt-4">
                  {detectedUserType === "student" && (
                    <>
                      <input
                        type="text"
                        placeholder="Full Name"
                        className="w-full pl-10 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400"
                        value={registerData.name}
                        onChange={(e) => updateRegisterData("name", e.target.value)}
                        disabled={loading}
                      />
                      <input
                        type="text"
                        placeholder="Major/Field of Study"
                        className="w-full pl-10 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400"
                        value={registerData.major}
                        onChange={(e) => updateRegisterData("major", e.target.value)}
                        disabled={loading}
                      />
                    </>
                  )}

                  {detectedUserType === "employer" && (
                    <>
                      <input
                        type="text"
                        placeholder="Company Name"
                        className="w-full pl-10 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400"
                        value={registerData.company_name}
                        onChange={(e) => updateRegisterData("company_name", e.target.value)}
                        disabled={loading}
                      />
                      <input
                        type="text"
                        placeholder="Industry"
                        className="w-full pl-10 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400"
                        value={registerData.industry}
                        onChange={(e) => updateRegisterData("industry", e.target.value)}
                        disabled={loading}
                      />
                    </>
                  )}

                  {detectedUserType === "admin" && (
                    <>
                      <input
                        type="text"
                        placeholder="Admin Username"
                        className="w-full pl-10 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400"
                        value={registerData.username}
                        onChange={(e) => updateRegisterData("username", e.target.value)}
                        disabled={loading}
                      />
                      <input
                        type="text"
                        placeholder="Department Key (e.g., UNI_ADMIN_2024)"
                        className="w-full pl-10 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400"
                        value={registerData.department_key}
                        onChange={(e) => updateRegisterData("department_key", e.target.value)}
                        disabled={loading}
                      />
                    </>
                  )}
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={handleLogin}
                disabled={loading}
                className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 transform hover:scale-105 ${
                  loading
                    ? "bg-gray-600 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
                }`}
              >
                {loading
                  ? isLogin
                    ? "Signing In..."
                    : "Creating Account..."
                  : isLogin
                  ? "Sign In to Your Account"
                  : "Create Your Account"}
              </button>

              <div className="text-center pt-4 border-t border-white/10">
                <button
                  onClick={handleRegisterRedirect}
                  disabled={loading}
                  className="text-sm text-gray-300 hover:text-white transition-colors duration-200"
                >
                  {isLogin ? (
                    <>
                      New to our platform?{" "}
                      <span className="font-semibold text-blue-400">Create an account</span>
                    </>
                  ) : (
                    <>
                      Already have an account?{" "}
                      <span className="font-semibold text-blue-400">Sign in here</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}

export default Login;
