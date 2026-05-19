import React, { useState, useEffect } from "react";
import { ShieldAlert, LogIn, Loader2, CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";
import "../../styles/admin/AdminLogin.css";

// ─── Security config ──────────────────────────────────────────────────────────
// SHA-256 hash for the password: admin123
const ADMIN_HASH = "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9";
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5-minute lockout after max attempts

async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ─── Password strength ────────────────────────────────────────────────────────
const getStrength = (pass) => {
    let s = 0;
    if (pass.length >= 8) s++;
    if (/[A-Z]/.test(pass)) s++;
    if (/[0-9]/.test(pass)) s++;
    if (/[^A-Za-z0-9]/.test(pass)) s++;
    return s;
};
const STRENGTH_LABELS = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = ["#B01C1C", "#f57c00", "#fbc02d", "#388e3c", "#10b981"];

// ─── JSM Logo (Full Paths Restored) ───────────────────────────────────────────
const JSMLogoMark = () => (
    <svg viewBox="0 0 1024 672" xmlns="http://www.w3.org/2000/svg" style={{ fill: "#B01C1C" }} width="100%">
        <path d="M159.606796,473.791565 C170.728668,454.018402 185.974594,438.122925 202.336441,423.388916 C263.158051,368.618134 332.281616,327.186127 408.137329,296.832123 C443.347992,282.742432 479.593323,272.291443 517.309875,267.424652 C520.357483,267.031433 522.482788,265.821930 523.992371,263.011230 C526.351013,258.619781 529.023621,254.422302 530.741028,249.680298 C531.823303,246.692001 534.011658,244.308563 537.554688,245.134720 C541.220642,245.989517 543.636292,248.521622 544.210083,252.402756 C544.470520,254.164719 543.966614,256.116425 542.252808,256.618866 C537.975708,257.872803 538.013367,261.677551 536.543152,264.861877 C539.028870,267.304810 542.390076,266.403564 545.049988,267.605652 C546.630371,268.319855 548.210388,268.897156 548.420837,270.847290 C548.633789,272.820984 547.259460,273.969086 545.736389,274.677826 C543.181030,275.866943 540.508484,276.804321 537.966187,277.815460 C533.799377,273.381439 531.251343,273.534210 527.733582,278.417175 C509.468292,303.771362 487.039886,325.065094 462.829285,344.551025 C416.325134,381.980072 365.765320,413.181488 313.169098,441.181702 C276.526093,460.689056 239.231689,478.780487 199.698044,491.833618 C191.143631,494.658081 182.445374,496.838898 173.488922,497.965118 C170.277939,498.368927 167.160004,497.969818 164.076355,497.249390 C157.933060,495.814087 154.861618,491.272217 155.852570,485.007294 C156.453583,481.207642 157.754715,477.595978 159.606796,473.791565 M410.229706,369.702667 C448.461487,342.961395 485.259735,314.625153 514.678772,276.845825 C509.399963,275.624451 505.359528,277.003906 501.382751,277.697418 C456.250214,285.568054 413.783813,301.476807 372.580566,321.016418 C333.488953,339.554657 296.642365,361.897003 261.861908,387.611084 C233.936264,408.257233 207.432785,430.512512 185.299026,457.505310 C179.914658,464.071716 174.783264,470.879822 171.428818,478.788483 C169.106033,484.264923 170.684082,486.370117 176.638123,485.408112 C181.883316,484.560577 187.158142,483.590424 192.235779,482.062592 C220.707870,473.495575 247.799515,461.470612 274.476959,448.510498 C321.445435,425.692841 366.538239,399.611450 410.229706,369.702667 z" />
        <path d="M609.979370,319.319122 C612.800476,313.777344 615.448425,308.583923 618.086304,303.385376 C618.528992,302.512939 618.928467,301.618530 619.661865,300.072540 C612.971619,303.658844 606.918396,306.967896 600.805359,310.162384 C594.748840,313.327301 588.521790,316.117981 582.074951,318.416504 C578.178589,319.805634 574.140442,320.947388 574.295410,326.536072 C574.354065,328.651123 572.554749,330.493103 570.902161,331.910980 C553.161621,347.132141 532.245667,353.364655 509.226624,353.419922 C505.787354,353.428162 502.394135,352.366028 501.055634,348.764954 C499.616241,344.892395 502.034973,342.065735 504.559082,339.534668 C509.888000,334.190948 522.446045,327.766937 527.819458,327.747955 C525.353210,331.083771 521.637634,332.485931 518.932190,335.045746 C516.222168,337.609863 512.506592,339.345428 511.475433,343.392670 C512.777100,345.223145 514.587036,344.738342 516.125427,344.511597 C530.611633,342.376556 544.268188,337.765778 556.926819,330.370575 C559.316528,328.974487 562.774048,327.515839 562.365234,324.462555 C561.914001,321.092407 557.950623,321.409210 555.351013,320.976562 C548.633362,319.858429 541.836365,319.225677 535.086731,318.286682 C532.461853,317.921570 529.644958,317.603729 527.783447,315.469604 C525.516602,312.870880 526.321655,310.127563 528.310242,307.781219 C530.577087,305.106567 533.200928,302.766876 536.248413,300.978333 C548.371155,293.863617 561.097046,288.147125 574.714417,284.529816 C575.991882,284.190491 577.318176,283.927734 578.633301,283.862610 C580.432617,283.773560 581.879700,284.559387 582.688293,286.237610 C583.489685,287.900909 582.558044,289.142548 581.494812,290.237915 C578.822693,292.990753 575.662476,294.937592 572.432922,296.218658 C570.818726,294.936432 571.929077,293.919556 571.666016,293.010132 C569.355591,291.605225 544.033508,305.057587 539.804077,310.151276 C546.087036,310.989563 552.122681,311.742523 558.139526,312.624298 C560.438721,312.961212 563.062866,313.018890 564.901245,314.198029 C570.379028,317.711639 575.061462,315.966980 580.221741,313.367188 C595.543884,305.647736 611.206970,298.564423 624.538025,287.448120 C626.679199,285.662659 629.174377,284.311737 631.800110,286.198730 C634.265442,287.970367 633.619629,290.790039 632.874146,293.117188 C631.067627,298.756989 628.942017,304.294556 626.588989,310.867706 C638.650757,303.446045 649.863281,296.633453 661.626587,290.817902 C665.351562,288.976349 669.117371,287.125397 673.040039,285.797119 C679.070801,283.755066 682.141479,286.704712 680.721130,292.842896 C679.859497,296.566681 678.765503,300.243164 678.050720,303.993256 C676.408081,312.611115 680.263672,316.638184 688.996155,315.515686 C695.115479,314.729156 701.172119,313.488373 707.014893,311.546997 C743.694153,299.359894 776.721558,280.856415 805.078552,254.382828 C807.261475,252.344925 809.039612,249.867249 811.260620,247.878357 C812.987427,246.332016 815.213196,244.822357 817.521790,246.706512 C819.816589,248.579391 818.814331,250.887100 817.637878,253.032135 C809.938171,267.070984 803.165283,281.522064 797.669800,296.584961 C786.281677,327.799072 778.236755,359.836212 773.255615,392.679779 C771.980225,401.089417 771.475708,409.551819 770.561218,417.983826 C770.254517,420.812195 770.459595,422.951416 773.875122,422.586761 C774.511597,424.740173 773.698975,426.290009 773.103699,427.802887 C771.616821,431.581543 769.408142,434.714539 764.736206,434.266510 C760.432861,433.853882 759.270935,430.471588 758.417786,426.929474 C756.531738,419.098877 758.033325,411.256378 759.008545,403.582184 C763.854431,365.451050 773.214966,328.423492 787.421936,292.665192 C788.528442,289.880219 789.722412,287.129883 790.884338,284.367065 C791.965820,281.795502 793.058899,279.228760 794.584900,275.625824 C779.198364,287.115021 764.358093,297.470917 748.107361,305.577972 C729.730408,314.745728 710.988159,322.917755 690.401733,325.784729 C688.595398,326.036316 686.756592,326.183136 684.934265,326.170593 C670.218262,326.069183 663.252319,317.240204 666.571655,302.963074 C666.906189,301.524109 667.210388,300.078064 667.579346,298.405518 C665.060608,297.654541 663.279053,299.077972 661.470093,300.034790 C647.898132,307.213745 635.284180,315.927917 622.540649,324.433472 C621.156738,325.357147 619.782959,326.313507 618.320312,327.097961 C615.680786,328.513733 612.856506,329.137848 610.379639,326.993774 C607.942932,324.884399 608.555969,322.227112 609.979370,319.319122 z" />
        <path d="M400.684692,203.604736 C447.820679,185.547684 495.913086,172.330750 545.122742,163.158127 C576.071411,157.389359 607.261047,153.531387 638.702148,151.585159 C658.492676,150.360107 678.260437,149.153351 698.073242,150.724945 C705.712585,151.330917 713.329712,152.217468 720.971069,153.824738 C603.255310,153.179901 490.409546,175.185379 382.846588,223.475067 C383.095673,221.440598 384.996765,219.747467 386.475494,217.927277 C388.773987,215.097992 391.253693,212.560730 392.286957,208.786575 C393.308167,205.056473 397.093658,204.578644 400.684692,203.604736 z" />
        <path d="M517.220215,259.876465 C515.033020,257.935486 516.687927,257.045563 517.979797,256.460052 C520.414978,255.356277 522.762939,253.479004 526.169495,254.709045 C524.292419,258.547089 520.844849,259.115631 517.220215,259.876465 z" />
    </svg>
);

export default function AdminLogin({ onLogin }) {
    const [view, setView] = useState("login");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [showNew, setShowNew] = useState(false);
    const [email, setEmail] = useState("");
    const [otpInput, setOtpInput] = useState("");
    const [generatedOtp, setGeneratedOtp] = useState("");

    const [error, setError] = useState("");
    const [msg, setMsg] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // ── Brute-force protection ──
    const [attempts, setAttempts] = useState(0);
    const [lockedUntil, setLockedUntil] = useState(null);
    const [countdown, setCountdown] = useState(0);

    useEffect(() => {
        if (!lockedUntil) return;
        const tick = setInterval(() => {
            const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
            if (remaining <= 0) {
                setLockedUntil(null);
                setAttempts(0);
                setCountdown(0);
                clearInterval(tick);
            } else {
                setCountdown(remaining);
            }
        }, 1000);
        return () => clearInterval(tick);
    }, [lockedUntil]);

    const isLockedOut = lockedUntil && Date.now() < lockedUntil;
    const strength = getStrength(newPassword);

    // ── Login ──
    const handleLogin = async (e) => {
        e.preventDefault();
        if (isLockedOut) return;
        setIsLoading(true);
        setError("");

        await new Promise((r) => setTimeout(r, 600)); // timing consistency

        const hash = await sha256(password);
        if (hash === ADMIN_HASH) {
            onLogin();
        } else {
            const next = attempts + 1;
            setAttempts(next);
            if (next >= MAX_ATTEMPTS) {
                setLockedUntil(Date.now() + LOCKOUT_MS);
                setError(`Too many failed attempts. Locked for ${LOCKOUT_MS / 60000} minutes.`);
            } else {
                setError(`Invalid credentials. ${MAX_ATTEMPTS - next} attempt${MAX_ATTEMPTS - next === 1 ? "" : "s"} remaining.`);
            }
            setPassword("");
        }
        setIsLoading(false);
    };

    // ── Forgot password (OTP flow) ──
    const handleForgotSubmit = (e) => {
        e.preventDefault();
        if (!email.includes("@")) return setError("Enter a valid email address.");
        setIsLoading(true);
        setError("");
        setTimeout(() => {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            setGeneratedOtp(otp);
            setView("otp");
            setIsLoading(false);
            setMsg(`A verification code has been dispatched to ${email}.`);
            // In production: send via backend. Dev convenience only:
            console.info("[JSM DEV] OTP:", otp);
        }, 1200);
    };

    const handleOtpSubmit = (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setTimeout(() => {
            if (otpInput === generatedOtp) {
                setView("reset");
                setMsg("Identity verified. Set a new password.");
            } else {
                setError("Invalid or expired verification code.");
            }
            setIsLoading(false);
        }, 600);
    };

    const handleResetSubmit = async (e) => {
        e.preventDefault();
        if (strength < 3) return setError("Password does not meet the minimum security requirements.");
        setIsLoading(true);
        setError("");
        await new Promise((r) => setTimeout(r, 800));
        // In a real system this hashes and sends to backend. Here we reset the flow.
        setView("login");
        setPassword("");
        setNewPassword("");
        setOtpInput("");
        setAttempts(0);
        setLockedUntil(null);
        setMsg("Password successfully reset. You may now authenticate.");
        setIsLoading(false);
    };

    const goTo = (v) => { setView(v); setError(""); setMsg(""); };

    return (
        <div className="admin-login-wrapper">
            <div className="login-box glass-panel">

                <div className="login-brand-header">
                    <JSMLogoMark />
                </div>

                <h2>JSM Editorial Dashboard</h2>
                <p className="login-subtitle">Secure Administration Portal</p>

                {msg && <p className="success-msg"><CheckCircle2 size={15} /> {msg}</p>}
                {error && <p className="error-msg"><ShieldAlert size={15} /> {error}</p>}

                {isLockedOut && (
                    <div className="lockout-banner">
                        <Lock size={15} />
                        Portal locked. Try again in {Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, "0")}
                    </div>
                )}

                {/* LOGIN */}
                {view === "login" && (
                    <form onSubmit={handleLogin} className="fade-in">
                        <div className="input-with-toggle">
                            <input
                                type={showPass ? "text" : "password"}
                                placeholder="Admin Password"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                                required
                                disabled={isLoading || isLockedOut}
                                autoComplete="current-password"
                            />
                            <button type="button" className="toggle-eye" onClick={() => setShowPass(s => !s)} tabIndex={-1}>
                                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        <button type="submit" className="primary-red-btn" disabled={isLoading || isLockedOut}>
                            {isLoading ? <Loader2 size={18} className="spin-anim" /> : <><LogIn size={17} /> Access Portal</>}
                        </button>
                        <button type="button" className="text-link" onClick={() => goTo("forgot")} disabled={isLoading}>
                            Forgot Password?
                        </button>
                    </form>
                )}

                {/* FORGOT */}
                {view === "forgot" && (
                    <form onSubmit={handleForgotSubmit} className="fade-in">
                        <input
                            type="email"
                            placeholder="Admin Email Address"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); setError(""); }}
                            required
                            disabled={isLoading}
                        />
                        <button type="submit" className="primary-red-btn" disabled={isLoading}>
                            {isLoading ? <Loader2 size={18} className="spin-anim" /> : "Send Verification Code"}
                        </button>
                        <button type="button" className="text-link" onClick={() => goTo("login")} disabled={isLoading}>
                            Back to Login
                        </button>
                    </form>
                )}

                {/* OTP */}
                {view === "otp" && (
                    <form onSubmit={handleOtpSubmit} className="fade-in">
                        <input
                            type="text"
                            placeholder="Enter 6-digit code"
                            value={otpInput}
                            onChange={(e) => { setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }}
                            maxLength={6}
                            required
                            className="text-center tracking-widest"
                            disabled={isLoading}
                            autoComplete="one-time-code"
                        />
                        <button type="submit" className="primary-red-btn" disabled={isLoading}>
                            {isLoading ? <Loader2 size={18} className="spin-anim" /> : "Verify Code"}
                        </button>
                        <button type="button" className="text-link" onClick={() => goTo("forgot")} disabled={isLoading}>
                            Resend Code
                        </button>
                    </form>
                )}

                {/* RESET */}
                {view === "reset" && (
                    <form onSubmit={handleResetSubmit} className="fade-in">
                        <div className="input-with-toggle">
                            <input
                                type={showNew ? "text" : "password"}
                                placeholder="New Password"
                                value={newPassword}
                                onChange={(e) => { setNewPassword(e.target.value); setError(""); }}
                                required
                                disabled={isLoading}
                                autoComplete="new-password"
                            />
                            <button type="button" className="toggle-eye" onClick={() => setShowNew(s => !s)} tabIndex={-1}>
                                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {newPassword && (
                            <div className="strength-container">
                                <div className="strength-bar-bg">
                                    <div
                                        className="strength-bar-fill"
                                        style={{ width: `${(strength / 4) * 100}%`, backgroundColor: STRENGTH_COLORS[strength] }}
                                    />
                                </div>
                                <span className="strength-label" style={{ color: STRENGTH_COLORS[strength] }}>
                                    {STRENGTH_LABELS[strength]}
                                </span>
                            </div>
                        )}
                        <button type="submit" className="primary-red-btn" disabled={isLoading || strength < 3}>
                            {isLoading ? <Loader2 size={18} className="spin-anim" /> : "Save New Password"}
                        </button>
                    </form>
                )}
            </div>

            <style>{`
                .spin-anim { animation: spin 1s linear infinite; }
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}