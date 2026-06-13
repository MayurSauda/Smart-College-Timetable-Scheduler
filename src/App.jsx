import React, { useState } from "react";

// ================== CONSTANTS ==================

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const teacherColors = {
  "Sana Khan": "#acc5e7",
  "Shahbaz Sayyed": "#9fdab4",
  "Jacob Erikpati": "#e4d38f",
  "Arti Oberoi": "#efb6d6",
  "Krishna Kahar": "#bfb5ed",
  "Sneha Jadhav": "#a3e2e8",
  "Abhishek Vora": "#df9797",
  "Anjana Mishra": "#8995ae",
  "Swati Mandavkar": "#c6c080",
  "Rutika Malik": "#4680a8",
  "—": "#ffffff"
};

// ================== SUBJECT DATA ==================


// ================== TIMETABLE GENERATION ==================
function generateWeeklyTimetable(classes, slots, subjects) {
  const weekly = {};

  days.forEach(day => {
    weekly[day] = {};

    slots.forEach(slot => {
      weekly[day][slot] = {};
      const teachersUsed = {};
      classes.forEach(cls => {
        const subjectList = subjects[cls] || [];

        if (subjectList.length === 0) {
          weekly[day][slot][cls] = {
            name: "FREE",
            teacher: "—"
          };
        } else {
          const availableSubjects =
  subjectList.filter(
    sub => !teachersUsed[sub.teacher]
  );

if (availableSubjects.length === 0) {
  weekly[day][slot][cls] = {
    name: "FREE",
    teacher: "—"
  };
}
else {
  const random =
    availableSubjects[
      Math.floor(
        Math.random() *
        availableSubjects.length
      )
    ];

  weekly[day][slot][cls] = random;

  teachersUsed[random.teacher] = true;
}
        }
      });
    });
  });

  return weekly;
}

function checkTeacherConflicts(weeklyTable, days, slots, classes) {
  const clashes = [];

  days.forEach(day => {
    slots.forEach(slot => {
      const teachersUsed = {};

      classes.forEach(cls => {
        const entry = weeklyTable?.[day]?.[slot]?.[cls];

        if (!entry || entry.teacher === "—") return;

        if (teachersUsed[entry.teacher]) {
          clashes.push(
            `${entry.teacher} is assigned to both ${teachersUsed[entry.teacher]} and ${cls} on ${day} at ${slot}`
          );
        } else {
          teachersUsed[entry.teacher] = cls;
        }
      });
    });
  });

  return clashes;
}

function smartRebalance(
  timetable,
  classes,
  slots,
  subjects
) {
  const newTable =
    JSON.parse(
      JSON.stringify(timetable)
    );

  days.forEach(day => {

    slots.forEach(slot => {

      const teachersUsed = {};

      classes.forEach(cls => {

        const current =
          newTable[day][slot][cls];

        if (
          !current ||
          current.teacher === "—"
        )
          return;

        if (
          !teachersUsed[current.teacher]
        ) {

          teachersUsed[
            current.teacher
          ] = true;

          return;
        }

        const alternatives =
          (subjects[cls] || []).filter(
            sub =>
              !teachersUsed[
                sub.teacher
              ]
          );

        if (
          alternatives.length > 0
        ) {

          const replacement =
            alternatives[
              Math.floor(
                Math.random() *
                alternatives.length
              )
            ];

          newTable[day][slot][cls] =
            replacement;

          teachersUsed[
            replacement.teacher
          ] = true;
        }
      });
    });
  });

  return newTable;
}

// ================== APP ==================
export default function App() {
const [selectedDay, setSelectedDay] = useState("Mon");
const [view, setView] = useState("class");
const [setupComplete, setSetupComplete] = useState(false);

const [classes, setClasses] = useState([]);
const [slots, setSlots] = useState([]);
const [subjects, setSubjects] = useState({});
const [teacherError, setTeacherError] =
  useState("");
const [rebalanceMessage,
  setRebalanceMessage] =
  useState("");
 
const [weeklyTable, setWeeklyTable] = useState({});

const [conflicts, setConflicts] = useState([]);

const [newDepartment, setNewDepartment] = useState("");

const [selectedDepartment, setSelectedDepartment] = useState("");

const [subjectName, setSubjectName] = useState("");

const [teacherName, setTeacherName] = useState("");

const [startTime, setStartTime] = useState("");

const [endTime, setEndTime] = useState("");
  function getTeacherColor(name) {
  const colors = [
    "#dbeafe",
    "#dcfce7",
    "#fef3c7",
    "#fce7f3",
    "#ede9fe",
    "#cffafe",
    "#fee2e2",
    "#e0e7ff"
  ];

  let hash = 0;

  for (let i = 0; i < name.length; i++) {
    hash += name.charCodeAt(i);
  }

  return colors[hash % colors.length];
}
  function getTeacherClash(day, slot, teacher, cls) {
  return classes.some(
    (c) =>
      c !== cls &&
      weeklyTable?.[day]?.[slot]?.[c]
        ?.teacher === teacher
  );
}
  
  function addDepartment() {
  if (!newDepartment) return;

  setClasses([...classes, newDepartment]);

  setSubjects({
    ...subjects,
    [newDepartment]: []
  });

  setNewDepartment("");
}

function addSubject() {

  if (
    !selectedDepartment ||
    !subjectName ||
    !teacherName
  )
    return;

  

  setTeacherError("");

  setSubjects({
    ...subjects,
    [selectedDepartment]: [
      ...(subjects[selectedDepartment] || []),
      {
        name: subjectName,
        teacher: teacherName
      }
    ]
  });

  setSubjectName("");
  setTeacherName("");
}

function addSlot() {
  if (!startTime || !endTime) return;

  setSlots([
    ...slots,
    `${startTime}-${endTime}`
  ]);

  setStartTime("");
  setEndTime("");
}

  function downloadTimetable() {
  let content = "WEEKLY TIMETABLE\n\n";

  days.forEach(day => {
    content += `${day}\n`;

    slots.forEach(slot => {
      content += `${slot}\n`;

      classes.forEach(cls => {
        const cell = weeklyTable[day][slot][cls];

        content += `${cls}: ${cell.name} - ${cell.teacher}\n`;
      });

      content += "\n";
    });

    content += "-----------------------------\n\n";
  });

  const blob = new Blob([content], {
    type: "text/plain"
  });

  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;
  a.download = "College_Timetable.txt";

  document.body.appendChild(a);

  a.click();

  document.body.removeChild(a);

  window.URL.revokeObjectURL(url);
  }

  function rebalanceTimetable() {

  const fixedTable =
    smartRebalance(
      weeklyTable,
      classes,
      slots,
      subjects
    );

  setWeeklyTable(
    fixedTable
  );

  setRebalanceMessage(
    "Timetable optimized successfully."
  );

  setTimeout(() => {
    setRebalanceMessage("");
  }, 3000);
}

  const dayTable =
  weeklyTable?.[selectedDay] || {};

  // ===== MONTHLY HOURS =====
  const monthlyHours = {};
  classes.forEach(cls => {
    monthlyHours[cls] = {};
    (subjects[cls] || []).forEach((s) => (monthlyHours[cls][s.name] = 0));
  });

  days.forEach(d => {
  slots.forEach(s => {
    classes.forEach(cls => {
      const cell =
        weeklyTable?.[d]?.[s]?.[cls];

      if (
        cell &&
        cell.name !== "FREE"
      ) {
        monthlyHours[cls][cell.name] += 4;
      }
    });
  });
});

  function hasTeacherClash(day, slot, teacher, cls) {
  return classes.some(
    (c) =>
      c !== cls &&
      weeklyTable?.[day]?.[slot]?.[c]
        ?.teacher === teacher
  );
}

  if (!setupComplete) {
  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "Segoe UI"
      }}
    >
      <h1>College Timetable Setup</h1>

      <hr />

      <h2>Add Department</h2>

      <input
        value={newDepartment}
        onChange={(e) =>
          setNewDepartment(e.target.value)
        }
        placeholder="Department Name"
      />

      <button onClick={addDepartment}>
        Add Department
      </button>

      <ul>
        {classes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>

      <hr />

      <h2>Add Subject</h2>

      <select
        value={selectedDepartment}
        onChange={(e) =>
          setSelectedDepartment(e.target.value)
        }
      >
        <option value="">
          Select Department
        </option>

        {classes.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>

      <input
        value={subjectName}
        onChange={(e) =>
          setSubjectName(e.target.value)
        }
        placeholder="Subject Name"
      />

      <input
        value={teacherName}
        onChange={(e) =>
          setTeacherName(e.target.value)
        }
        placeholder="Teacher Name"
      />

      {teacherError && (
  <p
    style={{
      color: "red",
      marginTop: "5px"
    }}
  >
    {teacherError}
  </p>
)}

      <button onClick={addSubject}>
        Add Subject
      </button>

      <h3>Added Subjects</h3>

<ul>
  {(subjects[selectedDepartment] || []).map((sub) => (
    <li key={sub.name}>
      {sub.name} — {sub.teacher}
    </li>
  ))}
</ul>

      <hr />

      <h2>Add Time Slot</h2>

      <input
        type="time"
        value={startTime}
        onChange={(e) =>
          setStartTime(e.target.value)
        }
      />

      <input
        type="time"
        value={endTime}
        onChange={(e) =>
          setEndTime(e.target.value)
        }
      />

      <button onClick={addSlot}>
        Add Slot
      </button>

      <ul>
        {slots.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>

      <hr />

      <button
  onClick={() => {
    const timetable =
  generateWeeklyTimetable(
    classes,
    slots,
    subjects
  );

const foundConflicts =
  checkTeacherConflicts(
    timetable,
    days,
    slots,
    classes
  );

setWeeklyTable(timetable);
setConflicts(foundConflicts);
setSetupComplete(true);
  }}


>
  Generate Timetable
</button>
    </div>
  );
}

  return (
    <div
  style={{
    background: "#f5f6f8",
    minHeight: "100vh",
    width: "100%",
    margin: "0",
    padding: "30px",
    fontFamily: "Segoe UI, sans-serif"
  }}
>
      <h1 className="text-2xl font-bold mb-4 text-blue-800">COLLEGE TIMETABLE SCHEDULER</h1>
      {rebalanceMessage && (
  <p
    style={{
      color: "green",
      fontWeight: "bold",
      marginBottom: "10px"
    }}
  >
    ✅ {rebalanceMessage}
  </p>
)}
      {conflicts.length > 0 && (
  <div>
    <h3>Teacher Conflicts</h3>

    {conflicts.map((c, i) => (
      <p key={i}>
        ❌ {c}
      </p>
    ))}
  </div>
)}

      <div
  style={{
    display: "flex",
    gap: "12px",
    marginBottom: "30px"
  }}
>
        {days.map(d => (
          <button key={d} onClick={() => setSelectedDay(d)} className={`px-3 py-1 border ${d === selectedDay ? "bg-gray-200" : ""}`}>
            {d}
          </button>
        ))}
      </div>

      <div
  style={{
    display: "flex",
    gap: "12px",
    marginBottom: "30px"
  }}
>
        <button onClick={rebalanceTimetable} className="px-3 py-1 border bg-green-100">🔄 Auto Re-balance</button>
                {["class", "teacher", "monthly"].map(v => (
          <button key={v} onClick={() => setView(v)} className={`px-3 py-1 border ${view === v ? "bg-gray-200" : ""}`}>
            {v.toUpperCase()} VIEW
          </button>
        ))}
      </div>

      {view === "class" && (
        <table
 style={{
   width: "100%",
   borderCollapse: "collapse",
   background: "white"
 }}
>
          <thead>
            <tr>
              <th
 style={{
   border: "1px solid #d1d5db",
   padding: "15px",
   textAlign: "center",
   fontSize: "22px",
   fontWeight: "600"
 }}
>Time</th>
              {classes.map(c => <th key={c} className="border p-2">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {slots.map(slot => (
              <tr key={slot}>
                <td
 style={{
   border: "1px solid #d1d5db",
   padding: "15px",
   fontWeight: "600",
   fontSize: "18px"
 }}
>{slot}</td>
                {classes.map(cls => {
                  const cell =
  dayTable?.[slot]?.[cls] ||
  {
    name: "FREE",
    teacher: "—"
  };
                  return (
                    <td
  key={cls}
  style={{
    border: "1px solid #d1d5db",
    padding: "10px",
    backgroundColor:
teacherColors[cell.teacher] ||
getTeacherColor(cell.teacher)
  }}
>
                      <select
                        value={`${cell.name}|||${cell.teacher}`}
                        onChange={e => {
                          const [name, teacher] = e.target.value.split("|||");
                          const newTable = { ...weeklyTable };
                          if (hasTeacherClash(
  selectedDay,
  slot,
  teacher,
  cls
)) {

  alert(
    "Teacher conflict created. Use Auto Re-balance to fix."
  );
}
                          newTable[selectedDay][slot][cls] = { name, teacher };
                          setWeeklyTable(newTable);
                        }}
                        style={{
  width: "350px",
  padding: "8px",
  border: "1px solid #d1d5db",
  fontSize: "16px",
  background: "white"
}}
                      >
                        {(subjects[cls] || []).map((o) => (
                          <option key={o.name} value={`${o.name}|||${o.teacher}`}>{o.name} — {o.teacher}</option>
                        ))}
                        <option value="FREE|||—">FREE</option>
                      </select>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {view === "monthly" && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold mb-2">📊 Monthly Subject Hours Dashboard</h2>
          <p className="text-sm mb-4">Target per subject: <b>30 hours / month</b></p>

          {classes.map(cls => (
            <div key={cls} className="mb-6">
              <h3 className="font-bold mb-2">Class {cls}</h3>
              {Object.entries(monthlyHours[cls]).map(([sub, hrs]) => {
                return (
                  <div key={sub} className="flex items-center gap-2 mb-1">
                    <div className="w-40 text-sm">{sub}</div>
                    <div className="flex-1 bg-gray-200 h-4">
                      <div
                        className="bg-blue-500 h-4"
                        style={{ width: `${Math.min((hrs / 30) * 100, 100)}%` }}
                      />
                    </div>
                    <div className="w-32 text-sm">{hrs} / 30 hrs</div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {view === "teacher" && (
        <table
 style={{
   width: "100%",
   borderCollapse: "collapse",
   background: "white"
 }}
>
          <thead>
            <tr>
              <th
 style={{
   border: "1px solid #d1d5db",
   padding: "15px",
   textAlign: "center",
   fontSize: "22px",
   fontWeight: "600"
 }}
>Teacher</th>
              {slots.map(s => <th key={s} className="border p-2">{s}</th>)}
            </tr>
          </thead>
          <tbody>
{
  (dayTable
    ? Array.from(
        new Set(
          Object.values(dayTable).flatMap(r =>
            Object.values(r).map(c => c.teacher)
          )
        )
      )
    : []
  )
    .filter(t => t !== "—")
    .map(t => (
      <tr key={t}>
        <td
          style={{
            border: "1px solid #d1d5db",
            padding: "15px",
            fontWeight: "600",
            fontSize: "18px"
          }}
        >
          {t}
        </td>

        {slots.map(s => (
          <td key={s} className="border p-2">
            {
              Object.entries(dayTable?.[s] || {})
                .find(([, v]) => v.teacher === t)
                ?.[1]?.name || "—"
            }
          </td>
        ))}
      </tr>
    ))
}
</tbody>
        </table>
      )}
      <div
  style={{
    marginTop: "30px",
    display: "flex",
    justifyContent: "flex-start"
  }}
>
  <button
    onClick={downloadTimetable}
    style={{
      background: "#2563eb",
      color: "white",
      border: "none",
      padding: "12px 18px",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "16px",
      fontWeight: "600"
    }}
  >
    ⬇ Download Weekly Timetable
  </button>
</div>
    </div>
  );
  
} 


// npm run dev
// C:\Users\mayur\OneDrive\Coding files\Project\MLProjects\CalenderProjects