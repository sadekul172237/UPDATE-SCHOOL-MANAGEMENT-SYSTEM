/**
 * NCTB School Result Management System
 * Supports Pre-Primary (Play-KG), Primary (Class 1-5), Junior Secondary (Class 6-8),
 * and Secondary SSC (Class 9-10: Science, Humanities, Business Studies).
 * Implements NCTB Grading Scale, Combined Paper Pass Rules (Bangla & English),
 * Component-wise Pass Rules (CQ, MCQ, Practical), Class-wise Merit Ranking (GPA -> Total Marks),
 * Landscape Notice Board Tabulation Sheet, LocalStorage Persistence, and CSV/PDF Export.
 */

const STORAGE_KEYS = {
    SCHOOL: 'nctb_rms_school_profile_v1',
    CURRICULUM: 'nctb_rms_curriculum_v1',
    STUDENTS: 'nctb_rms_students_v1'
};

const ALL_CLASSES = [
    'Play', 'Nursery', 'KG',
    'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
    'Class 6', 'Class 7', 'Class 8',
    'Class 9', 'Class 10'
];

// Default School Profile
const DEFAULT_SCHOOL = {
    name: 'IDEAL MODEL HIGH SCHOOL',
    address: 'Chittagong, Bangladesh | Established: 1998 | NCTB Curriculum',
    logo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='46' fill='%231e3a8a'/><circle cx='50' cy='50' r='40' fill='none' stroke='%23ffffff' stroke-width='2'/><text x='50' y='63' font-size='42' text-anchor='middle' fill='white' font-family='Georgia, serif' font-weight='bold'>S</text></svg>",
    sigLeft: 'Class Teacher',
    sigMid: 'Exam Controller',
    sigRight: 'Principal / Headmaster'
};

// Build Default NCTB Curriculum
function buildDefaultCurriculum() {
    const curriculum = {};

    // 1. Pre-Primary (Play, Nursery, KG)
    ['Play', 'Nursery', 'KG'].forEach(cls => {
        curriculum[cls] = [
            { id: 'bangla', name: 'Bangla', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'english', name: 'English', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'math', name: 'Mathematics', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'gk', name: 'General Knowledge & Rhymes', group: 'Common', pairKey: '', cqMax: 50, cqPass: 17, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'drawing', name: 'Drawing & Handwork', group: 'Common', pairKey: '', cqMax: 50, cqPass: 17, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false }
        ];
    });

    // 2. Primary (Class 1 - Class 5)
    ['Class 1', 'Class 2'].forEach(cls => {
        curriculum[cls] = [
            { id: 'bangla', name: 'Bangla', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'english', name: 'English', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'math', name: 'Elementary Mathematics', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false }
        ];
    });

    ['Class 3', 'Class 4', 'Class 5'].forEach(cls => {
        curriculum[cls] = [
            { id: 'bangla', name: 'Bangla', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'english', name: 'English', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'math', name: 'Elementary Mathematics', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'science', name: 'Elementary Science', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'bgs', name: 'Bangladesh & Global Studies', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'religion', name: 'Religion & Moral Education', group: 'Common', pairKey: '', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false }
        ];
    });

    // 3. Junior Secondary (Class 6 - Class 8)
    // Rules: Bangla 1st (100) + Bangla 2nd (50) = 150 Combined; English 1st (100) + English 2nd (50) = 150 Combined;
    // Math (100), Science (100), Religion (100), BGS (100), ICT (50: Written 25 + Practical 25), Agriculture (Optional, 50: Written 25 + Practical 25)
    ['Class 6', 'Class 7', 'Class 8'].forEach(cls => {
        curriculum[cls] = [
            { id: 'bangla1', name: 'Bangla 1st Paper', group: 'Common', pairKey: 'bangla_jr', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'bangla2', name: 'Bangla 2nd Paper', group: 'Common', pairKey: 'bangla_jr', cqMax: 35, cqPass: 12, mcqMax: 15, mcqPass: 5, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'english1', name: 'English 1st Paper', group: 'Common', pairKey: 'english_jr', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'english2', name: 'English 2nd Paper', group: 'Common', pairKey: 'english_jr', cqMax: 50, cqPass: 17, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'math', name: 'Mathematics', group: 'Common', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'science', name: 'General Science', group: 'Common', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'bgs', name: 'Bangladesh & Global Studies', group: 'Common', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'religion', name: 'Religion & Moral Education', group: 'Common', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'ict', name: 'ICT (Written 25 + Practical 25)', group: 'Common', pairKey: '', cqMax: 25, cqPass: 8, mcqMax: 0, mcqPass: 0, pracMax: 25, pracPass: 8, isOptional: false },
            { id: 'agri', name: 'Agriculture Studies (Optional)', group: 'Common', pairKey: '', cqMax: 25, cqPass: 8, mcqMax: 0, mcqPass: 0, pracMax: 25, pracPass: 8, isOptional: true }
        ];
    });

    // 4. Secondary / SSC (Class 9 & Class 10)
    // Bangla 1st (100) + Bangla 2nd (100) = 200 (Combined 66 pass)
    // English 1st (100) + English 2nd (100) = 200 (Combined 66 pass)
    // General Math (CQ 70/23, MCQ 30/10), Religion (CQ 70/23, MCQ 30/10), ICT (CQ 25/8, Practical 25/8)
    // Science Group: Physics, Chemistry, Biology (CQ 50/17, MCQ 25/8, Prac 25/8), BGS (CQ 70/23, MCQ 30/10), Higher Math (Optional: CQ 50/17, MCQ 25/8, Prac 25/8)
    // Humanities Group: Civics, History, Geography (CQ 70/23, MCQ 30/10), General Science (CQ 70/23, MCQ 30/10), Agriculture (Optional: CQ 50/17, MCQ 25/8, Prac 25/8)
    // Business Studies Group: Accounting, Business Entrepreneurship, Finance & Banking (CQ 70/23, MCQ 30/10), General Science (CQ 70/23, MCQ 30/10), Agriculture (Optional)
    ['Class 9', 'Class 10'].forEach(cls => {
        curriculum[cls] = [
            // Common Subjects
            { id: 'bangla1', name: 'Bangla 1st Paper', group: 'Common', pairKey: 'bangla_ssc', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'bangla2', name: 'Bangla 2nd Paper', group: 'Common', pairKey: 'bangla_ssc', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'english1', name: 'English 1st Paper', group: 'Common', pairKey: 'english_ssc', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'english2', name: 'English 2nd Paper', group: 'Common', pairKey: 'english_ssc', cqMax: 100, cqPass: 33, mcqMax: 0, mcqPass: 0, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'gen_math', name: 'General Mathematics', group: 'Common', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'religion', name: 'Religion & Moral Education', group: 'Common', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'ict', name: 'Information & Comm. Technology (ICT)', group: 'Common', pairKey: '', cqMax: 25, cqPass: 8, mcqMax: 0, mcqPass: 0, pracMax: 25, pracPass: 8, isOptional: false },

            // Science Group Subjects
            { id: 'physics', name: 'Physics', group: 'Science', pairKey: '', cqMax: 50, cqPass: 17, mcqMax: 25, mcqPass: 8, pracMax: 25, pracPass: 8, isOptional: false },
            { id: 'chemistry', name: 'Chemistry', group: 'Science', pairKey: '', cqMax: 50, cqPass: 17, mcqMax: 25, mcqPass: 8, pracMax: 25, pracPass: 8, isOptional: false },
            { id: 'biology', name: 'Biology', group: 'Science', pairKey: '', cqMax: 50, cqPass: 17, mcqMax: 25, mcqPass: 8, pracMax: 25, pracPass: 8, isOptional: false },
            { id: 'bgs_sci', name: 'Bangladesh & Global Studies', group: 'Science', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'higher_math', name: 'Higher Mathematics (Optional)', group: 'Science', pairKey: '', cqMax: 50, cqPass: 17, mcqMax: 25, mcqPass: 8, pracMax: 25, pracPass: 8, isOptional: true },

            // Humanities Group Subjects
            { id: 'civics', name: 'Civics & Citizenship', group: 'Humanities', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'history', name: 'History of Bangladesh & World Civilization', group: 'Humanities', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'geography', name: 'Geography & Environment', group: 'Humanities', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'gen_sci_hum', name: 'General Science', group: 'Humanities', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'agri_hum', name: 'Agriculture Studies (Optional)', group: 'Humanities', pairKey: '', cqMax: 50, cqPass: 17, mcqMax: 25, mcqPass: 8, pracMax: 25, pracPass: 8, isOptional: true },

            // Business Studies Group Subjects
            { id: 'accounting', name: 'Accounting', group: 'Business Studies', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'bus_ent', name: 'Business Entrepreneurship', group: 'Business Studies', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'finance', name: 'Finance & Banking', group: 'Business Studies', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'gen_sci_bus', name: 'General Science', group: 'Business Studies', pairKey: '', cqMax: 70, cqPass: 23, mcqMax: 30, mcqPass: 10, pracMax: 0, pracPass: 0, isOptional: false },
            { id: 'agri_bus', name: 'Agriculture Studies (Optional)', group: 'Business Studies', pairKey: '', cqMax: 50, cqPass: 17, mcqMax: 25, mcqPass: 8, pracMax: 25, pracPass: 8, isOptional: true }
        ];
    });

    return curriculum;
}

// Application State
let appState = {
    school: JSON.parse(localStorage.getItem(STORAGE_KEYS.SCHOOL)) || DEFAULT_SCHOOL,
    curriculum: JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRICULUM)) || buildDefaultCurriculum(),
    students: JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS)) || [],
    selectedCurriculumClass: 'Class 9',
    selectedCurriculumGroup: 'ALL'
};

function saveState() {
    localStorage.setItem(STORAGE_KEYS.SCHOOL, JSON.stringify(appState.school));
    localStorage.setItem(STORAGE_KEYS.CURRICULUM, JSON.stringify(appState.curriculum));
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(appState.students));
}

// =========================================================================
// NCTB GRADING ENGINE & MERIT RANKING ALGORITHM
// =========================================================================

function percentageToGradePoint(pct) {
    if (pct >= 80) return { gp: 5.00, letter: 'A+' };
    if (pct >= 70) return { gp: 4.00, letter: 'A' };
    if (pct >= 60) return { gp: 3.50, letter: 'A-' };
    if (pct >= 50) return { gp: 3.00, letter: 'B' };
    if (pct >= 40) return { gp: 2.00, letter: 'C' };
    if (pct >= 33) return { gp: 1.00, letter: 'D' };
    return { gp: 0.00, letter: 'F' };
}

function gpaToLetterGrade(gpa, isFailed) {
    if (isFailed || gpa < 1.00) return 'F';
    if (gpa >= 5.00) return 'A+';
    if (gpa >= 4.00) return 'A';
    if (gpa >= 3.50) return 'A-';
    if (gpa >= 3.00) return 'B';
    if (gpa >= 2.00) return 'C';
    if (gpa >= 1.00) return 'D';
    return 'F';
}

/**
 * Evaluates a student's marks strictly following NCTB rules:
 * 1. Separate component pass checks (CQ, MCQ, Practical) for standalone subjects.
 * 2. Combined paper pass & grading for paired subjects (Bangla 1st+2nd, English 1st+2nd).
 * 3. Optional / 4th subject bonus points: (GP - 2.00) added to total GP if GP > 2.00.
 */
function evaluateStudentResult(subjectsList) {
    let totalMarksObtained = 0;
    let totalFullMarks = 0;

    // Group subjects by pairKey if present
    const pairedGroups = {};
    const evaluatedSubjects = subjectsList.map(sub => {
        const cq = Number(sub.cq) || 0;
        const mcq = Number(sub.mcq) || 0;
        const prac = Number(sub.prac) || 0;
        const subTotal = cq + mcq + prac;
        const subFull = (Number(sub.cqMax) || 0) + (Number(sub.mcqMax) || 0) + (Number(sub.pracMax) || 0);

        totalMarksObtained += subTotal;
        totalFullMarks += subFull;

        const cqFailed = sub.cqMax > 0 && cq < sub.cqPass;
        const mcqFailed = sub.mcqMax > 0 && mcq < sub.mcqPass;
        const pracFailed = sub.pracMax > 0 && prac < sub.pracPass;

        const item = {
            ...sub,
            cq, mcq, prac,
            subTotal,
            subFull,
            cqFailed,
            mcqFailed,
            pracFailed,
            gp: 0,
            letter: 'F',
            passed: true,
            isCombinedDisplay: false
        };

        if (sub.pairKey && sub.pairKey.trim() !== '') {
            const key = sub.pairKey.trim();
            if (!pairedGroups[key]) pairedGroups[key] = [];
            pairedGroups[key].push(item);
        }
        return item;
    });

    // Evaluate Combined Pairs (e.g., Bangla 1st + 2nd, English 1st + 2nd)
    const processedPairKeys = new Set();
    let compulsoryGpSum = 0;
    let compulsoryCount = 0;
    let optionalBonusGp = 0;
    let hasAnyCompulsoryFail = false;

    evaluatedSubjects.forEach(item => {
        if (item.pairKey && item.pairKey.trim() !== '') {
            const key = item.pairKey.trim();
            if (processedPairKeys.has(key)) return;
            processedPairKeys.add(key);

            const pairItems = pairedGroups[key];
            const combinedObtained = pairItems.reduce((acc, p) => acc + p.subTotal, 0);
            const combinedFull = pairItems.reduce((acc, p) => acc + p.subFull, 0);

            // In NCTB Class 9-10 (200 marks), combined pass is 66 (33%).
            // In Class 6-8 (150 marks), combined pass is 50 (33%).
            // Also check if individual components have strict pass requirements when defined
            const combinedPct = combinedFull > 0 ? (combinedObtained / combinedFull) * 100 : 0;
            const pairGrade = percentageToGradePoint(combinedPct);
            const pairPassed = combinedPct >= 33;

            pairItems.forEach((p, idx) => {
                p.gp = pairPassed ? pairGrade.gp : 0.00;
                p.letter = pairPassed ? pairGrade.letter : 'F';
                p.passed = pairPassed;
                p.combinedTotal = combinedObtained;
                p.combinedFull = combinedFull;
                p.isFirstInPair = idx === 0;
                p.pairSpan = pairItems.length;
            });

            const isOpt = pairItems[0].isOptional;
            if (isOpt) {
                if (pairPassed && pairGrade.gp > 2.00) {
                    optionalBonusGp += (pairGrade.gp - 2.00);
                }
            } else {
                compulsoryCount += 1;
                if (!pairPassed) {
                    hasAnyCompulsoryFail = true;
                } else {
                    compulsoryGpSum += pairGrade.gp;
                }
            }
        } else {
            // Standalone Subject
            const componentFailed = item.cqFailed || item.mcqFailed || item.pracFailed;
            const pct = item.subFull > 0 ? (item.subTotal / item.subFull) * 100 : 0;
            const gradeObj = componentFailed ? { gp: 0.00, letter: 'F' } : percentageToGradePoint(pct);

            item.gp = gradeObj.gp;
            item.letter = gradeObj.letter;
            item.passed = gradeObj.gp > 0;

            if (item.isOptional) {
                if (item.passed && item.gp > 2.00) {
                    optionalBonusGp += (item.gp - 2.00);
                }
            } else {
                compulsoryCount += 1;
                if (!item.passed) {
                    hasAnyCompulsoryFail = true;
                } else {
                    compulsoryGpSum += item.gp;
                }
            }
        }
    });

    let finalGpa = 0.00;
    if (!hasAnyCompulsoryFail && compulsoryCount > 0) {
        finalGpa = Math.min(5.00, (compulsoryGpSum + optionalBonusGp) / compulsoryCount);
    }

    const finalGpaRounded = Number(finalGpa.toFixed(2));
    const finalLetter = gpaToLetterGrade(finalGpaRounded, hasAnyCompulsoryFail);

    return {
        evaluatedSubjects,
        totalMarksObtained,
        totalFullMarks,
        gpa: finalGpaRounded,
        grade: finalLetter,
        passed: !hasAnyCompulsoryFail
    };
}

/**
 * Computes Class-Wise Merit Positions for all students in a specific class.
 * Priority 1: Pass status (Passed students rank before Failed students)
 * Priority 2: Higher GPA (descending)
 * Priority 3: Higher Total Marks (descending)
 * Priority 4: Lower Roll Number (ascending tie-breaker)
 */
function getRankedStudentsForClass(className) {
    const classStudents = appState.students
        .filter(s => s.className === className)
        .map(s => {
            const evalRes = evaluateStudentResult(s.subjects);
            return {
                ...s,
                evalRes
            };
        });

    classStudents.sort((a, b) => {
        // 1. Passed before failed
        if (a.evalRes.passed !== b.evalRes.passed) {
            return a.evalRes.passed ? -1 : 1;
        }
        // 2. Higher GPA first
        if (b.evalRes.gpa !== a.evalRes.gpa) {
            return b.evalRes.gpa - a.evalRes.gpa;
        }
        // 3. Higher Total Marks first
        if (b.evalRes.totalMarksObtained !== a.evalRes.totalMarksObtained) {
            return b.evalRes.totalMarksObtained - a.evalRes.totalMarksObtained;
        }
        // 4. Lower Roll Number
        return Number(a.roll) - Number(b.roll);
    });

    classStudents.forEach((stu, index) => {
        stu.meritPosition = index + 1;
        stu.meritOrdinal = getOrdinalSuffix(index + 1);
    });

    return classStudents;
}

function getOrdinalSuffix(n) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// =========================================================================
// INITIALIZATION & NAVIGATION
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
    applySchoolBranding();
    initNavigation();
    onClassOrGroupChange();
    renderCurriculumPills();
    renderCurriculumTable();
    refreshAllViews();

    // Form Listeners
    document.getElementById('studentMarksForm').addEventListener('submit', handleStudentMarksSubmit);
    document.getElementById('schoolProfileForm').addEventListener('submit', handleSchoolProfileSave);
    document.getElementById('newCurriculumSubjectForm').addEventListener('submit', handleAddNewCurriculumSubject);
});

function initNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });
}

function switchTab(tabId) {
    document.querySelectorAll('.nav-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-content').forEach(sec => {
        sec.classList.toggle('active', sec.id === tabId);
    });

    if (tabId === 'dashboard') renderDashboard();
    if (tabId === 'marksheet-view') populateMarksheetStudentDropdown();
    if (tabId === 'tabulation-view') renderTabulationSheet();
}

function applySchoolBranding() {
    document.getElementById('navSchoolName').textContent = appState.school.name;
    document.getElementById('navSchoolLogo').src = appState.school.logo;

    document.getElementById('setSchoolName').value = appState.school.name;
    document.getElementById('setSchoolAddress').value = appState.school.address;
    document.getElementById('settingsLogoPreview').src = appState.school.logo;
    document.getElementById('setSigLeft').value = appState.school.sigLeft;
    document.getElementById('setSigMid').value = appState.school.sigMid;
    document.getElementById('setSigRight').value = appState.school.sigRight;
}

function refreshAllViews() {
    renderDashboard();
    populateMarksheetStudentDropdown();
    renderTabulationSheet();
}

// =========================================================================
// MARKS ENTRY FORM & LIVE CALCULATION
// =========================================================================

function onClassOrGroupChange() {
    const cls = document.getElementById('stuClass').value;
    const groupContainer = document.getElementById('groupSelectContainer');
    const isSecondary = (cls === 'Class 9' || cls === 'Class 10');

    groupContainer.style.display = isSecondary ? 'block' : 'none';
    const grp = isSecondary ? document.getElementById('stuGroup').value : 'Common';

    // Update rule info banner
    const banner = document.getElementById('nctbRuleBanner');
    if (['Play', 'Nursery', 'KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'].includes(cls)) {
        banner.innerHTML = `<strong>NCTB Primary Level (${cls}):</strong> Standard 100/50 marks per subject. Pass mark is 33%.`;
    } else if (['Class 6', 'Class 7', 'Class 8'].includes(cls)) {
        banner.innerHTML = `<strong>NCTB Junior Secondary (${cls}):</strong> Bangla 1st (100) + 2nd (50) = 150 Combined; English 1st (100) + 2nd (50) = 150 Combined; ICT & Agriculture = 50 (Written 25 + Practical 25).`;
    } else {
        banner.innerHTML = `<strong>NCTB SSC Level (${cls} - ${grp}):</strong> Bangla 1st+2nd = 200 (Combined 66 Pass); English 1st+2nd = 200 (Combined 66 Pass); Science subjects require separate pass in CQ (17/50), MCQ (8/25), and Practical (8/25).`;
    }

    const classSubs = appState.curriculum[cls] || [];
    const filteredSubs = classSubs.filter(s => s.group === 'Common' || s.group === grp);

    renderMarksEntryRows(filteredSubs.map(s => ({
        ...s,
        cq: '',
        mcq: '',
        prac: ''
    })));
}

function renderMarksEntryRows(subjects) {
    const tbody = document.getElementById('marksEntryTableBody');
    tbody.innerHTML = '';

    subjects.forEach((sub, idx) => {
        const fullMarks = (Number(sub.cqMax) || 0) + (Number(sub.mcqMax) || 0) + (Number(sub.pracMax) || 0);
        const tr = document.createElement('tr');
        tr.dataset.subConfig = JSON.stringify({
            id: sub.id,
            name: sub.name,
            group: sub.group,
            pairKey: sub.pairKey || '',
            cqMax: Number(sub.cqMax) || 0,
            cqPass: Number(sub.cqPass) || 0,
            mcqMax: Number(sub.mcqMax) || 0,
            mcqPass: Number(sub.mcqPass) || 0,
            pracMax: Number(sub.pracMax) || 0,
            pracPass: Number(sub.pracPass) || 0,
            isOptional: Boolean(sub.isOptional)
        });

        tr.innerHTML = `
            <td>
                <input type="text" class="form-control sub-name-input" value="${sub.name}" style="min-width:175px; font-weight:600;">
                ${sub.isOptional ? '<span class="badge badge-info">Optional (4th)</span>' : ''}
            </td>
            <td>
                <input type="text" class="form-control sub-pair-input" value="${sub.pairKey || ''}" placeholder="None" style="width:95px; font-size:0.8rem;" oninput="updateLiveFormSummary()">
            </td>
            <td><strong>${fullMarks}</strong></td>
            <td>
                <input type="number" class="mark-cq" min="0" max="${sub.cqMax}" value="${sub.cq}" ${sub.cqMax === 0 ? 'disabled' : ''} oninput="updateLiveFormSummary()">
                <span class="pass-hint">Max: ${sub.cqMax} | Pass: ${sub.cqPass}</span>
            </td>
            <td>
                <input type="number" class="mark-mcq" min="0" max="${sub.mcqMax}" value="${sub.mcq}" ${sub.mcqMax === 0 ? 'disabled' : ''} oninput="updateLiveFormSummary()">
                <span class="pass-hint">Max: ${sub.mcqMax} | Pass: ${sub.mcqPass}</span>
            </td>
            <td>
                <input type="number" class="mark-prac" min="0" max="${sub.pracMax}" value="${sub.prac}" ${sub.pracMax === 0 ? 'disabled' : ''} oninput="updateLiveFormSummary()">
                <span class="pass-hint">Max: ${sub.pracMax} | Pass: ${sub.pracPass}</span>
            </td>
            <td class="row-total"><strong>0</strong></td>
            <td class="row-gp">0.00</td>
            <td class="row-grade">-</td>
            <td>
                <button type="button" class="btn btn-danger btn-sm" onclick="this.closest('tr').remove(); updateLiveFormSummary();"><i class="fas fa-times"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    updateLiveFormSummary();
}

function addCustomSubjectRowToForm() {
    const tbody = document.getElementById('marksEntryTableBody');
    const customId = 'custom_' + Date.now();
    const tr = document.createElement('tr');
    tr.dataset.subConfig = JSON.stringify({
        id: customId,
        name: 'Custom Subject',
        group: 'Common',
        pairKey: '',
        cqMax: 70,
        cqPass: 23,
        mcqMax: 30,
        mcqPass: 10,
        pracMax: 0,
        pracPass: 0,
        isOptional: false
    });

    tr.innerHTML = `
        <td>
            <input type="text" class="form-control sub-name-input" value="Additional Subject" style="min-width:175px; font-weight:600;">
        </td>
        <td>
            <input type="text" class="form-control sub-pair-input" value="" placeholder="Pair key" style="width:95px; font-size:0.8rem;" oninput="updateLiveFormSummary()">
        </td>
        <td><strong>100</strong></td>
        <td>
            <input type="number" class="mark-cq" min="0" max="100" value="0" oninput="updateLiveFormSummary()">
            <span class="pass-hint">Max: 70 | Pass: 23</span>
        </td>
        <td>
            <input type="number" class="mark-mcq" min="0" max="100" value="0" oninput="updateLiveFormSummary()">
            <span class="pass-hint">Max: 30 | Pass: 10</span>
        </td>
        <td>
            <input type="number" class="mark-prac" min="0" max="100" value="0" oninput="updateLiveFormSummary()">
            <span class="pass-hint">Max: 0 | Pass: 0</span>
        </td>
        <td class="row-total"><strong>0</strong></td>
        <td class="row-gp">0.00</td>
        <td class="row-grade">-</td>
        <td>
            <button type="button" class="btn btn-danger btn-sm" onclick="this.closest('tr').remove(); updateLiveFormSummary();"><i class="fas fa-times"></i></button>
        </td>
    `;
    tbody.appendChild(tr);
    updateLiveFormSummary();
}

function collectSubjectsFromForm() {
    const rows = document.querySelectorAll('#marksEntryTableBody tr');
    const list = [];
    rows.forEach(tr => {
        const cfg = JSON.parse(tr.dataset.subConfig);
        const nameInput = tr.querySelector('.sub-name-input');
        const pairInput = tr.querySelector('.sub-pair-input');
        const cqVal = Number(tr.querySelector('.mark-cq').value) || 0;
        const mcqVal = Number(tr.querySelector('.mark-mcq').value) || 0;
        const pracVal = Number(tr.querySelector('.mark-prac').value) || 0;

        list.push({
            ...cfg,
            name: nameInput ? nameInput.value.trim() : cfg.name,
            pairKey: pairInput ? pairInput.value.trim() : cfg.pairKey,
            cq: cqVal,
            mcq: mcqVal,
            prac: pracVal
        });
    });
    return list;
}

function updateLiveFormSummary() {
    const subjects = collectSubjectsFromForm();
    const evalRes = evaluateStudentResult(subjects);
    const rows = document.querySelectorAll('#marksEntryTableBody tr');

    evalRes.evaluatedSubjects.forEach((ev, idx) => {
        if (rows[idx]) {
            rows[idx].querySelector('.row-total').innerHTML = `<strong>${ev.subTotal}</strong>`;
            rows[idx].querySelector('.row-gp').textContent = ev.gp.toFixed(2);
            rows[idx].querySelector('.row-grade').innerHTML = `<span class="badge ${ev.passed ? 'badge-pass' : 'badge-fail'}">${ev.letter}</span>`;
        }
    });

    document.getElementById('liveTotalMarks').textContent = `${evalRes.totalMarksObtained} / ${evalRes.totalFullMarks}`;
    document.getElementById('liveGpa').textContent = evalRes.gpa.toFixed(2);
    document.getElementById('liveStatus').innerHTML = evalRes.passed
        ? `<span class="badge badge-pass">PASSED (${evalRes.grade})</span>`
        : `<span class="badge badge-fail">FAILED (F)</span>`;
}

function handleStudentMarksSubmit(e) {
    e.preventDefault();
    const internalId = document.getElementById('editStudentInternalId').value;
    const cls = document.getElementById('stuClass').value;
    const isSecondary = (cls === 'Class 9' || cls === 'Class 10');

    const studentRecord = {
        internalId: internalId || ('stu_' + Date.now()),
        name: document.getElementById('stuName').value.trim(),
        roll: document.getElementById('stuRoll').value.trim(),
        studentId: document.getElementById('stuId').value.trim(),
        className: cls,
        section: document.getElementById('stuSection').value.trim() || 'A',
        group: isSecondary ? document.getElementById('stuGroup').value : 'N/A',
        examName: document.getElementById('stuExam').value.trim() || 'Annual Examination 2026',
        session: document.getElementById('stuSession').value.trim() || '2026',
        subjects: collectSubjectsFromForm()
    };

    if (internalId) {
        const idx = appState.students.findIndex(s => s.internalId === internalId);
        if (idx !== -1) appState.students[idx] = studentRecord;
    } else {
        appState.students.push(studentRecord);
    }

    saveState();
    refreshAllViews();
    alert(`Result saved for ${studentRecord.name} (Roll: ${studentRecord.roll}). Class merit positions have been recalculated!`);

    // Automatically open the student's marksheet
    document.getElementById('msClassFilter').value = studentRecord.className;
    populateMarksheetStudentDropdown(studentRecord.internalId);
    switchTab('marksheet-view');
    resetMarksForm();
}

function resetMarksForm() {
    document.getElementById('editStudentInternalId').value = '';
    document.getElementById('stuName').value = '';
    document.getElementById('stuRoll').value = '';
    document.getElementById('stuId').value = '';
    onClassOrGroupChange();
}

function editStudentRecord(internalId) {
    const stu = appState.students.find(s => s.internalId === internalId);
    if (!stu) return;

    switchTab('marks-entry');
    document.getElementById('editStudentInternalId').value = stu.internalId;
    document.getElementById('stuName').value = stu.name;
    document.getElementById('stuRoll').value = stu.roll;
    document.getElementById('stuId').value = stu.studentId;
    document.getElementById('stuClass').value = stu.className;
    document.getElementById('stuSection').value = stu.section;
    if (stu.group && stu.group !== 'N/A') {
        document.getElementById('stuGroup').value = stu.group;
    }
    document.getElementById('stuExam').value = stu.examName;
    document.getElementById('stuSession').value = stu.session;

    const isSecondary = (stu.className === 'Class 9' || stu.className === 'Class 10');
    document.getElementById('groupSelectContainer').style.display = isSecondary ? 'block' : 'none';

    renderMarksEntryRows(stu.subjects);
}

function deleteStudentRecord(internalId) {
    if (!confirm('Are you sure you want to delete this student record?')) return;
    appState.students = appState.students.filter(s => s.internalId !== internalId);
    saveState();
    refreshAllViews();
}

// =========================================================================
// DASHBOARD & QUICK SEARCH
// =========================================================================

function renderDashboard() {
    let total = appState.students.length;
    let passed = 0;
    let gpa5 = 0;
    const classesSet = new Set();

    // Build all ranked students across classes
    const allRanked = [];
    ALL_CLASSES.forEach(cls => {
        const ranked = getRankedStudentsForClass(cls);
        ranked.forEach(r => {
            allRanked.push(r);
            classesSet.add(r.className);
            if (r.evalRes.passed) passed++;
            if (r.evalRes.passed && r.evalRes.gpa === 5.00) gpa5++;
        });
    });

    document.getElementById('statTotalStudents').textContent = total;
    document.getElementById('statPassedStudents').textContent = passed;
    document.getElementById('statGpa5Students').textContent = gpa5;
    document.getElementById('statActiveClasses').textContent = classesSet.size;

    const tbody = document.getElementById('recentStudentsTable');
    tbody.innerHTML = '';

    if (allRanked.length === 0) {
        tbody.innerHTML = `<tr><td colspan="11" style="text-align:center; padding:20px; color:#64748b;">No student records found yet. Click <strong>"Load Demo Students"</strong> or add marks in the <strong>Marks Entry</strong> tab.</td></tr>`;
        return;
    }

    allRanked.forEach(stu => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${stu.meritOrdinal}</strong></td>
            <td>${stu.roll}</td>
            <td>${stu.studentId}</td>
            <td><strong>${stu.name}</strong></td>
            <td>${stu.className}</td>
            <td>${stu.group}</td>
            <td><strong>${stu.evalRes.totalMarksObtained}</strong> / ${stu.evalRes.totalFullMarks}</td>
            <td><strong>${stu.evalRes.gpa.toFixed(2)}</strong></td>
            <td><strong>${stu.evalRes.grade}</strong></td>
            <td><span class="badge ${stu.evalRes.passed ? 'badge-pass' : 'badge-fail'}">${stu.evalRes.passed ? 'PASS' : 'FAIL'}</span></td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="viewStudentMarksheetDirectly('${stu.className}', '${stu.internalId}')"><i class="fas fa-eye"></i> Marksheet</button>
                <button class="btn btn-outline btn-sm" onclick="editStudentRecord('${stu.internalId}')"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-sm" onclick="deleteStudentRecord('${stu.internalId}')"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function quickSearchStudent() {
    const clsFilter = document.getElementById('dashSearchClass').value;
    const query = document.getElementById('dashSearchQuery').value.trim().toLowerCase();
    const container = document.getElementById('dashSearchResults');

    if (!query && !clsFilter) {
        container.innerHTML = `<p class="mt-10" style="color:#dc2626;">Please enter a Roll Number or Student Name.</p>`;
        return;
    }

    let results = [];
    ALL_CLASSES.forEach(cls => {
        if (clsFilter && cls !== clsFilter) return;
        const ranked = getRankedStudentsForClass(cls);
        ranked.forEach(stu => {
            const matchRoll = String(stu.roll).toLowerCase() === query;
            const matchName = stu.name.toLowerCase().includes(query);
            const matchId = stu.studentId.toLowerCase().includes(query);
            if (!query || matchRoll || matchName || matchId) {
                results.push(stu);
            }
        });
    });

    if (results.length === 0) {
        container.innerHTML = `<p class="mt-10" style="color:#64748b;">No matching student found.</p>`;
        return;
    }

    container.innerHTML = `
        <table class="data-table mt-15">
            <thead>
                <tr>
                    <th>Merit Position</th>
                    <th>Roll</th>
                    <th>Name</th>
                    <th>Class & Group</th>
                    <th>Total Marks</th>
                    <th>GPA</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                ${results.map(s => `
                    <tr>
                        <td><strong>${s.meritOrdinal}</strong></td>
                        <td>${s.roll}</td>
                        <td><strong>${s.name}</strong></td>
                        <td>${s.className} (${s.group})</td>
                        <td>${s.evalRes.totalMarksObtained}</td>
                        <td><strong>${s.evalRes.gpa.toFixed(2)}</strong> (${s.evalRes.grade})</td>
                        <td><button class="btn btn-success btn-sm" onclick="viewStudentMarksheetDirectly('${s.className}', '${s.internalId}')">Open Marksheet</button></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function viewStudentMarksheetDirectly(className, internalId) {
    document.getElementById('msClassFilter').value = className;
    populateMarksheetStudentDropdown(internalId);
    switchTab('marksheet-view');
}

// =========================================================================
// MARKSHEET GENERATION (SINGLE & MERIT-WISE BULK PDF)
// =========================================================================

function populateMarksheetStudentDropdown(preselectId = null) {
    const cls = document.getElementById('msClassFilter').value;
    const ranked = getRankedStudentsForClass(cls);
    const select = document.getElementById('msStudentSelect');
    select.innerHTML = '';

    if (ranked.length === 0) {
        select.innerHTML = `<option value="">No students in ${cls}</option>`;
        document.getElementById('marksheetRenderArea').innerHTML = `
            <div class="card"><div class="card-body" style="text-align:center; padding:40px;">
                <h3>No student records available for ${cls}</h3>
                <p>Please add student marks first in the Marks Entry tab.</p>
            </div></div>`;
        return;
    }

    // Sort dropdown by Roll for easy selection, while keeping true class meritPosition intact!
    const byRoll = [...ranked].sort((a, b) => Number(a.roll) - Number(b.roll));
    byRoll.forEach(stu => {
        const opt = document.createElement('option');
        opt.value = stu.internalId;
        opt.textContent = `Roll: ${stu.roll} - ${stu.name} (Merit: ${stu.meritOrdinal} | GPA: ${stu.evalRes.gpa.toFixed(2)})`;
        select.appendChild(opt);
    });

    if (preselectId && byRoll.some(s => s.internalId === preselectId)) {
        select.value = preselectId;
    }

    renderSelectedMarksheet();
}

function filterMarksheetBySearch() {
    const q = document.getElementById('msQuickRollSearch').value.trim().toLowerCase();
    const cls = document.getElementById('msClassFilter').value;
    const ranked = getRankedStudentsForClass(cls);
    if (!q) return;

    const match = ranked.find(s => String(s.roll).toLowerCase() === q || s.name.toLowerCase().includes(q));
    if (match) {
        document.getElementById('msStudentSelect').value = match.internalId;
        renderSelectedMarksheet();
    }
}

function renderSelectedMarksheet() {
    const cls = document.getElementById('msClassFilter').value;
    const selectedId = document.getElementById('msStudentSelect').value;
    const ranked = getRankedStudentsForClass(cls);
    const student = ranked.find(s => s.internalId === selectedId);

    const area = document.getElementById('marksheetRenderArea');
    if (!student) {
        area.innerHTML = '';
        return;
    }

    area.innerHTML = generateMarksheetHTML(student, ranked.length);
}

/**
 * Generates the official A4 Academic Transcript HTML for a student:
 * - Top-Left Corner: NCTB Grade Point Chart
 * - Top Center: School Logo, School Name, Address, Academic Transcript Title
 * - Student Metadata: Name, Roll, ID, Class, Section, Group, Exam, Session
 * - Subject Marks Table: CQ, MCQ, Practical, Total Mark, Combined Total (if paired), GP, Letter Grade
 * - Summary Strip: Total Marks, GPA, Letter Grade, Result Status, Class Merit Position
 * - Signatures: Class Teacher, Exam Controller, Principal
 */
function generateMarksheetHTML(student, totalClassStudents) {
    const ev = student.evalRes;
    const school = appState.school;

    const subjectRowsHTML = ev.evaluatedSubjects.map((sub, i) => {
        const cqDisplay = sub.cqMax > 0 ? `<span class="${sub.cqFailed ? 'fail-mark' : ''}">${sub.cq}</span>` : '-';
        const mcqDisplay = sub.mcqMax > 0 ? `<span class="${sub.mcqFailed ? 'fail-mark' : ''}">${sub.mcq}</span>` : '-';
        const pracDisplay = sub.pracMax > 0 ? `<span class="${sub.pracFailed ? 'fail-mark' : ''}">${sub.prac}</span>` : '-';

        let combinedCells = '';
        if (sub.pairKey && sub.pairKey.trim() !== '') {
            if (sub.isFirstInPair) {
                combinedCells = `
                    <td rowspan="${sub.pairSpan}"><strong>${sub.combinedTotal}</strong> / ${sub.combinedFull}</td>
                    <td rowspan="${sub.pairSpan}"><strong>${sub.gp.toFixed(2)}</strong></td>
                    <td rowspan="${sub.pairSpan}" class="${!sub.passed ? 'fail-mark' : ''}"><strong>${sub.letter}</strong></td>
                `;
            }
        } else {
            combinedCells = `
                <td><strong>${sub.subTotal}</strong> / ${sub.subFull}</td>
                <td><strong>${sub.gp.toFixed(2)}</strong></td>
                <td class="${!sub.passed ? 'fail-mark' : ''}"><strong>${sub.letter}</strong></td>
            `;
        }

        return `
            <tr>
                <td>${i + 1}</td>
                <td class="subject-col">${sub.name} ${sub.isOptional ? '<em>(4th Subject)</em>' : ''}</td>
                <td>${sub.subFull}</td>
                <td>${cqDisplay}</td>
                <td>${mcqDisplay}</td>
                <td>${pracDisplay}</td>
                <td><strong>${sub.subTotal}</strong></td>
                ${combinedCells}
            </tr>
        `;
    }).join('');

    return `
        <div class="marksheet-page">
            <!-- Header with Top-Left Grade Point Table & School Info -->
            <div class="ms-top-header">
                <table class="ms-grade-chart">
                    <thead>
                        <tr>
                            <th>Marks (%)</th>
                            <th>Grade</th>
                            <th>GP</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr><td>80 - 100</td><td>A+</td><td>5.00</td></tr>
                        <tr><td>70 - 79</td><td>A</td><td>4.00</td></tr>
                        <tr><td>60 - 69</td><td>A-</td><td>3.50</td></tr>
                        <tr><td>50 - 59</td><td>B</td><td>3.00</td></tr>
                        <tr><td>40 - 49</td><td>C</td><td>2.00</td></tr>
                        <tr><td>33 - 39</td><td>D</td><td>1.00</td></tr>
                        <tr><td>00 - 32</td><td>F</td><td>0.00</td></tr>
                    </tbody>
                </table>

                <div class="ms-school-header">
                    <img src="${school.logo}" alt="Logo" class="ms-school-logo">
                    <div class="ms-school-name">${school.name}</div>
                    <div class="ms-school-address">${school.address}</div>
                    <div class="ms-title-badge">ACADEMIC TRANSCRIPT / MARKSHEET</div>
                    <div class="ms-exam-subtitle">${student.examName} (Session: ${student.session})</div>
                </div>

                <!-- Spacer box to keep school header visually centered -->
                <div style="width: 140px; text-align:right; font-size:10px; color:#475569;">
                    <div><strong>Issue Date:</strong></div>
                    <div>${new Date().toLocaleDateString('en-GB')}</div>
                </div>
            </div>

            <!-- Student Details -->
            <table class="ms-student-info">
                <tr>
                    <td class="label">Student Name</td>
                    <td class="val"><strong>${student.name}</strong></td>
                    <td class="label">Class</td>
                    <td class="val">${student.className}</td>
                </tr>
                <tr>
                    <td class="label">Class Roll</td>
                    <td class="val"><strong>${student.roll}</strong></td>
                    <td class="label">Section</td>
                    <td class="val">${student.section}</td>
                </tr>
                <tr>
                    <td class="label">Student ID</td>
                    <td class="val">${student.studentId}</td>
                    <td class="label">Group</td>
                    <td class="val">${student.group}</td>
                </tr>
            </table>

            <!-- Subject-wise Marks Table -->
            <table class="ms-marks-table">
                <thead>
                    <tr>
                        <th style="width:32px;">SL</th>
                        <th class="text-left">Subject Name</th>
                        <th>Full Marks</th>
                        <th>CQ / Written</th>
                        <th>MCQ</th>
                        <th>Practical</th>
                        <th>Subject Total</th>
                        <th>Evaluated Total</th>
                        <th>GPA</th>
                        <th>Letter Grade</th>
                    </tr>
                </thead>
                <tbody>
                    ${subjectRowsHTML}
                </tbody>
            </table>

            <!-- Final Result & Class Merit Position Strip -->
            <div class="ms-summary-box">
                <div class="ms-sum-item">
                    <div class="ms-sum-label">Total Marks</div>
                    <div class="ms-sum-value">${ev.totalMarksObtained} / ${ev.totalFullMarks}</div>
                </div>
                <div class="ms-sum-item">
                    <div class="ms-sum-label">Final GPA</div>
                    <div class="ms-sum-value">${ev.gpa.toFixed(2)}</div>
                </div>
                <div class="ms-sum-item">
                    <div class="ms-sum-label">Letter Grade</div>
                    <div class="ms-sum-value ${!ev.passed ? 'fail-mark' : ''}">${ev.grade}</div>
                </div>
                <div class="ms-sum-item">
                    <div class="ms-sum-label">Result Status</div>
                    <div class="ms-sum-value ${!ev.passed ? 'fail-mark' : ''}">${ev.passed ? 'PASSED' : 'FAILED'}</div>
                </div>
                <div class="ms-sum-item">
                    <div class="ms-sum-label">Merit Position</div>
                    <div class="ms-sum-value">${student.meritOrdinal} <span style="font-size:10px; font-weight:600; color:#475569;">(of ${totalClassStudents})</span></div>
                </div>
            </div>

            <!-- Signatures -->
            <div class="ms-signatures">
                <div class="ms-sig-block">
                    <div class="ms-sig-line">${school.sigLeft}</div>
                </div>
                <div class="ms-sig-block">
                    <div class="ms-sig-line">${school.sigMid}</div>
                </div>
                <div class="ms-sig-block">
                    <div class="ms-sig-line">${school.sigRight}</div>
                </div>
            </div>

            <div class="ms-footer-note">
                Grading System complies with National Curriculum and Textbook Board (NCTB), Bangladesh. System Generated Academic Transcript.
            </div>
        </div>
    `;
}

function printSingleMarksheet() {
    window.print();
}

function downloadSingleMarksheetPDF() {
    const element = document.querySelector('#marksheetRenderArea .marksheet-page');
    if (!element) {
        alert('Please select a student first.');
        return;
    }
    const cls = document.getElementById('msClassFilter').value;
    const select = document.getElementById('msStudentSelect');
    const stuName = select.options[select.selectedIndex]?.text.split('(')[0].trim().replace(/[^a-zA-Z0-9]/g, '_') || 'Student';

    const opt = {
        margin: 4,
        filename: `Marksheet_${cls}_${stuName}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
}

/**
 * Downloads ALL students' marksheets in the selected class sorted strictly by Merit Position (1st, 2nd, 3rd...)
 */
function downloadAllClassMarksheetsPDF() {
    const cls = document.getElementById('msClassFilter').value;
    const ranked = getRankedStudentsForClass(cls); // Already sorted by Merit Position

    if (ranked.length === 0) {
        alert(`No students found in ${cls}.`);
        return;
    }

    const bulkContainer = document.createElement('div');
    bulkContainer.innerHTML = ranked.map(stu => generateMarksheetHTML(stu, ranked.length)).join('');

    const opt = {
        margin: 2,
        filename: `All_Marksheets_MeritWise_${cls.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'] }
    };

    html2pdf().set(opt).from(bulkContainer).save();
}

// =========================================================================
// LANDSCAPE TABULATION SHEET (NOTICE BOARD VIEW)
// =========================================================================

function renderTabulationSheet() {
    const cls = document.getElementById('tabClassSelect').value;
    const grpFilter = document.getElementById('tabGroupFilter').value;
    let ranked = getRankedStudentsForClass(cls);

    if (grpFilter !== 'ALL') {
        ranked = ranked.filter(s => s.group === grpFilter);
    }

    const area = document.getElementById('tabulationRenderArea');
    if (ranked.length === 0) {
        area.innerHTML = `<div style="text-align:center; padding:40px; color:#64748b;"><h3>No result records found for ${cls} (${grpFilter})</h3></div>`;
        return;
    }

    // Collect unique subject names across displayed students
    const subjectHeaders = [];
    const seenSubs = new Set();
    ranked.forEach(stu => {
        stu.evalRes.evaluatedSubjects.forEach(sub => {
            if (!seenSubs.has(sub.name)) {
                seenSubs.add(sub.name);
                subjectHeaders.push(sub.name);
            }
        });
    });

    const rowsHTML = ranked.map(stu => {
        const subMap = {};
        stu.evalRes.evaluatedSubjects.forEach(sub => {
            subMap[sub.name] = sub;
        });

        const subCells = subjectHeaders.map(h => {
            const s = subMap[h];
            if (!s) return `<td>-</td>`;
            return `<td class="${!s.passed ? 'fail-mark' : ''}">${s.subTotal} <span style="font-size:9px; color:#475569;">(${s.letter})</span></td>`;
        }).join('');

        return `
            <tr>
                <td><strong>${stu.meritOrdinal}</strong></td>
                <td><strong>${stu.roll}</strong></td>
                <td>${stu.studentId}</td>
                <td class="name-cell">${stu.name}</td>
                <td>${stu.group}</td>
                ${subCells}
                <td><strong>${stu.evalRes.totalMarksObtained}</strong></td>
                <td><strong>${stu.evalRes.gpa.toFixed(2)}</strong></td>
                <td class="${!stu.evalRes.passed ? 'fail-mark' : ''}"><strong>${stu.evalRes.grade}</strong></td>
                <td><span class="badge ${stu.evalRes.passed ? 'badge-pass' : 'badge-fail'}">${stu.evalRes.passed ? 'PASS' : 'FAIL'}</span></td>
            </tr>
        `;
    }).join('');

    area.innerHTML = `
        <div class="tabulation-sheet" id="landscapeSheetPrintable">
            <div class="tab-header">
                <h2>${appState.school.name}</h2>
                <p style="font-size:11px; color:#475569;">${appState.school.address}</p>
                <h3 style="margin-top:4px; font-size:14px;">OFFICIAL MERIT TABULATION SHEET — ${cls.toUpperCase()} (${grpFilter === 'ALL' ? 'All Groups' : grpFilter})</h3>
            </div>
            <table class="tab-table">
                <thead>
                    <tr>
                        <th>Merit Pos.</th>
                        <th>Roll</th>
                        <th>ID</th>
                        <th>Student Name</th>
                        <th>Group</th>
                        ${subjectHeaders.map(h => `<th>${h}</th>`).join('')}
                        <th>Total Marks</th>
                        <th>GPA</th>
                        <th>Grade</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHTML}
                </tbody>
            </table>
            <div class="ms-signatures" style="margin-top:35px;">
                <div class="ms-sig-block"><div class="ms-sig-line">${appState.school.sigLeft}</div></div>
                <div class="ms-sig-block"><div class="ms-sig-line">${appState.school.sigMid}</div></div>
                <div class="ms-sig-block"><div class="ms-sig-line">${appState.school.sigRight}</div></div>
            </div>
        </div>
    `;
}

function printTabulationSheet() {
    window.print();
}

function downloadTabulationLandscapePDF() {
    const element = document.getElementById('landscapeSheetPrintable');
    if (!element) {
        alert('No tabulation sheet to download.');
        return;
    }
    const cls = document.getElementById('tabClassSelect').value;
    const opt = {
        margin: 5,
        filename: `Tabulation_Sheet_NoticeBoard_${cls.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };
    html2pdf().set(opt).from(element).save();
}

// =========================================================================
// CURRICULUM & SUBJECT CONFIGURATION MANAGER
// =========================================================================

function renderCurriculumPills() {
    const container = document.getElementById('curriculumClassPills');
    container.innerHTML = ALL_CLASSES.map(cls => `
        <button class="class-pill ${cls === appState.selectedCurriculumClass ? 'active' : ''}"
                onclick="selectCurriculumClass('${cls}')">${cls}</button>
    `).join('');
}

function selectCurriculumClass(cls) {
    appState.selectedCurriculumClass = cls;
    appState.selectedCurriculumGroup = 'ALL';
    renderCurriculumPills();
    renderCurriculumTable();
}

function renderCurriculumTable() {
    const cls = appState.selectedCurriculumClass;
    document.getElementById('selectedCurriculumTitle').textContent = `${cls} — NCTB Subjects & Component Rules`;

    const groupTabs = document.getElementById('curriculumGroupTabs');
    if (cls === 'Class 9' || cls === 'Class 10') {
        groupTabs.innerHTML = ['ALL', 'Common', 'Science', 'Humanities', 'Business Studies'].map(g => `
            <button class="btn btn-sm ${appState.selectedCurriculumGroup === g ? 'btn-primary' : 'btn-outline'}"
                    onclick="appState.selectedCurriculumGroup='${g}'; renderCurriculumTable();">${g}</button>
        `).join(' ');
    } else {
        groupTabs.innerHTML = '';
    }

    let subs = appState.curriculum[cls] || [];
    if (appState.selectedCurriculumGroup !== 'ALL') {
        subs = subs.filter(s => s.group === appState.selectedCurriculumGroup);
    }

    const tbody = document.getElementById('curriculumSubjectsTable');
    tbody.innerHTML = subs.map((s, idx) => {
        const full = (Number(s.cqMax) || 0) + (Number(s.mcqMax) || 0) + (Number(s.pracMax) || 0);
        return `
            <tr>
                <td><strong>${s.name}</strong></td>
                <td>${s.group}</td>
                <td>${s.pairKey ? `<span class="badge badge-info">${s.pairKey}</span>` : '-'}</td>
                <td><strong>${full}</strong></td>
                <td>${s.cqMax} (Pass: ${s.cqPass})</td>
                <td>${s.mcqMax} (Pass: ${s.mcqPass})</td>
                <td>${s.pracMax} (Pass: ${s.pracPass})</td>
                <td>${s.isOptional ? 'Yes (4th Sub)' : 'No'}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="removeSubjectFromCurriculum('${s.id}')"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
    }).join('');
}

function openAddSubjectModal() {
    const cls = appState.selectedCurriculumClass;
    const isSec = (cls === 'Class 9' || cls === 'Class 10');
    document.getElementById('newSubGroupWrapper').style.display = isSec ? 'block' : 'none';
    document.getElementById('addSubjectModal').classList.add('open');
}

function closeAddSubjectModal() {
    document.getElementById('addSubjectModal').classList.remove('open');
}

function handleAddNewCurriculumSubject(e) {
    e.preventDefault();
    const cls = appState.selectedCurriculumClass;
    const isSec = (cls === 'Class 9' || cls === 'Class 10');

    const newSub = {
        id: 'sub_' + Date.now(),
        name: document.getElementById('newSubName').value.trim(),
        group: isSec ? document.getElementById('newSubGroup').value : 'Common',
        pairKey: document.getElementById('newSubPairKey').value.trim(),
        cqMax: Number(document.getElementById('newSubCqMax').value) || 0,
        cqPass: Number(document.getElementById('newSubCqPass').value) || 0,
        mcqMax: Number(document.getElementById('newSubMcqMax').value) || 0,
        mcqPass: Number(document.getElementById('newSubMcqPass').value) || 0,
        pracMax: Number(document.getElementById('newSubPracMax').value) || 0,
        pracPass: Number(document.getElementById('newSubPracPass').value) || 0,
        isOptional: document.getElementById('newSubIsOptional').checked
    };

    if (!appState.curriculum[cls]) appState.curriculum[cls] = [];
    appState.curriculum[cls].push(newSub);
    saveState();
    closeAddSubjectModal();
    renderCurriculumTable();
    onClassOrGroupChange();
    e.target.reset();
}

function removeSubjectFromCurriculum(subId) {
    const cls = appState.selectedCurriculumClass;
    appState.curriculum[cls] = appState.curriculum[cls].filter(s => s.id !== subId);
    saveState();
    renderCurriculumTable();
    onClassOrGroupChange();
}

function resetClassCurriculumToDefault() {
    const cls = appState.selectedCurriculumClass;
    const def = buildDefaultCurriculum();
    appState.curriculum[cls] = def[cls];
    saveState();
    renderCurriculumTable();
    onClassOrGroupChange();
}

// =========================================================================
// SCHOOL SETTINGS, LOGO UPLOAD & CSV/JSON BACKUP
// =========================================================================

function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        appState.school.logo = e.target.result;
        document.getElementById('settingsLogoPreview').src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function handleSchoolProfileSave(e) {
    e.preventDefault();
    appState.school.name = document.getElementById('setSchoolName').value.trim() || DEFAULT_SCHOOL.name;
    appState.school.address = document.getElementById('setSchoolAddress').value.trim();
    appState.school.sigLeft = document.getElementById('setSigLeft').value.trim() || 'Class Teacher';
    appState.school.sigMid = document.getElementById('setSigMid').value.trim() || 'Exam Controller';
    appState.school.sigRight = document.getElementById('setSigRight').value.trim() || 'Principal / Headmaster';

    saveState();
    applySchoolBranding();
    refreshAllViews();
    alert('School branding and signature settings saved successfully!');
}

function exportAllDataCSV() {
    if (appState.students.length === 0) {
        alert('No student records available to export.');
        return;
    }

    const headers = ['Merit_Position', 'Class', 'Group', 'Section', 'Roll', 'Student_ID', 'Student_Name', 'Total_Marks', 'Full_Marks', 'GPA', 'Letter_Grade', 'Status', 'Subject_Breakdown'];
    const csvRows = [headers.join(',')];

    ALL_CLASSES.forEach(cls => {
        const ranked = getRankedStudentsForClass(cls);
        ranked.forEach(stu => {
            const breakdown = stu.evalRes.evaluatedSubjects
                .map(s => `${s.name}:${s.subTotal}(${s.letter})`)
                .join(' | ');

            const row = [
                stu.meritPosition,
                `"${stu.className}"`,
                `"${stu.group}"`,
                `"${stu.section}"`,
                stu.roll,
                `"${stu.studentId}"`,
                `"${stu.name.replace(/"/g, '""')}"`,
                stu.evalRes.totalMarksObtained,
                stu.evalRes.totalFullMarks,
                stu.evalRes.gpa.toFixed(2),
                stu.evalRes.grade,
                stu.evalRes.passed ? 'PASS' : 'FAIL',
                `"${breakdown}"`
            ];
            csvRows.push(row.join(','));
        });
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `School_Results_Backup_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function exportFullJSONBackup() {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NCTB_School_System_Full_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importFullJSONBackup(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const parsed = JSON.parse(e.target.result);
            if (parsed.school && parsed.curriculum && Array.isArray(parsed.students)) {
                appState.school = parsed.school;
                appState.curriculum = parsed.curriculum;
                appState.students = parsed.students;
                saveState();
                applySchoolBranding();
                refreshAllViews();
                alert('Backup restored successfully!');
            } else {
                alert('Invalid backup file format.');
            }
        } catch (err) {
            alert('Error reading JSON backup file.');
        }
    };
    reader.readAsText(file);
}

function clearAllSystemData() {
    if (!confirm('WARNING: This will erase all stored students and reset settings. Are you sure?')) return;
    localStorage.removeItem(STORAGE_KEYS.STUDENTS);
    localStorage.removeItem(STORAGE_KEYS.CURRICULUM);
    localStorage.removeItem(STORAGE_KEYS.SCHOOL);
    appState.school = DEFAULT_SCHOOL;
    appState.curriculum = buildDefaultCurriculum();
    appState.students = [];
    saveState();
    applySchoolBranding();
    refreshAllViews();
    alert('All data cleared and reset to factory defaults.');
}

// =========================================================================
// DEMO SAMPLE DATA GENERATOR (CLASS 9 & CLASS 8)
// =========================================================================

function loadSampleData() {
    const defCurr = buildDefaultCurriculum();

    function makeSubMarks(cls, group, factor) {
        return defCurr[cls]
            .filter(s => s.group === 'Common' || s.group === group)
            .map(s => ({
                ...s,
                cq: s.cqMax > 0 ? Math.min(s.cqMax, Math.round(s.cqMax * factor)) : 0,
                mcq: s.mcqMax > 0 ? Math.min(s.mcqMax, Math.round(s.mcqMax * factor)) : 0,
                prac: s.pracMax > 0 ? Math.min(s.pracMax, Math.round(s.pracMax * factor)) : 0
            }));
    }

    const demoStudents = [
        {
            internalId: 'demo_1',
            name: 'Nusrat Jahan Mim',
            roll: '2',
            studentId: 'STU-2026-102',
            className: 'Class 9',
            section: 'A',
            group: 'Science',
            examName: 'Annual Examination 2026',
            session: '2026',
            subjects: makeSubMarks('Class 9', 'Science', 0.88)
        },
        {
            internalId: 'demo_2',
            name: 'Tahmid Hasan Rafi',
            roll: '1',
            studentId: 'STU-2026-101',
            className: 'Class 9',
            section: 'A',
            group: 'Science',
            examName: 'Annual Examination 2026',
            session: '2026',
            subjects: makeSubMarks('Class 9', 'Science', 0.83)
        },
        {
            internalId: 'demo_3',
            name: 'Sadia Afrin',
            roll: '3',
            studentId: 'STU-2026-103',
            className: 'Class 9',
            section: 'B',
            group: 'Business Studies',
            examName: 'Annual Examination 2026',
            session: '2026',
            subjects: makeSubMarks('Class 9', 'Business Studies', 0.76)
        },
        {
            internalId: 'demo_4',
            name: 'Farhan Sadik',
            roll: '4',
            studentId: 'STU-2026-104',
            className: 'Class 9',
            section: 'C',
            group: 'Humanities',
            examName: 'Annual Examination 2026',
            session: '2026',
            subjects: makeSubMarks('Class 9', 'Humanities', 0.68)
        },
        {
            internalId: 'demo_5',
            name: 'Ayman Rahman',
            roll: '1',
            studentId: 'STU-2026-801',
            className: 'Class 8',
            section: 'A',
            group: 'N/A',
            examName: 'Annual Examination 2026',
            session: '2026',
            subjects: makeSubMarks('Class 8', 'Common', 0.85)
        }
    ];

    appState.students = demoStudents;
    saveState();
    refreshAllViews();
    alert('5 Demo Students loaded! Notice how Roll 2 (Nusrat Jahan Mim) ranks 1st in Class 9 based on higher GPA & Total Marks.');
}
