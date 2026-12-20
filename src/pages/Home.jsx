
import { Link } from "react-router-dom";
import { Search, ArrowRight, PlusCircle } from "lucide-react";
import "./Home.css";

function Home() {
  return (
    <div className="home">

      <section className="hero">

        <div className="hero-content">

          <span className="hero-tag">
            LOST SOMETHING? LET'S FIND IT.
          </span>

          <h1>
            Lost something?
            <br />
            <span>Found something?</span>
            <br />
            Let's reconnect.
          </h1>

          <p>
            Findora brings lost and found items together.
            Search for your belongings or help someone
            reunite with theirs.
          </p>

          <div className="hero-buttons">

            <Link to="/browse" className="primary-btn">
              Browse Items
              <ArrowRight size={18} />
            </Link>

            <Link to="/report" className="secondary-btn">
              <PlusCircle size={18} />
              Report an Item
            </Link>

          </div>

        </div>

        <div className="hero-visual">
          <div className="visual-card">
            <span className="visual-emoji">🔑</span>
            <div>
              <h3>Lost your keys?</h3>
              <p>Someone might have found them.</p>
            </div>
            <span className="found-label">FOUND</span>
          </div>

          <div className="visual-card">
            <span className="visual-emoji">🎒</span>
            <div>
              <h3>Found a backpack?</h3>
              <p>Help it find its owner.</p>
            </div>
            <span className="lost-label">LOST</span>
          </div>

          <div className="visual-card">
            <span className="visual-emoji">📱</span>
            <div>
              <h3>Missing a phone?</h3>
              <p>Search nearby listings.</p>
            </div>
            <span className="found-label">FOUND</span>
          </div>
        </div>

      </section>

    </div>
  );
}

export default Home;
