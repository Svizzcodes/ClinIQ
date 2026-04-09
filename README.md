# 🏥 ClinIQ Connect 

**ClinIQ Connect** is an advanced, premium clinical platform engineered to seamlessly bridge the gap between patients and specialized medical professionals. With an incredibly intuitive frontend and powerful embedded Generative Visual AI, ClinIQ transforms raw medical documents into actionable clinical insights globally.

---

## 🌟 Key Features

### 🧠 True Generative AI Reporting (Gemini 2.5)
We have ripped out predefined, mocked analytics and integrated Google's **Gemini 2.5 Flash Multimodal** ML models under the hood. 
* **Physical Scans:** Upload your X-Rays, MRIs, CT Scans, or Ultrasounds. ClinIQ translates the raw images dynamically, precisely identifying critical structures like distal radius displaced fractures, gallstones, or malignant masses natively inside your browser.
* **Textual Analytics:** Directly parses and aggregates blood and urine tests into strict clinical data structures to assist physicians with immediate patient insights.

### 🗺️ Live Clinical Geo-Mapping
* **Zero Jitter:** Real-world patient coordinate tracking via `navigator.geolocation` instantly plots surrounding clinic radii.
* **Nominatim Integration:** Search locations directly using raw pincodes (ZIPs). ClinIQ routes OpenStreetMap API pipelines to instantly calculate true-distance travel metrics and clinical traffic times from any point in the country.

### 🎨 Premium Emerald Clinical UI
* **True Legibility:** The application boasts an incredibly beautiful, semantic UI scaling flawlessly from sleek Light Modes into a highly bespoke **Deep Emerald Black** Dark Theme.
* **Privacy Overlays:** Anti-scraping layers, locked copy commands, and deep diagonal watermarks enforce high compliance standards across the platform preventing unauthorized clinical screenshots or data-lakes.
* **Dynamic Animations:** Real-time background gradient meshes softly pulse to keep interfaces vibrant without losing utility density.

### 💳 Transparent Doctor Routing
ClinIQ Connect dynamically assigns matching specialists mapped to uploaded anomalies, ensuring upfront **transparent pricing strategies** so patients are confidently booked *before* arriving at the hospital. 

---

## 🛠️ Technology Stack
* **Core:** React 18, TypeScript, Vite
* **Design Systems:** TailwindCSS (Deep Emerald styling), Shadcn/UI Component architecture
* **ML Vision:** Google `@google/generative-ai` (Gemini 2.5 Flash)
* **Geocoding:** Nominatim (OpenStreetMap API API)
* **Client Extractor:** Tesseract.js (On-device OCR mappings)

---

## 🚀 Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Svizzcodes/ClinIQ.git
   ```

2. **Install core dependencies:**
   ```bash
   npm install
   ```

3. **Launch the Clinical Server:**
   ```bash
   npm run dev
   ```

**Privacy Notice:** *ClinIQ operates fully locally on execution. Provide your authenticated API credentials exclusively within safe network spaces!*
