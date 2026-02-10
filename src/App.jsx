import { useEffect, useMemo, useState } from "react";

export default function CateringWorkHistoryApp() {
  // ---------- helpers ----------
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    const shortYear = year.slice(-2);
    return `${day}/${month}/${shortYear}`;
  };

  const safeParse = (key, fallback) => {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  };

  // ---------- state ----------
  const [rows, setRows] = useState(() => safeParse("work_rows", []));
  const [voiceLang, setVoiceLang] = useState("ta-IN");

  const [form, setForm] = useState(() => ({
    date: "",
    place: localStorage.getItem("last_place") || "",
    type: "",
    persons: "",
  }));

  const [errors, setErrors] = useState({});

  // ---------- persistence ----------
  useEffect(() => {
    localStorage.setItem("work_rows", JSON.stringify(rows));
  }, [rows]);

  // ---------- validation ----------
  const validate = () => {
    const e = {};
    if (!form.date) e.date = "Date required";
    if (!form.place.trim()) e.place = "Place required";
    if (!form.type) e.type = "Type required";
    if (!form.persons || Number(form.persons) <= 0)
      e.persons = "Count must be > 0";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ---------- actions ----------
  const addRow = () => {
    if (!validate()) return;

    const row = {
      id: Date.now(),
      date: form.date,
      place: form.place,
      type: form.type,
      persons: Number(form.persons),
    };

    localStorage.setItem("last_place", form.place);
    setRows((r) => [...r, row]);
    setForm((f) => ({ ...f, type: "", persons: "" }));
  };

  const totalCount = useMemo(() => {
    return rows.reduce((sum, r) => sum + r.persons, 0);
  }, [rows]);

  const startVoice = () => {
    if (
      !("webkitSpeechRecognition" in window || "SpeechRecognition" in window)
    ) {
      alert("Voice input not supported on this device");
      return;
    }
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = voiceLang;
    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setForm((f) => ({ ...f, place: text }));
    };
    recognition.start();
  };

  // ---------- UI ----------
  return (
    <>
      <style>{`
        @media print {
          * { margin: 0; padding: 0; } 
          body { background: white; }
          .no-print { display: none !important; }
          .min-h-screen { min-height: auto; background: white; padding: 0; }
          .max-w-5xl { max-width: 100%; margin: 0; padding: 20px; box-shadow: none; }
          table { page-break-inside: avoid; }
          h1 { text-align: center; margin-bottom: 20px; font-size: 24px; }
          .footer-print { text-align: right; margin-top: 20px; font-weight: bold; }
        }
      `}</style>
      <div className="min-h-screen bg-gray-100 p-4">
        <div className="max-w-5xl mx-auto bg-white shadow rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">Catering Work History</h1>
            <select
              value={voiceLang}
              onChange={(e) => setVoiceLang(e.target.value)}
              className="border px-2 py-1 rounded no-print"
            >
              <option value="ta-IN">தமிழ்</option>
              <option value="en-IN">English</option>
            </select>
          </div>

          {/* FORM */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 no-print">
            <div>
              <input
                type="date"
                className="border p-2 rounded w-full"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              {errors.date && (
                <p className="text-red-500 text-sm">{errors.date}</p>
              )}
            </div>

            <div>
              <div className="flex gap-2">
                <input
                  placeholder="Place"
                  className="border p-2 rounded w-full"
                  value={form.place}
                  onChange={(e) => setForm({ ...form, place: e.target.value })}
                />
                <button
                  type="button"
                  onClick={startVoice}
                  className="border px-3 rounded"
                  title="Voice"
                >
                  🎤
                </button>
              </div>
              {errors.place && (
                <p className="text-red-500 text-sm">{errors.place}</p>
              )}
            </div>

            <div>
              <select
                className="border p-2 rounded w-full"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="">Type</option>
                <option>Breakfast</option>
                <option>Lunch</option>
                <option>Dinner</option>
              </select>
              {errors.type && (
                <p className="text-red-500 text-sm">{errors.type}</p>
              )}
            </div>

            <div>
              <input
                type="number"
                placeholder="Count"
                className="border p-2 rounded w-full"
                value={form.persons}
                onChange={(e) => setForm({ ...form, persons: e.target.value })}
              />
              {errors.persons && (
                <p className="text-red-500 text-sm">{errors.persons}</p>
              )}
            </div>
          </div>

          <div className="flex gap-3 mb-6 no-print">
            <button
              onClick={() => {
                const today = new Date().toISOString().slice(0, 10);
                setForm((f) => ({ ...f, date: today }));
              }}
              className="border px-4 py-2 rounded"
            >
              Today
            </button>
            <button
              onClick={addRow}
              className="bg-black text-white px-6 py-2 rounded"
            >
              Add
            </button>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full border">
              <thead className="bg-gray-200">
                <tr>
                  <th className="border p-2">#</th>
                  <th className="border p-2">Date</th>
                  <th className="border p-2">Place</th>
                  <th className="border p-2">Type</th>
                  <th className="border p-2">Count</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 200).map((r, i) => (
                  <tr key={r.id}>
                    <td className="border p-2">{i + 1}.</td>
                    <td className="border p-2">{formatDate(r.date)}</td>
                    <td className="border p-2">{r.place}</td>
                    <td className="border p-2">{r.type}</td>
                    <td className="border p-2 text-right">{r.persons}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* FOOTER */}
          <div className="flex justify-between items-center mt-6 no-print">
            <p className="font-semibold">Total Count: {totalCount}</p>
            <button
              onClick={() => window.print()}
              className="border px-4 py-2 rounded"
            >
              Print / PDF
            </button>
          </div>
          <div className="footer-print hidden print:block">
            Total Count: {totalCount}
          </div>
        </div>
      </div>
    </>
  );
}
