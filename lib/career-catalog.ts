import {
  CareerRecommendation,
  ProjectDifficulty,
  ProjectIdea,
  QuizQuestion,
  RoadmapWeek,
  SkillLevel,
  StudentProfile,
  TutorialItem,
} from "@/types";

export interface DegreeProgram {
  id: string;
  label: string;
  shortLabel: string;
  years: string[];
  description: string;
}

export const DEGREE_PROGRAMS: DegreeProgram[] = [
  {
    id: "diploma",
    label: "Diploma in Engineering / Polytechnic (After Class 10th)",
    shortLabel: "Diploma Engineering",
    years: ["1st Year (After 10th)", "2nd Year", "3rd Year / Final Year", "Diploma Graduate"],
    description: "3-year hands-on engineering program after Class 10th (job-ready & lateral entry)",
  },
  {
    id: "btech",
    label: "B.Tech / B.E. (Bachelor of Technology / Engineering)",
    shortLabel: "B.Tech / B.E.",
    years: ["1st Year", "2nd Year", "3rd Year", "4th Year / Final Year", "Graduate"],
    description: "4-year undergraduate engineering degree",
  },
  {
    id: "bs",
    label: "BS (Bachelor of Science in Engineering / Data Science)",
    shortLabel: "BS",
    years: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Graduate"],
    description: "3–4 year science & engineering specialization",
  },
  {
    id: "mtech",
    label: "M.Tech / M.E. / MS (Postgraduate Engineering)",
    shortLabel: "M.Tech / M.E. / MS",
    years: ["1st Year", "2nd Year / Thesis", "Postgraduate"],
    description: "2-year advanced specialization & research engineering degree",
  },
];

export interface EngineeringCourse {
  id: string;
  label: string;
  shortName: string;
  defaultInterests: string[];
  careers: string[];
}

export const ENGINEERING_COURSES: EngineeringCourse[] = [
  {
    id: "cse",
    label: "Computer Science, IT & AI (CSE / IT / AI&DS)",
    shortName: "CSE / IT / AI",
    defaultInterests: ["Artificial Intelligence", "Software Systems", "Problem Solving"],
    careers: [
      "AI/ML Engineer",
      "Full-Stack Developer",
      "Data Scientist",
      "Backend & Cloud Engineer",
      "Product & Frontend Engineer",
      "Cybersecurity & Network Engineer",
    ],
  },
  {
    id: "ece",
    label: "Electronics & Communication Engineering (ECE / ENTC)",
    shortName: "ECE",
    defaultInterests: ["Embedded Systems", "Chip Design", "IoT Hardware"],
    careers: [
      "Embedded Systems & Firmware Engineer",
      "VLSI & RTL Design Engineer",
      "IoT & Edge Systems Engineer",
      "RF & Telecom Systems Engineer",
    ],
  },
  {
    id: "eee",
    label: "Electrical & Electronics Engineering (EEE)",
    shortName: "EEE",
    defaultInterests: ["Electric Vehicles", "Power Grids", "Automation"],
    careers: [
      "Electric Vehicle (EV) & Powertrain Engineer",
      "Power Systems & Smart Grid Engineer",
      "Control Systems & Industrial Automation Engineer",
    ],
  },
  {
    id: "me",
    label: "Mechanical, Automobile & Mechatronics Engineering (ME)",
    shortName: "Mechanical",
    defaultInterests: ["Product Design", "Robotics", "Thermal & Automotive"],
    careers: [
      "CAD/CAE & Mechanical Design Engineer",
      "Robotics & Mechatronics Engineer",
      "Automotive & Thermal Systems Engineer",
      "Manufacturing & Industrial Engineer",
    ],
  },
  {
    id: "ce",
    label: "Civil & Infrastructure Engineering (CE)",
    shortName: "Civil",
    defaultInterests: ["Structural Engineering", "Smart Cities", "Construction Tech"],
    careers: [
      "Structural Design & BIM Engineer",
      "Construction Project & Planning Engineer",
      "Geotechnical & GIS Infrastructure Engineer",
    ],
  },
  {
    id: "che",
    label: "Chemical, Materials & Biotechnology Engineering (CHE / Biotech)",
    shortName: "Chemical / Biotech",
    defaultInterests: ["Process Engineering", "Clean Energy", "Computational Bio"],
    careers: [
      "Chemical Process Design Engineer",
      "Battery & Clean Energy Materials Engineer",
      "Bioinformatics & Bioprocess Engineer",
    ],
  },
  {
    id: "ae",
    label: "Aerospace & Aeronautical Engineering (AE)",
    shortName: "Aerospace",
    defaultInterests: ["Aerodynamics", "Flight Simulation", "Propulsion & Drones"],
    careers: [
      "Aerodynamics & CFD Simulation Engineer",
      "Avionics & Flight Control Engineer",
    ],
  },
];

export const CAREER_OPTIONS: string[] = ENGINEERING_COURSES.flatMap(
  (c) => c.careers
);

export const CAREER_SKILL_CATALOG: Record<string, SkillLevel[]> = {
  "AI/ML Engineer": [
    { name: "Python", level: 85 },
    { name: "Mathematics & Statistics", level: 75 },
    { name: "Data Structures & Algorithms", level: 70 },
    { name: "Machine Learning", level: 80 },
    { name: "Deep Learning & PyTorch", level: 70 },
    { name: "SQL & Data Pipelines", level: 65 },
  ],
  "Full-Stack Developer": [
    { name: "TypeScript / JavaScript", level: 85 },
    { name: "React & Next.js", level: 80 },
    { name: "Backend APIs & Node.js", level: 75 },
    { name: "SQL & Databases", level: 75 },
    { name: "System Design", level: 65 },
    { name: "Git & Deployment", level: 75 },
  ],
  "Data Scientist": [
    { name: "Python", level: 80 },
    { name: "Mathematics & Statistics", level: 85 },
    { name: "SQL & Databases", level: 80 },
    { name: "Data Visualization", level: 75 },
    { name: "Machine Learning", level: 75 },
    { name: "Experimentation & A/B Testing", level: 70 },
  ],
  "Backend & Cloud Engineer": [
    { name: "Backend APIs & Node.js", level: 85 },
    { name: "Data Structures & Algorithms", level: 75 },
    { name: "SQL & Databases", level: 85 },
    { name: "Docker & Cloud (AWS/GCP)", level: 75 },
    { name: "System Design", level: 75 },
    { name: "Linux & Networking", level: 70 },
  ],
  "Product & Frontend Engineer": [
    { name: "TypeScript / JavaScript", level: 85 },
    { name: "React & Next.js", level: 85 },
    { name: "UI/UX & Tailwind CSS", level: 80 },
    { name: "State & API Integration", level: 75 },
    { name: "Web Performance & Testing", level: 70 },
    { name: "Git & Deployment", level: 75 },
  ],
  "Cybersecurity & Network Engineer": [
    { name: "Computer Networks & TCP/IP", level: 85 },
    { name: "Linux & Shell Scripting", level: 80 },
    { name: "Web & App Security (OWASP)", level: 80 },
    { name: "Cryptography Basics", level: 70 },
    { name: "Python for Security", level: 70 },
    { name: "SIEM & Threat Analysis", level: 65 },
  ],
  "Embedded Systems & Firmware Engineer": [
    { name: "Embedded C / C++", level: 85 },
    { name: "Microcontrollers (ARM / STM32)", level: 80 },
    { name: "Digital Electronics & Logic", level: 75 },
    { name: "Communication Protocols (I2C/SPI/UART)", level: 80 },
    { name: "RTOS & Interrupt Handling", level: 70 },
    { name: "Hardware Debugging & Oscilloscope", level: 70 },
  ],
  "VLSI & RTL Design Engineer": [
    { name: "Verilog / SystemVerilog", level: 85 },
    { name: "Digital Design & FSMs", level: 85 },
    { name: "CMOS & Semiconductor Physics", level: 75 },
    { name: "Static Timing Analysis (STA)", level: 75 },
    { name: "Computer Architecture", level: 75 },
    { name: "Linux & Tcl / Python Scripting", level: 65 },
  ],
  "IoT & Edge Systems Engineer": [
    { name: "Embedded C / MicroPython", level: 80 },
    { name: "ESP32 / Arduino & Sensors", level: 80 },
    { name: "MQTT / BLE / LoRaWAN", level: 75 },
    { name: "Cloud IoT & REST APIs", level: 70 },
    { name: "Edge ML / TinyML", level: 65 },
    { name: "PCB Design Basics (KiCad)", level: 65 },
  ],
  "RF & Telecom Systems Engineer": [
    { name: "Signals & Systems / DSP", level: 85 },
    { name: "Electromagnetics & Antennas", level: 80 },
    { name: "Wireless Standards (4G/5G/OFDM)", level: 75 },
    { name: "MATLAB / Simulink", level: 80 },
    { name: "RF Simulation (HFSS / ADS)", level: 70 },
    { name: "Python & Link Budget Analysis", level: 65 },
  ],
  "Electric Vehicle (EV) & Powertrain Engineer": [
    { name: "Power Electronics (Inverters/DC-DC)", level: 85 },
    { name: "Battery Management Systems (BMS)", level: 80 },
    { name: "Electric Motors & Drives", level: 80 },
    { name: "MATLAB / Simulink Modeling", level: 80 },
    { name: "CAN Bus & Automotive Embedded", level: 70 },
    { name: "Thermal & Safety Standards", level: 65 },
  ],
  "Power Systems & Smart Grid Engineer": [
    { name: "Power System Analysis & Protection", level: 85 },
    { name: "Electrical Machines & Transformers", level: 80 },
    { name: "Renewable Integration (Solar/Wind)", level: 75 },
    { name: "ETAP / PSS/E / Simulink", level: 75 },
    { name: "Smart Grid & SCADA", level: 70 },
    { name: "High Voltage & Switchgear", level: 65 },
  ],
  "Control Systems & Industrial Automation Engineer": [
    { name: "Control Theory & PID Tuning", level: 85 },
    { name: "PLC Programming & Ladder Logic", level: 85 },
    { name: "SCADA & HMI Systems", level: 75 },
    { name: "Sensors, Actuators & Instrumentation", level: 75 },
    { name: "MATLAB / Simulink", level: 75 },
    { name: "Industrial Protocols (Modbus/OPC-UA)", level: 70 },
  ],
  "CAD/CAE & Mechanical Design Engineer": [
    { name: "3D CAD (SolidWorks / CATIA / Fusion)", level: 85 },
    { name: "Engineering Drawing & GD&T", level: 80 },
    { name: "Strength of Materials & Machine Design", level: 80 },
    { name: "FEA Simulation (ANSYS / Abaqus)", level: 75 },
    { name: "Materials & Manufacturing Processes", level: 75 },
    { name: "DFM / DFA Principles", level: 70 },
  ],
  "Robotics & Mechatronics Engineer": [
    { name: "C++ / Python for Robotics", level: 80 },
    { name: "ROS 2 (Robot Operating System)", level: 80 },
    { name: "Kinematics & Control Systems", level: 80 },
    { name: "Actuators, Sensors & Microcontrollers", level: 75 },
    { name: "Computer Vision / SLAM Basics", level: 70 },
    { name: "CAD & Mechanical Integration", level: 70 },
  ],
  "Automotive & Thermal Systems Engineer": [
    { name: "Thermodynamics & Heat Transfer", level: 85 },
    { name: "Fluid Mechanics & CFD (ANSYS Fluent)", level: 80 },
    { name: "Vehicle Dynamics & Powertrain", level: 75 },
    { name: "CAD Modeling (SolidWorks / Creo)", level: 75 },
    { name: "HVAC / Battery Thermal Management", level: 70 },
    { name: "MATLAB & Data Analysis", level: 65 },
  ],
  "Manufacturing & Industrial Engineer": [
    { name: "CNC Machining & CAM Basics", level: 80 },
    { name: "Lean Manufacturing & Six Sigma", level: 85 },
    { name: "Operations Research & Supply Chain", level: 75 },
    { name: "Quality Control & Metrology", level: 75 },
    { name: "CAD & Tooling Design", level: 70 },
    { name: "Excel / Python / SQL Analytics", level: 70 },
  ],
  "Structural Design & BIM Engineer": [
    { name: "Structural Analysis & RCC/Steel Design", level: 85 },
    { name: "AutoCAD & Revit (BIM)", level: 85 },
    { name: "STAAD.Pro / ETABS", level: 80 },
    { name: "IS Codes & Seismic Design Basics", level: 75 },
    { name: "Geotechnical & Foundation Basics", level: 70 },
    { name: "Quantity Estimation & BOQ", level: 70 },
  ],
  "Construction Project & Planning Engineer": [
    { name: "Project Scheduling (Primavera P6 / MS Project)", level: 85 },
    { name: "Estimation, Costing & Tendering", level: 80 },
    { name: "AutoCAD & Construction Drawings", level: 75 },
    { name: "Construction Materials & Site QA/QC", level: 80 },
    { name: "Contracts & Safety Management", level: 70 },
    { name: "BIM Coordination (Navisworks)", level: 65 },
  ],
  "Geotechnical & GIS Infrastructure Engineer": [
    { name: "Soil Mechanics & Foundation Engineering", level: 85 },
    { name: "GIS & Remote Sensing (QGIS / ArcGIS)", level: 80 },
    { name: "Surveying & Total Station / Drone Data", level: 75 },
    { name: "PLAXIS / Slope Stability Analysis", level: 75 },
    { name: "Hydrology & Transportation Basics", level: 70 },
    { name: "Python / AutoCAD Civil 3D", level: 65 },
  ],
  "Chemical Process Design Engineer": [
    { name: "Mass & Energy Balance", level: 85 },
    { name: "Thermodynamics & Reaction Engineering", level: 80 },
    { name: "Process Simulation (Aspen Plus / DWSIM)", level: 80 },
    { name: "Fluid Flow & Heat Exchanger Design", level: 75 },
    { name: "P&ID Reading & Process Safety (HAZOP)", level: 75 },
    { name: "Python / MATLAB for Process Data", level: 65 },
  ],
  "Battery & Clean Energy Materials Engineer": [
    { name: "Electrochemistry & Cell Chemistry", level: 85 },
    { name: "Materials Characterization (XRD/SEM)", level: 75 },
    { name: "Process Scale-up & Thermodynamics", level: 75 },
    { name: "Battery Testing & Degradation Analysis", level: 80 },
    { name: "Python / MATLAB Data Modeling", level: 70 },
    { name: "Safety & Lifecycle Assessment", level: 65 },
  ],
  "Bioinformatics & Bioprocess Engineer": [
    { name: "Python / R for Biological Data", level: 80 },
    { name: "Genomics & Sequence Analysis", level: 80 },
    { name: "Bioprocess & Fermentation Engineering", level: 75 },
    { name: "Statistics & Machine Learning", level: 75 },
    { name: "Molecular Biology & Biochemistry", level: 75 },
    { name: "Biological Databases (NCBI / PDB)", level: 70 },
  ],
  "Aerodynamics & CFD Simulation Engineer": [
    { name: "Aerodynamics & Compressible Flow", level: 85 },
    { name: "CFD Simulation (ANSYS Fluent / OpenFOAM)", level: 85 },
    { name: "CAD Geometry & Meshing", level: 80 },
    { name: "Fluid Mechanics & Thermodynamics", level: 80 },
    { name: "MATLAB / Python Post-Processing", level: 70 },
    { name: "Wind Tunnel & Validation Concepts", level: 65 },
  ],
  "Avionics & Flight Control Engineer": [
    { name: "Flight Dynamics & Control Systems", level: 85 },
    { name: "Embedded C / C++ & RTOS", level: 80 },
    { name: "MATLAB / Simulink Autopilot Design", level: 80 },
    { name: "PX4 / ArduPilot & Drone Hardware", level: 75 },
    { name: "Navigation & Sensor Fusion (IMU/GPS)", level: 75 },
    { name: "Aviation Protocols (ARINC / CAN)", level: 65 },
  ],
};

export const RAHUL_DEMO_PROFILE: Omit<StudentProfile, "id"> = {
  name: "Rahul Sharma",
  education: "B.Tech / B.E. — Computer Science, IT & AI (2nd Year)",
  interests: [
    "Artificial Intelligence",
    "Problem Solving",
    "Applied Math",
    "Building Products",
  ],
  current_skills: [
    { name: "Python", level: 55 },
    { name: "Mathematics & Statistics", level: 25 },
    { name: "Data Structures & Algorithms", level: 45 },
    { name: "Machine Learning", level: 15 },
    { name: "SQL & Data Pipelines", level: 30 },
    { name: "Deep Learning & PyTorch", level: 10 },
  ],
  target_career: "AI/ML Engineer",
  weekly_hours: 10,
  target_weeks: 12,
};

export function findCourseForStudent(
  education: string,
  targetCareer: string
): EngineeringCourse {
  const eduLower = education.toLowerCase();
  const byCourse = ENGINEERING_COURSES.find(
    (c) =>
      eduLower.includes(c.id) ||
      eduLower.includes(c.shortName.toLowerCase()) ||
      c.careers.includes(targetCareer)
  );
  return byCourse || ENGINEERING_COURSES[0];
}

export function getFallbackCareerAnalysis(profile: StudentProfile): {
  summary: string;
  recommendations: CareerRecommendation[];
} {
  const target = profile.target_career || "AI/ML Engineer";
  const course = findCourseForStudent(profile.education, target);
  const candidateCareers = Array.from(
    new Set([target, ...course.careers, "AI/ML Engineer", "Full-Stack Developer"])
  ).slice(0, 3);

  const currentMap = new Map(
    profile.current_skills.map((s) => [s.name.toLowerCase(), s.level])
  );

  const recommendations: CareerRecommendation[] = candidateCareers.map(
    (careerTitle, idx) => {
      const reqs =
        CAREER_SKILL_CATALOG[careerTitle] || CAREER_SKILL_CATALOG["AI/ML Engineer"];
      const missingSkills = reqs
        .filter((req) => (currentMap.get(req.name.toLowerCase()) ?? 0) < req.level - 15)
        .map((req) => req.name);

      return {
        title: careerTitle,
        matchScore: idx === 0 ? 86 : idx === 1 ? 79 : 73,
        whyItFits:
          idx === 0
            ? `Directly aligns with your ${profile.education} track and interest in ${
                profile.interests[0] || "engineering problem solving"
              }. Closing ${missingSkills[0] || "core technical"} gaps and shipping 2 Hard + 3 Expert projects will make your resume stand out.`
            : `A high-demand ${course.shortName} pathway building on overlapping engineering fundamentals while widening placement & internship options.`,
        requiredSkills: reqs,
        missingSkills,
        estimatedWeeks: profile.target_weeks,
      };
    }
  );

  return {
    summary: `${profile.name} (${profile.education}) is well positioned for ${target} in ${profile.target_weeks} weeks at ${profile.weekly_hours} hrs/week by progressing from Easy/Medium drills to 2 Hard + 3 Expert resume projects.`,
    recommendations,
  };
}

export function getFallbackRoadmap(profile: StudentProfile): {
  weeks: RoadmapWeek[];
  projects: ProjectIdea[];
} {
  const career = profile.target_career || "AI/ML Engineer";
  const hrs = Math.max(4, profile.weekly_hours || 10);
  const totalWeeks = Math.min(12, Math.max(4, profile.target_weeks || 12));
  const reqSkills =
    CAREER_SKILL_CATALOG[career] || CAREER_SKILL_CATALOG["AI/ML Engineer"];

  const s1 = reqSkills[0]?.name || "Core Fundamentals";
  const s2 = reqSkills[1]?.name || "Core Tooling";
  const s3 = reqSkills[2]?.name || "System Analysis";
  const s4 = reqSkills[3]?.name || "Simulation & Implementation";
  const s5 = reqSkills[4]?.name || "Design Verification";
  const s6 = reqSkills[5]?.name || "Industry Standards";

  const templates: Array<{
    theme: string;
    milestone: string;
    tasks: [string, string, string];
  }> = [
    {
      theme: `${s1} — Core Concepts & Setup`,
      milestone: `Set up primary toolchain and complete Easy-level ${s1} drills`,
      tasks: [
        `Review core principles and terminology of ${s1}`,
        `Install & configure essential software/tools for ${career}`,
        `Complete 3 Easy-level hands-on exercises in ${s1}`,
      ],
    },
    {
      theme: `Deepening ${s1} & ${s2}`,
      milestone: `Solve Medium-level exercises combining ${s1} & ${s2}`,
      tasks: [
        `Study key formulas, syntax, or design rules in ${s2}`,
        `Complete an NPTEL / MIT OCW module on ${s2}`,
        `Finish your Easy Project and document key learnings`,
      ],
    },
    {
      theme: `Applied ${s3} Foundations`,
      milestone: `Build a working mini-module demonstrating ${s3}`,
      tasks: [
        `Learn core workflows and standards for ${s3}`,
        `Replicate an industry reference problem step-by-step`,
        `Push clean documentation & outputs to portfolio`,
      ],
    },
    {
      theme: `Medium Project Sprint (${s3} + ${s4})`,
      milestone: `Ship your Medium-level project with clear benchmarks`,
      tasks: [
        `Design and build the Medium-level project using ${s3}`,
        `Integrate ${s4} analysis or testing`,
        `Write quantitative resume bullets for your Medium build`,
      ],
    },
    {
      theme: `Mastering ${s4} & Edge Cases`,
      milestone: `Pass Medium-to-Hard practice tests in ${s4}`,
      tasks: [
        `Study advanced workflows and failure modes in ${s4}`,
        `Run comparative experiments or simulations`,
        `Complete a Hard-level practice test in /practice`,
      ],
    },
    {
      theme: `Hard Project #1 — Architecture & Build`,
      milestone: `Ship Hard Project #1 ready for your ATS resume`,
      tasks: [
        `Scope and design Hard Project #1 solving a real ${career} problem`,
        `Implement end-to-end solution combining ${s2}, ${s3}, and ${s4}`,
        `Verify accuracy/performance and log resume metrics`,
      ],
    },
    {
      theme: `Hard Project #2 & ${s5} Verification`,
      milestone: `Ship Hard Project #2 validated with ${s5}`,
      tasks: [
        `Apply ${s5} optimization and verification standards`,
        `Build and stress-test Hard Project #2`,
        `Export clean diagrams/results and update ATS resume`,
      ],
    },
    {
      theme: `Industry Standards & ${s6}`,
      milestone: `Master production/code compliance (${s6})`,
      tasks: [
        `Study safety, quality, or scale standards for ${s6}`,
        `Audit Hard Projects #1 & #2 against ${s6} checklists`,
        `Pass an Expert-level practice test`,
      ],
    },
    {
      theme: `Expert Project #1 — Production System`,
      milestone: `Complete Expert Project #1 (Resume Flagship #1)`,
      tasks: [
        `Architect multi-module Expert Project #1 using ${s1}–${s5}`,
        `Benchmark performance, latency, or efficiency gains`,
        `Publish full repo/report + quantified ATS resume bullets`,
      ],
    },
    {
      theme: `Expert Project #2 — Scale & Optimization`,
      milestone: `Complete Expert Project #2 (Resume Flagship #2)`,
      tasks: [
        `Design Expert Project #2 addressing real-world constraints`,
        `Perform sensitivity/failure/load analysis`,
        `Document engineering trade-offs for technical interviews`,
      ],
    },
    {
      theme: `Expert Project #3 — Capstone & ATS Resume`,
      milestone: `Complete Expert Project #3 & pass 80%+ ATS Resume Scan`,
      tasks: [
        `Deliver Expert Project #3 integrating full ${career} workflow`,
        `Import all 2 Hard + 3 Expert projects into PATHLY ATS Resume Builder`,
        `Run ATS Scanner and close any missing keyword gaps`,
      ],
    },
    {
      theme: `Interview Prep & Applications`,
      milestone: `Complete mock technical rounds & apply with verified ATS resume`,
      tasks: [
        `Defend design decisions across your 2 Hard + 3 Expert projects`,
        `Practice 2 timed technical rounds in /practice`,
        `Apply to internships/jobs with your exported PDF resume`,
      ],
    },
  ];

  const weeks: RoadmapWeek[] = templates.slice(0, totalWeeks).map((tpl, idx) => ({
    week: idx + 1,
    theme: tpl.theme,
    milestone: tpl.milestone,
    tasks: tpl.tasks.map((title, tIdx) => ({
      id: `w${idx + 1}-t${tIdx + 1}`,
      title,
      resourceTitle:
        tIdx === 0
          ? "NPTEL / MIT OpenCourseWare Guide"
          : tIdx === 1
          ? "Official Documentation & Tutorials"
          : "Hands-On Project Lab",
      resourceUrl: "https://nptel.ac.in",
      estimatedHours: Math.max(1, Math.round(hrs / 3)),
      completed: false,
    })),
  }));

  // Progressive Ladder: 1 Easy + 1 Medium + 2 Hard + 3 Expert (5 Resume Capstones!)
  const projects: ProjectIdea[] = [
    {
      title: `${career} Starter Fundamentals Lab`,
      difficulty: "Easy",
      description: `Guided warm-up exercise applying ${s1} basics to understand core tooling and inputs/outputs.`,
      skillsUsed: [s1],
      deliverable: "Working starter file + short README",
      resumeBullets: [`Built foundational ${s1} utility following ${career} best practices.`],
      completed: false,
    },
    {
      title: `${s2} & ${s3} Applied Mini-System`,
      difficulty: "Medium",
      description: `Combine ${s2} and ${s3} to solve a realistic multi-step engineering exercise with basic validation.`,
      skillsUsed: [s1, s2, s3],
      deliverable: "Documented mini-project with test outputs",
      resumeBullets: [`Implemented ${s2} and ${s3} workflow with verified test benchmarks.`],
      completed: false,
    },
    {
      title: `Automated ${s3} & ${s4} Diagnostics Suite`,
      difficulty: "Hard",
      description: `Hard-level resume project: integrate ${s3} and ${s4} to automate analysis, error detection, and reporting.`,
      skillsUsed: [s2, s3, s4],
      deliverable: "End-to-end tool/simulation + quantitative benchmark sheet",
      resumeBullets: [
        `Engineered an automated ${s3} & ${s4} pipeline reducing manual verification effort by 40%.`,
        `Validated edge cases across 10+ test scenarios with reproducible technical documentation.`,
      ],
      completed: false,
    },
    {
      title: `Multi-Constraint ${s4} Optimization Build`,
      difficulty: "Hard",
      description: `Hard-level resume project: optimize a realistic ${career} subsystem under strict cost, speed, or safety constraints.`,
      skillsUsed: [s1, s4, s5],
      deliverable: "Before/after optimization report + working prototype",
      resumeBullets: [
        `Optimized ${s4} subsystem parameters using ${s5}, improving overall efficiency by 25%.`,
        `Documented failure modes, sensitivity checks, and compliance against ${s6}.`,
      ],
      completed: false,
    },
    {
      title: `Production-Grade ${career} End-to-End Platform`,
      difficulty: "Expert",
      description: `Expert Resume Capstone #1: full lifecycle build from ${s1} ingestion/design through ${s5} verification and live deployment.`,
      skillsUsed: [s1, s2, s3, s4, s5],
      deliverable: "Deployed/demoed system + full architecture documentation",
      resumeBullets: [
        `Architected an end-to-end ${career} solution integrating ${s1}, ${s3}, and ${s4}.`,
        `Achieved production-ready reliability verified through structured ${s5} testing.`,
      ],
      completed: false,
    },
    {
      title: `Fault-Tolerant ${s5} & ${s6} Industrial Case Study`,
      difficulty: "Expert",
      description: `Expert Resume Capstone #2: solve an industry-scale reliability, scale, or compliance challenge aligned with ${s6}.`,
      skillsUsed: [s3, s4, s5, s6],
      deliverable: "Stress-tested prototype + technical whitepaper/README",
      resumeBullets: [
        `Designed a fault-tolerant ${s5} system compliant with industry ${s6} standards.`,
        `Benchmarked under peak-load / worst-case scenarios with 99%+ validation pass rate.`,
      ],
      completed: false,
    },
    {
      title: `Flagship ${career} Innovation Capstone`,
      difficulty: "Expert",
      description: `Expert Resume Capstone #3: flagship portfolio centerpiece combining automation, analytics, and real-world deployment.`,
      skillsUsed: [s1, s2, s4, s5, s6],
      deliverable: "Complete portfolio repo + 2-minute demo video + benchmark metrics",
      resumeBullets: [
        `Led design and delivery of a flagship ${career} capstone combining ${s4} and ${s6}.`,
        `Presented measurable performance gains, clean modular architecture, and live demo.`,
      ],
      completed: false,
    },
  ];

  return { weeks, projects };
}

export function getFallbackTutorials(targetCareer: string): TutorialItem[] {
  const skills =
    CAREER_SKILL_CATALOG[targetCareer] || CAREER_SKILL_CATALOG["AI/ML Engineer"];
  const levels: ProjectDifficulty[] = ["Easy", "Medium", "Hard", "Expert"];

  return skills.slice(0, 4).map((skill, idx) => ({
    id: `tut-${idx + 1}`,
    title: `${skill.name} Essentials for ${targetCareer}`,
    skill: skill.name,
    level: levels[idx] || "Medium",
    duration: `${25 + idx * 15} min`,
    summary: `Step-by-step mastery guide covering core principles, common pitfalls, and practical workflows in ${skill.name}.`,
    keyTakeaways: [
      `Core mental models and setup checklist for ${skill.name}`,
      `How ${skill.name} connects directly to ${targetCareer} interviews`,
      `Hands-on mini drill to verify comprehension before building projects`,
    ],
    resourceUrl: "https://nptel.ac.in",
  }));
}

export function getFallbackAssessment(targetCareer: string): QuizQuestion[] {
  const lower = targetCareer.toLowerCase();

  if (
    lower.includes("cad") ||
    lower.includes("mechanical") ||
    lower.includes("thermal") ||
    lower.includes("automotive") ||
    lower.includes("manufacturing") ||
    lower.includes("aerodynamics")
  ) {
    return [
      {
        id: "q1",
        skill: "Engineering Drawing & GD&T",
        question: "In GD&T, what does a position tolerance primarily control?",
        options: [
          "Surface roughness only",
          "Location/alignment of a feature relative to datums",
          "Material hardness",
          "Heat treatment temperature",
        ],
        correctIndex: 1,
        explanation: "Position tolerance defines the permissible zone where a feature's axis or center plane may vary relative to specified datums.",
      },
      {
        id: "q2",
        skill: "Strength of Materials & Machine Design",
        question: "For ductile metals under combined stresses, which failure theory is standard in machine design?",
        options: [
          "Maximum Principal Stress Theory",
          "Distortion Energy Theory (Von Mises)",
          "Newton's Law of Cooling",
          "Bernoulli's Equation",
        ],
        correctIndex: 1,
        explanation: "Von Mises (Distortion Energy) theory predicts yielding accurately for ductile engineering alloys.",
      },
      {
        id: "q3",
        skill: "FEA Simulation (ANSYS / Abaqus)",
        question: "What happens in FEA when you refine mesh density around a sharp stress concentration?",
        options: [
          "Local stress gradient resolves more accurately (or reveals a singularity)",
          "Part mass doubles",
          "Boundary conditions reset",
          "Young's modulus increases",
        ],
        correctIndex: 0,
        explanation: "Finer meshes capture steep stress gradients accurately and expose unfilleted sharp-corner singularities.",
      },
      {
        id: "q4",
        skill: "Thermodynamics & Heat Transfer",
        question: "Which dimensionless number represents the ratio of convective to conductive heat transfer?",
        options: ["Reynolds number", "Nusselt number", "Mach number", "Weber number"],
        correctIndex: 1,
        explanation: "Nusselt number (Nu = hL/k) compares convective heat transfer across a fluid boundary to pure conduction.",
      },
      {
        id: "q5",
        skill: "DFM / DFA Principles",
        question: "Which practice best aligns with Design for Assembly (DFA)?",
        options: [
          "Using many unique fastener sizes",
          "Minimizing part count and designing self-locating features",
          "Requiring manual shimming on every unit",
          "Using tightest tolerances on non-mating faces",
        ],
        correctIndex: 1,
        explanation: "Reducing part count and adding self-locating geometry cuts assembly time, cost, and defects.",
      },
    ];
  }

  if (
    lower.includes("structural") ||
    lower.includes("construction") ||
    lower.includes("geotechnical") ||
    lower.includes("bim")
  ) {
    return [
      {
        id: "q1",
        skill: "Structural Analysis & RCC/Steel Design",
        question: "Why is minimum tension steel required in an RCC beam even if bending moment is small?",
        options: [
          "To prevent sudden brittle failure upon first concrete crack",
          "To speed up curing",
          "To eliminate formwork",
          "To reduce aggregate size",
        ],
        correctIndex: 0,
        explanation: "Minimum reinforcement guarantees ductile warning rather than abrupt fracture when concrete cracks in tension.",
      },
      {
        id: "q2",
        skill: "AutoCAD & Revit (BIM)",
        question: "What is the key benefit of Revit (BIM) over 2D CAD drafting?",
        options: [
          "It skips structural design",
          "Parametric 3D models coordinate views, quantities, and clash detection",
          "Files only export as grayscale",
          "It replaces soil testing",
        ],
        correctIndex: 1,
        explanation: "BIM links plans, schedules, BOQs, and MEP/structural clash checks dynamically in one model.",
      },
      {
        id: "q3",
        skill: "Project Scheduling (Primavera P6 / MS Project)",
        question: "In Critical Path Method (CPM), what is the Total Float of a critical path activity?",
        options: ["Negative infinity", "Zero", "50% of duration", "Equal to cost"],
        correctIndex: 1,
        explanation: "Critical path tasks have zero float; any delay directly pushes back the project completion date.",
      },
      {
        id: "q4",
        skill: "Soil Mechanics & Foundation Engineering",
        question: "Which field test is standard for estimating granular soil density and bearing capacity?",
        options: ["Slump Cone Test", "Standard Penetration Test (SPT)", "Charpy Test", "Abrasion Test"],
        correctIndex: 1,
        explanation: "SPT N-values are widely used in site investigations to assess soil stiffness and foundation design parameters.",
      },
      {
        id: "q5",
        skill: "IS Codes & Seismic Design Basics",
        question: "Why are closely spaced stirrups placed near beam-column joints in seismic detailing?",
        options: [
          "For concrete color",
          "To confine concrete core and resist high cyclic shear",
          "To save steel",
          "To replace cover blocks",
        ],
        correctIndex: 1,
        explanation: "Closely spaced closed hoops confine concrete and prevent brittle shear failure in plastic hinge zones.",
      },
    ];
  }

  if (
    lower.includes("embedded") ||
    lower.includes("vlsi") ||
    lower.includes("iot") ||
    lower.includes("rf") ||
    lower.includes("ev") ||
    lower.includes("power") ||
    lower.includes("control") ||
    lower.includes("robotics") ||
    lower.includes("avionics")
  ) {
    return [
      {
        id: "q1",
        skill: "Embedded C / C++",
        question: "Why must a flag or hardware register modified in an ISR be marked `volatile`?",
        options: [
          "To store it in ROM",
          "To stop the compiler from caching/optimizing away repeated reads",
          "To make it thread-safe",
          "To double bit width",
        ],
        correctIndex: 1,
        explanation: "`volatile` forces the compiler to read from memory every time because hardware/ISRs can alter it asynchronously.",
      },
      {
        id: "q2",
        skill: "Digital Design & FSMs",
        question: "What causes a setup time violation in a synchronous flip-flop?",
        options: [
          "Input data changes too close to or after the active clock edge",
          "Clock frequency is too slow",
          "Supply voltage is slightly high",
          "Reset is inactive",
        ],
        correctIndex: 0,
        explanation: "Data must remain stable for the required setup window prior to the sampling clock edge.",
      },
      {
        id: "q3",
        skill: "Communication Protocols (I2C/SPI/UART)",
        question: "Which serial bus uses open-drain SDA/SCL lines requiring pull-up resistors?",
        options: ["SPI", "UART", "I2C", "Ethernet"],
        correctIndex: 2,
        explanation: "I2C uses open-drain drivers that can only pull lines LOW, so pull-up resistors return lines HIGH.",
      },
      {
        id: "q4",
        skill: "Control Theory & PID Tuning",
        question: "In a PID controller, increasing Derivative (D) gain primarily:",
        options: [
          "Eliminates steady-state error",
          "Dampens overshoot by reacting to rate of error change",
          "Increases steady oscillation",
          "Removes sensor feedback",
        ],
        correctIndex: 1,
        explanation: "Derivative action adds damping proportional to error velocity, reducing overshoot.",
      },
      {
        id: "q5",
        skill: "Power Electronics / Hardware Systems",
        question: "Why is PWM used in DC-DC converters and motor drives?",
        options: [
          "To regulate average voltage/power efficiently via fast switching",
          "To convert AC directly without switches",
          "To eliminate EMI completely",
          "To measure resistance",
        ],
        correctIndex: 0,
        explanation: "Switching transistors fully ON/OFF via PWM minimizes conduction and linear heat losses.",
      },
    ];
  }

  return [
    {
      id: "q1",
      skill: "Python",
      question: "Which Python data structure gives average O(1) lookup time by key?",
      options: ["list", "tuple", "dict", "deque"],
      correctIndex: 2,
      explanation: "Python dictionaries use hash tables under the hood, providing O(1) average-case key lookup.",
    },
    {
      id: "q2",
      skill: "Mathematics & Statistics",
      question: "If a dataset is heavily right-skewed with extreme high outliers, which measure best represents the center?",
      options: ["Arithmetic Mean", "Median", "Range", "Variance"],
      correctIndex: 1,
      explanation: "The median is robust against extreme outliers, whereas the mean gets pulled toward the skewed tail.",
    },
    {
      id: "q3",
      skill: "Machine Learning",
      question: "Why do we split data into train and test sets before fitting scalers?",
      options: [
        "To slow down training",
        "To prevent data leakage from test statistics into training",
        "Because arrays cannot hold all rows",
        "To increase overfitting",
      ],
      correctIndex: 1,
      explanation: "Fitting scalers on all data leaks test distribution statistics into training, inflating validation scores.",
    },
    {
      id: "q4",
      skill: "Data Structures & Algorithms",
      question: "What is the time complexity of binary search on a sorted array of n elements?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctIndex: 1,
      explanation: "Binary search halves the search interval at each comparison, giving O(log n) complexity.",
    },
    {
      id: "q5",
      skill: targetCareer.includes("Full-Stack") ? "SQL & Databases" : "SQL & Data Pipelines",
      question: "Which SQL clause filters grouped aggregate rows after GROUP BY?",
      options: ["WHERE", "ORDER BY", "HAVING", "DISTINCT"],
      correctIndex: 2,
      explanation: "WHERE filters rows before grouping, whereas HAVING filters groups formed by GROUP BY.",
    },
  ];
}

export function getFallbackPracticeQuestions(
  targetCareer: string,
  difficulty: ProjectDifficulty
): QuizQuestion[] {
  const base = getFallbackAssessment(targetCareer);
  return base.map((q, idx) => ({
    ...q,
    id: `${difficulty.toLowerCase()}-q${idx + 1}`,
    question: `[${difficulty}] ${q.question}`,
  }));
}