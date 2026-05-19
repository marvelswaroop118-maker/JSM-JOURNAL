import React from "react";
import { ArrowRight, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../styles/Cta.css";

const Cta = () => {
  const navigate = useNavigate();

  const handleSubmitClick = () => {
    navigate("/submit");
  };

  return (
    <section className="cta-section">
      <div className="cta-content">
        <div className="icon-badge">
          <Send size={32} strokeWidth={1.2} />
        </div>

        <h2>Ready to Publish Your Research?</h2>
        <p>
          Submit your manuscript and join a prestigious community of leading legal
          scholars shaping the future of law, policy, and applied sciences.
        </p>

        <button className="cta-btn" onClick={handleSubmitClick}>
          Submit Manuscript <ArrowRight size={20} strokeWidth={1.5} />
        </button>
      </div>
    </section>
  );
};

export default Cta;