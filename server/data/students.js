import crypto from "node:crypto";

const derivePasswordHash = (password, salt) =>
  crypto.scryptSync(password, salt, 64).toString("hex");

const createStudent = ({ id, rollNumber, fullName, email, grade, course, enrolledAt, password }) => {
  const salt = crypto.randomBytes(16).toString("hex");
  return {
    id,
    rollNumber,
    fullName,
    email: email.toLowerCase(),
    grade,
    course,
    enrolledAt,
    status: "active",
    salt,
    passwordHash: derivePasswordHash(password, salt)
  };
};

const enrolledStudents = [
  createStudent({
    id: "std-1001",
    rollNumber: "SB-2026-001",
    fullName: "Ayesha Khan",
    email: "ayesha.khan@student.stembee.pk",
    grade: "Grade 5",
    course: "Scratch Basics",
    enrolledAt: "2026-01-15",
    password: "Student@123"
  }),
  createStudent({
    id: "std-1002",
    rollNumber: "SB-2026-002",
    fullName: "Ali Raza",
    email: "ali.raza@student.stembee.pk",
    grade: "Grade 6",
    course: "Python with EduBlocks",
    enrolledAt: "2026-01-20",
    password: "Student@123"
  }),
  createStudent({
    id: "std-1003",
    rollNumber: "SB-2026-003",
    fullName: "Fatima Noor",
    email: "fatima.noor@student.stembee.pk",
    grade: "Grade 7",
    course: "Advanced Scratch + AI/ML",
    enrolledAt: "2026-01-28",
    password: "Student@123"
  })
];

const nextStudentNumber = () => enrolledStudents.length + 1;
const createRollNumber = (sequence) => `SB-${new Date().getFullYear()}-${String(sequence).padStart(3, "0")}`;

export const verifyStudentCredentials = (identifier, password) => {
  const lookup = String(identifier ?? "").trim().toLowerCase();
  const student = enrolledStudents.find(
    (item) => item.email === lookup || item.rollNumber.toLowerCase() === lookup
  );
  if (!student) return null;

  const candidateHash = derivePasswordHash(password, student.salt);
  const match = crypto.timingSafeEqual(
    Buffer.from(candidateHash, "hex"),
    Buffer.from(student.passwordHash, "hex")
  );
  return match ? student : null;
};

export const getStudentById = (id) => enrolledStudents.find((item) => item.id === id) ?? null;
export const getStudentByEmail = (email) =>
  enrolledStudents.find((item) => item.email === String(email ?? "").trim().toLowerCase()) ?? null;

export const toStudentPublicRecord = (student) => ({
  id: student.id,
  rollNumber: student.rollNumber,
  fullName: student.fullName,
  email: student.email,
  grade: student.grade,
  course: student.course,
  enrolledAt: student.enrolledAt,
  status: student.status
});

export const enrollStudent = ({ fullName, email, password, grade, course }) => {
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  if (!normalizedEmail || !password || !fullName) {
    return { error: "fullName, email, and password are required", student: null };
  }

  const existing = enrolledStudents.find((item) => item.email === normalizedEmail);
  if (existing) {
    return { error: "Email already exists", student: null };
  }

  const sequence = nextStudentNumber();
  const student = createStudent({
    id: `std-${String(1000 + sequence)}`,
    rollNumber: createRollNumber(sequence),
    fullName: String(fullName).trim(),
    email: normalizedEmail,
    grade: String(grade ?? "").trim() || "Unassigned",
    course: String(course ?? "").trim() || "General Coding Track",
    enrolledAt: new Date().toISOString().slice(0, 10),
    password
  });

  enrolledStudents.push(student);
  return { error: null, student };
};

export const enrollStudentWithGoogle = ({ fullName, email }) => {
  const generatedPassword = crypto.randomBytes(24).toString("hex");
  return enrollStudent({
    fullName,
    email,
    password: generatedPassword,
    grade: "Unassigned",
    course: "General Coding Track"
  });
};
