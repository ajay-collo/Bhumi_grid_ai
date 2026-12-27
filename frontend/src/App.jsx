import React, { useState } from "react";
import {
  checkFarmerEligibility,
  getFarmerById,
} from "./api/farmerApi.js";

const initialForm = {
  farmer_name: "",
  district: "",
  taluka: "",
  village: "",
  land_area_hectares: "",
  has_water_source: "",
  receives_pm_kisan: "",
  survey_no: "",
};

const schemeOrder = [
  "pm_kisan",
  "namo_shetkari",
  "crop_insurance",
  "solar_farm_pump",
];

function SchemeResults({ result }) {
  return (
    <section className="results-card" aria-live="polite">
      <div className="farmer-id-panel">
        <div>
          <p className="eyebrow">UNIQUE FARMER ID · शेतकरी ओळख क्रमांक</p>
          <p className="farmer-id">{result.farmer_id}</p>
          <p className="muted">
            Keep this ID to find your saved eligibility results.
          </p>
        </div>
        <CopyButton value={result.farmer_id} />
      </div>

      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR RESULTS · तुमचा निकाल</p>
          <h2>Scheme eligibility</h2>
        </div>
        {result.is_existing && (
          <span className="saved-label">Saved record · जतन केलेली नोंद</span>
        )}
      </div>

      <div className="scheme-list">
        {schemeOrder.map((key) => {
          const scheme = result.eligibility[key];
          if (!scheme) return null;
          return (
            <article className="scheme-row" key={key}>
              <div className="scheme-copy">
                <h3>{scheme.name_en}</h3>
                <p className="scheme-marathi">{scheme.name_mr}</p>
                <p className="reason">{scheme.reason_en}</p>
                <p className="reason scheme-marathi">{scheme.reason_mr}</p>
              </div>
              <span
                className={`badge ${scheme.eligible ? "eligible" : "not-eligible"}`}
              >
                <span aria-hidden="true">{scheme.eligible ? "✓" : "—"}</span>
                {scheme.eligible
                  ? "Eligible · पात्र"
                  : "Not eligible · अपात्र"}
              </span>
            </article>
          );
        })}
      </div>
      <p className="disclaimer">
        Preliminary guidance only. Final eligibility is determined by the
        relevant government department.
      </p>
    </section>
  );
}

function CopyButton({ value }) {
  const [copyMessage, setCopyMessage] = useState("");

  async function copyId() {
    try {
      await navigator.clipboard.writeText(value);
      setCopyMessage("Copied · प्रतिलिपी केली");
    } catch {
      setCopyMessage("Copy unavailable · प्रतिलिपी करता आली नाही");
    }
  }

  return (
    <div className="copy-control">
      <button className="button button-light" type="button" onClick={copyId}>
        Copy ID · कॉपी करा
      </button>
      <span className="copy-message" role="status">
        {copyMessage}
      </span>
    </div>
  );
}

function App() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lookupId, setLookupId] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitEligibility(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    const payload = {
      ...form,
      land_area_hectares: Number(form.land_area_hectares),
      has_water_source: form.has_water_source === "true",
      receives_pm_kisan: form.receives_pm_kisan === "true",
      survey_no: form.survey_no.trim() || undefined,
    };

    try {
      setResult(await checkFarmerEligibility(payload));
    } catch (requestError) {
      setError(
        requestError.message === "Failed to fetch"
          ? "Cannot reach the local BhumiGrid API. Check that the backend is running on port 8002, then try again. · स्थानिक API शी संपर्क होत नाही. बॅकएंड सुरू आहे का ते तपासा."
          : `${requestError.message} · कृपया माहिती तपासून पुन्हा प्रयत्न करा.`,
      );
    } finally {
      setLoading(false);
    }
  }

  async function lookupFarmer(event) {
    event.preventDefault();
    if (!lookupId.trim()) return;
    setError("");
    setResult(null);
    setLookupLoading(true);
    try {
      const saved = await getFarmerById(lookupId.trim());
      setResult({ ...saved, is_existing: true });
    } catch (requestError) {
      setError(
        requestError.message === "Failed to fetch"
          ? "Cannot reach the local BhumiGrid API. Check that the backend is running on port 8002. · स्थानिक API शी संपर्क होत नाही."
          : `${requestError.message} · Farmer ID तपासा.`,
      );
    } finally {
      setLookupLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="BhumiGrid home">
          <span className="brand-mark" aria-hidden="true">
            भु
          </span>
          <span>
            <strong>BhumiGrid</strong>
            <small>Farmer Services · शेतकरी सेवा</small>
          </span>
        </a>
        <span className="offline-chip">
          <span className="status-dot" />
          Local &amp; private · स्थानिक व सुरक्षित
        </span>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">MAHARASHTRA FARMER SERVICES</p>
          <h1>
            Your schemes,
            <br />
            <span>made clearer.</span>
          </h1>
          <p className="hero-description">
            Check your preliminary eligibility and get a unique Farmer ID.
            Your details stay on this local BhumiGrid installation.
          </p>
          <div className="hero-marathi" lang="mr">
            योजना पात्रता तपासा आणि तुमचा स्वतंत्र शेतकरी ओळख क्रमांक मिळवा.
          </div>
          <div className="trust-points">
            <span>● No Aadhaar required</span>
            <span>● Stored locally</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="sun" />
          <div className="field field-back" />
          <div className="field field-mid" />
          <div className="field field-front" />
          <div className="plant plant-one">✳</div>
          <div className="plant plant-two">✳</div>
          <div className="art-caption">भूमी · पाणी · प्रगती</div>
        </div>
      </section>

      <div className="content-grid">
        <section className="form-card" aria-labelledby="form-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">ELIGIBILITY CHECK · पात्रता तपासणी</p>
              <h2 id="form-title">Tell us about your farm</h2>
              <p className="muted">Fields marked * are required.</p>
            </div>
            <span className="step-number">01</span>
          </div>

          <form onSubmit={submitEligibility}>
            <div className="form-grid">
              <label className="field field-wide">
                <span>Farmer name * <span lang="mr">· शेतकऱ्याचे नाव</span></span>
                <input
                  autoComplete="name"
                  maxLength="200"
                  name="farmer_name"
                  onChange={updateField}
                  placeholder="Enter name"
                  required
                  value={form.farmer_name}
                />
              </label>
              <label className="field">
                <span>District * <span lang="mr">· जिल्हा</span></span>
                <input
                  maxLength="100"
                  name="district"
                  onChange={updateField}
                  placeholder="e.g. Pune"
                  required
                  value={form.district}
                />
              </label>
              <label className="field">
                <span>Taluka * <span lang="mr">· तालुका</span></span>
                <input
                  maxLength="100"
                  name="taluka"
                  onChange={updateField}
                  placeholder="Enter taluka"
                  required
                  value={form.taluka}
                />
              </label>
              <label className="field">
                <span>Village * <span lang="mr">· गाव</span></span>
                <input
                  maxLength="100"
                  name="village"
                  onChange={updateField}
                  placeholder="Enter village"
                  required
                  value={form.village}
                />
              </label>
              <label className="field">
                <span>Land area (hectares) * <span lang="mr">· क्षेत्रफळ</span></span>
                <input
                  max="100000"
                  min="0.000001"
                  name="land_area_hectares"
                  onChange={updateField}
                  placeholder="e.g. 1.5"
                  required
                  step="any"
                  type="number"
                  value={form.land_area_hectares}
                />
              </label>
              <label className="field">
                <span>Water source? * <span lang="mr">· पाण्याचा स्रोत?</span></span>
                <select
                  name="has_water_source"
                  onChange={updateField}
                  required
                  value={form.has_water_source}
                >
                  <option value="">Choose · निवडा</option>
                  <option value="true">Yes · होय</option>
                  <option value="false">No · नाही</option>
                </select>
              </label>
              <label className="field">
                <span>Receives PM-Kisan? * <span lang="mr">· पीएम-किसान लाभ?</span></span>
                <select
                  name="receives_pm_kisan"
                  onChange={updateField}
                  required
                  value={form.receives_pm_kisan}
                >
                  <option value="">Choose · निवडा</option>
                  <option value="true">Yes · होय</option>
                  <option value="false">No · नाही</option>
                </select>
              </label>
              <label className="field field-wide">
                <span>Survey number <span lang="mr">· गट / सर्वे क्रमांक (ऐच्छिक)</span></span>
                <input
                  maxLength="100"
                  name="survey_no"
                  onChange={updateField}
                  placeholder="Optional"
                  value={form.survey_no}
                />
              </label>
            </div>

            {error && (
              <div className="error-banner" role="alert">
                <strong>Unable to complete request</strong>
                <span>{error}</span>
              </div>
            )}

            <button className="button button-primary submit-button" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Checking… · तपासत आहे…
                </>
              ) : (
                <>Check eligibility · पात्रता तपासा <span aria-hidden="true">→</span></>
              )}
            </button>
            <p className="privacy-note">
              Your details are saved only in this installation’s local database.
              No government ID is requested.
            </p>
          </form>
        </section>

        <aside className="lookup-card">
          <div className="lookup-icon" aria-hidden="true">⌕</div>
          <p className="eyebrow">ALREADY REGISTERED?</p>
          <h2>Find your results</h2>
          <p className="muted">
            Enter your Farmer ID to retrieve your saved eligibility check.
          </p>
          <form className="lookup-form" onSubmit={lookupFarmer}>
            <label className="sr-only" htmlFor="lookup-id">
              Farmer ID
            </label>
            <input
              id="lookup-id"
              onChange={(event) => setLookupId(event.target.value)}
              placeholder="MH-PUN-2026-4A9K2B"
              value={lookupId}
            />
            <button
              className="button button-dark"
              disabled={lookupLoading || !lookupId.trim()}
              type="submit"
            >
              {lookupLoading ? "Looking up…" : "Find ID"}
            </button>
          </form>
          <p className="lookup-hint">Your ID is printed at the top of your results.</p>
        </aside>
      </div>

      {result && <SchemeResults result={result} />}

      <footer className="footer">
        <span>BhumiGrid · Farmer Services</span>
        <span>Made for Maharashtra · महाराष्ट्रासाठी</span>
      </footer>
    </main>
  );
}

export default App;
