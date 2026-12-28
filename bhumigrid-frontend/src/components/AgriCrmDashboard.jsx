/**
 * AgriCrmDashboard — "BhumiGrid Agri-CRM" Shop Owner Dashboard
 *
 * Built for Krushi Seva Kendra (agri-input shop) owners in Maharashtra to
 * look up a farmer by mobile number or name, review their crop-spraying
 * history at a glance, and log a new spraying visit in a few taps.
 *
 * No backend exists for this feature yet, so farmer records and spray
 * history are held in local React state, seeded from MOCK_FARMERS below.
 * Swapping in real API calls later only requires replacing the three
 * spots marked "// TODO: replace with API call" — the UI/state shape is
 * already designed around that eventual data flow (id-keyed records,
 * array-based history, immutable updates).
 *
 * Bilingual labels: per the spec, Marathi and English are shown together
 * inline (not a language toggle) — e.g. "शेतकरी नाव / Farmer Name" — since
 * shop owners and their walk-in customers both need to read the same
 * screen at once.
 */

import { useMemo, useState } from "react";
import {
  Search,
  User,
  Phone,
  MapPin,
  LandPlot,
  Sprout,
  Plus,
  X,
  CalendarDays,
  FlaskConical,
  ClipboardList,
  ChevronRight,
  Trash2,
  CircleUserRound,
} from "lucide-react";

/* ============================================================================
 * MOCK DATA — seed farmer records with spray history. Replace with a real
 * API/database once the backend for this feature exists.
 * ==========================================================================*/

const CROP_OPTIONS = [
  { en: "Cotton", mr: "कापूस" },
  { en: "Soybean", mr: "सोयाबीन" },
  { en: "Sugarcane", mr: "ऊस" },
  { en: "Tur (Pigeon Pea)", mr: "तूर" },
  { en: "Maize", mr: "मका" },
  { en: "Onion", mr: "कांदा" },
  { en: "Other", mr: "इतर" },
];

const INITIAL_FARMERS = [
  {
    id: "f1",
    name: "रामचंद्र पाटील",
    nameEn: "Ramchandra Patil",
    mobile: "9822011234",
    village: "वाघोली, पुणे",
    surveyNumber: "142/3A",
    acreage: 4.5,
    sprayHistory: [
      {
        id: "s1",
        date: "2026-08-10",
        crop: "कापूस (Cotton)",
        products: ["इमिडाक्लोप्रिड कीटकनाशक", "युरिया खत"],
        dosage: "प्रति एकर 200 मिली कीटकनाशक + 50 किलो युरिया. सकाळी फवारणी करावी.",
        nextSprayDate: "2026-08-24",
      },
      {
        id: "s2",
        date: "2026-07-22",
        crop: "कापूस (Cotton)",
        products: ["निंबोळी अर्क", "सूक्ष्म अन्नद्रव्य मिश्रण"],
        dosage: "प्रति एकर 5 लिटर निंबोळी अर्क, पानांवर फवारणी.",
        nextSprayDate: "2026-08-10",
      },
    ],
  },
  {
    id: "f2",
    name: "सुनीता जाधव",
    nameEn: "Sunita Jadhav",
    mobile: "9765043210",
    village: "उरुळी कांचन, पुणे",
    surveyNumber: "88/2",
    acreage: 2.75,
    sprayHistory: [
      {
        id: "s3",
        date: "2026-08-01",
        crop: "सोयाबीन (Soybean)",
        products: ["थायमेथोक्झाम कीटकनाशक"],
        dosage: "प्रति एकर 100 ग्रॅम, पाण्यात मिसळून फवारणी.",
        nextSprayDate: "2026-08-15",
      },
    ],
  },
  {
    id: "f3",
    name: "विठ्ठल शिंदे",
    nameEn: "Vitthal Shinde",
    mobile: "9890765432",
    village: "बारामती, पुणे",
    surveyNumber: "210/1B",
    acreage: 6.0,
    sprayHistory: [],
  },
];

/** Formats an ISO date string (YYYY-MM-DD) into a readable dd MMM yyyy form. */
function formatDate(isoDate) {
  if (!isoDate) return "—";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

/** Generates a reasonably unique id for new records created client-side. */
function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

/* ============================================================================
 * SEARCH BAR — mobile number / name lookup with live autocomplete dropdown
 * ==========================================================================*/

function FarmerSearchBar({ farmers, onSelectFarmer }) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const matches = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return farmers
      .filter(
        (farmer) =>
          farmer.mobile.includes(trimmed) ||
          farmer.name.toLowerCase().includes(trimmed) ||
          farmer.nameEn.toLowerCase().includes(trimmed)
      )
      .slice(0, 6);
  }, [farmers, query]);

  function handleSelect(farmer) {
    onSelectFarmer(farmer);
    setQuery("");
    setIsFocused(false);
  }

  const showDropdown = isFocused && query.trim().length > 0;

  return (
    <div className="relative w-full max-w-xl">
      <div className="flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-4 py-1 shadow-sm focus-within:border-green-500">
        <Search className="h-5 w-5 shrink-0 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 150)}
          placeholder="मोबाईल नंबर किंवा नाव शोधा / Search by mobile or name"
          className="min-h-[52px] flex-1 bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          {matches.length === 0 ? (
            <p className="px-4 py-3 text-sm text-slate-500">
              शेतकरी सापडला नाही / No farmer found
            </p>
          ) : (
            matches.map((farmer) => (
              <button
                key={farmer.id}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSelect(farmer)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-green-50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <CircleUserRound className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-slate-900">{farmer.name}</span>
                  <span className="block truncate text-xs text-slate-500">
                    {farmer.mobile} · {farmer.village}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * FARMER SUMMARY CARD
 * ==========================================================================*/

function InfoRow({ icon: Icon, labelMr, labelEn, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {labelMr} / {labelEn}
        </p>
        <p className="truncate text-base font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

function FarmerSummaryCard({ farmer }) {
  return (
    <div className="rounded-3xl border-2 border-green-100 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white">
          <User className="h-7 w-7" />
        </span>
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">{farmer.name}</h2>
          <p className="text-sm text-slate-500">{farmer.nameEn}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <InfoRow icon={Phone} labelMr="मोबाईल" labelEn="Mobile" value={farmer.mobile} />
        <InfoRow icon={MapPin} labelMr="गाव" labelEn="Village" value={farmer.village} />
        <InfoRow
          icon={LandPlot}
          labelMr="सर्वे/गट क्रमांक"
          labelEn="Survey/Gat No."
          value={farmer.surveyNumber}
        />
        <InfoRow
          icon={Sprout}
          labelMr="एकूण क्षेत्रफळ"
          labelEn="Total Acreage"
          value={`${farmer.acreage} एकर / acres`}
        />
      </div>
    </div>
  );
}

/* ============================================================================
 * SPRAY HISTORY TIMELINE
 * ==========================================================================*/

function TimelineEntry({ entry, isLast, onDelete }) {
  return (
    <div className="relative flex gap-4 pb-8">
      {!isLast && <span className="absolute left-[19px] top-10 h-full w-0.5 bg-green-100" aria-hidden="true" />}
      <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-600 text-white shadow-sm">
        <FlaskConical className="h-4.5 w-4.5" />
      </span>

      <div className="group flex-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(entry.date)}
            </p>
            <p className="mt-1 text-base font-bold text-slate-900">{entry.crop}</p>
          </div>
          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            aria-label="Delete entry"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-300 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            वापरलेली उत्पादने / Products Used
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {entry.products.map((product, idx) => (
              <span
                key={idx}
                className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700"
              >
                {product}
              </span>
            ))}
          </div>
        </div>

        {entry.dosage && (
          <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{entry.dosage}</p>
        )}

        {entry.nextSprayDate && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
            <CalendarDays className="h-3.5 w-3.5" />
            पुढील फवारणी / Next spray: {formatDate(entry.nextSprayDate)}
          </p>
        )}
      </div>
    </div>
  );
}

function SprayTimeline({ history, onDeleteEntry }) {
  const sorted = useMemo(
    () => [...history].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [history]
  );

  if (sorted.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center">
        <ClipboardList className="mx-auto h-8 w-8 text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-500">
          अद्याप फवारणी नोंद नाही / No spraying recorded yet
        </p>
      </div>
    );
  }

  return (
    <div className="mt-2">
      {sorted.map((entry, idx) => (
        <TimelineEntry key={entry.id} entry={entry} isLast={idx === sorted.length - 1} onDelete={onDeleteEntry} />
      ))}
    </div>
  );
}

/* ============================================================================
 * ADD NEW SPRAYING MODAL
 * ==========================================================================*/

function AddSprayingModal({ farmerName, onClose, onSubmit }) {
  const [crop, setCrop] = useState("");
  const [customCrop, setCustomCrop] = useState("");
  const [productInput, setProductInput] = useState("");
  const [products, setProducts] = useState([]);
  const [dosage, setDosage] = useState("");
  const [sprayDate, setSprayDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [nextSprayDate, setNextSprayDate] = useState("");

  const isOtherCrop = crop === "Other";
  const resolvedCropLabel = isOtherCrop
    ? customCrop.trim()
    : CROP_OPTIONS.find((c) => c.en === crop)
    ? `${CROP_OPTIONS.find((c) => c.en === crop).mr} (${crop})`
    : "";

  const canSubmit = resolvedCropLabel.trim().length > 0 && products.length > 0 && sprayDate;

  function addProduct() {
    const trimmed = productInput.trim();
    if (!trimmed) return;
    setProducts((prev) => [...prev, trimmed]);
    setProductInput("");
  }

  function removeProduct(index) {
    setProducts((prev) => prev.filter((_, i) => i !== index));
  }

  function handleProductKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addProduct();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      id: generateId("s"),
      date: sprayDate,
      crop: resolvedCropLabel,
      products,
      dosage: dosage.trim(),
      nextSprayDate: nextSprayDate || "",
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">नवीन फवारणी नोंद / Add New Spraying</h2>
            <p className="text-xs text-slate-500">{farmerName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Crop selector */}
          <div>
            <label className="block text-sm font-bold text-slate-700">पीक / Crop</label>
            <select
              value={crop}
              onChange={(event) => setCrop(event.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900"
            >
              <option value="">निवडा / Select…</option>
              {CROP_OPTIONS.map((option) => (
                <option key={option.en} value={option.en}>
                  {option.mr} ({option.en})
                </option>
              ))}
            </select>
            {isOtherCrop && (
              <input
                type="text"
                value={customCrop}
                onChange={(event) => setCustomCrop(event.target.value)}
                placeholder="पिकाचे नाव लिहा / Enter crop name"
                className="mt-2 min-h-[48px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400"
              />
            )}
          </div>

          {/* Products used — dynamic chip list */}
          <div>
            <label className="block text-sm font-bold text-slate-700">वापरलेली उत्पादने / Products Used</label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={productInput}
                onChange={(event) => setProductInput(event.target.value)}
                onKeyDown={handleProductKeyDown}
                placeholder="उत्पादनाचे नाव टाका व Enter दाबा"
                className="min-h-[48px] flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={addProduct}
                className="flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-green-600 px-4 text-sm font-bold text-white hover:bg-green-700"
              >
                <Plus className="h-4 w-4" />
                जोडा
              </button>
            </div>
            {products.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {products.map((product, idx) => (
                  <span
                    key={idx}
                    className="flex items-center gap-1.5 rounded-full bg-green-50 py-1 pl-3 pr-1.5 text-xs font-semibold text-green-700"
                  >
                    {product}
                    <button
                      type="button"
                      onClick={() => removeProduct(idx)}
                      aria-label={`Remove ${product}`}
                      className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-green-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Dosage notes */}
          <div>
            <label className="block text-sm font-bold text-slate-700">मात्रा टीप / Dosage Notes</label>
            <textarea
              value={dosage}
              onChange={(event) => setDosage(event.target.value)}
              rows={3}
              placeholder="उदा. प्रति एकर 200 मिली, सकाळी फवारणी करावी…"
              className="mt-1.5 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-bold text-slate-700">फवारणी तारीख / Spray Date</label>
              <input
                type="date"
                value={sprayDate}
                onChange={(event) => setSprayDate(event.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700">पुढील फवारणी / Next Spray Date</label>
              <input
                type="date"
                value={nextSprayDate}
                onChange={(event) => setNextSprayDate(event.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            नोंद जतन करा / Save Entry
          </button>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
 * ROOT DASHBOARD COMPONENT
 * ==========================================================================*/

export default function AgriCrmDashboard() {
  const [farmers, setFarmers] = useState(INITIAL_FARMERS);
  const [selectedFarmerId, setSelectedFarmerId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const selectedFarmer = useMemo(
    () => farmers.find((f) => f.id === selectedFarmerId) ?? null,
    [farmers, selectedFarmerId]
  );

  function handleAddSpraying(newEntry) {
    // TODO: replace with API call — POST the new entry, then update state
    // from the server response instead of mutating local state directly.
    setFarmers((prev) =>
      prev.map((farmer) =>
        farmer.id === selectedFarmerId
          ? { ...farmer, sprayHistory: [...farmer.sprayHistory, newEntry] }
          : farmer
      )
    );
    setIsModalOpen(false);
  }

  function handleDeleteEntry(entryId) {
    // TODO: replace with API call — DELETE the entry server-side.
    setFarmers((prev) =>
      prev.map((farmer) =>
        farmer.id === selectedFarmerId
          ? { ...farmer, sprayHistory: farmer.sprayHistory.filter((e) => e.id !== entryId) }
          : farmer
      )
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-4xl items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-green-600 to-emerald-600 text-white">
            <Sprout className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900">भूमीग्रिड अ‍ॅग्री-सीआरएम</h1>
            <p className="text-xs text-slate-500">BhumiGrid Agri-CRM · कृषी सेवा केंद्र</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <FarmerSearchBar farmers={farmers} onSelectFarmer={(f) => setSelectedFarmerId(f.id)} />

        {!selectedFarmer ? (
          <div className="mt-16 flex flex-col items-center text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-400">
              <Search className="h-8 w-8" />
            </span>
            <p className="mt-4 text-base font-semibold text-slate-500">
              शेतकरी शोधण्यासाठी वरील बॉक्समध्ये टाइप करा
            </p>
            <p className="text-sm text-slate-400">Type above to search for a farmer by mobile or name</p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <FarmerSummaryCard farmer={selectedFarmer} />

            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                फवारणी इतिहास / Spray History
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 px-4 text-sm font-bold text-white shadow-sm hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                नवीन फवारणी / Add Spraying
              </button>
            </div>

            <SprayTimeline history={selectedFarmer.sprayHistory} onDeleteEntry={handleDeleteEntry} />
          </div>
        )}
      </main>

      {isModalOpen && selectedFarmer && (
        <AddSprayingModal
          farmerName={selectedFarmer.name}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddSpraying}
        />
      )}
    </div>
  );
}
