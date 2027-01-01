// Badges a child earns on STEMbee Learn, worked out from their real records.
// Nothing here is stored: it is recalculated from progress, quizzes, projects
// and certificates, so it can never disagree with them.

export type Badge = { id: string; emoji: string; title: string; description: string; earned: boolean };

export type BadgeInputs = {
  completedLessons: number;
  perfectQuizzes: number;
  projectsSubmitted: number;
  coursesCompleted: number;
};

export const badgesFor = ({ completedLessons, perfectQuizzes, projectsSubmitted, coursesCompleted }: BadgeInputs): Badge[] => [
  { id: "first-step", emoji: "🐣", title: "First step", description: "Finish your first lesson", earned: completedLessons >= 1 },
  { id: "on-a-roll", emoji: "🔥", title: "On a roll", description: "Finish 5 lessons", earned: completedLessons >= 5 },
  { id: "super-learner", emoji: "🚀", title: "Super learner", description: "Finish 20 lessons", earned: completedLessons >= 20 },
  { id: "quiz-whiz", emoji: "🧠", title: "Quiz whiz", description: "Get every answer right in a quiz", earned: perfectQuizzes >= 1 },
  { id: "builder", emoji: "🛠️", title: "Builder", description: "Submit your first project", earned: projectsSubmitted >= 1 },
  { id: "champion", emoji: "🏆", title: "Course champion", description: "Complete a whole course", earned: coursesCompleted >= 1 },
];
