import { describe, expect, it } from "vitest";
import { badgesFor } from "@/lib/badges";

const earned = (inputs: Parameters<typeof badgesFor>[0]) => badgesFor(inputs).filter((b) => b.earned).map((b) => b.id);

describe("badgesFor", () => {
  it("gives a brand-new learner no badges", () => {
    expect(earned({ completedLessons: 0, perfectQuizzes: 0, projectsSubmitted: 0, coursesCompleted: 0 })).toEqual([]);
  });

  it("awards lesson badges at 1, 5 and 20 lessons", () => {
    expect(earned({ completedLessons: 1, perfectQuizzes: 0, projectsSubmitted: 0, coursesCompleted: 0 })).toEqual(["first-step"]);
    expect(earned({ completedLessons: 5, perfectQuizzes: 0, projectsSubmitted: 0, coursesCompleted: 0 })).toEqual(["first-step", "on-a-roll"]);
    expect(earned({ completedLessons: 20, perfectQuizzes: 0, projectsSubmitted: 0, coursesCompleted: 0 })).toContain("super-learner");
  });

  it("awards quiz, project and course badges", () => {
    expect(earned({ completedLessons: 3, perfectQuizzes: 1, projectsSubmitted: 1, coursesCompleted: 1 })).toEqual(["first-step", "quiz-whiz", "builder", "champion"]);
  });

  it("always lists every badge, earned or not, so children can see what to aim for", () => {
    expect(badgesFor({ completedLessons: 0, perfectQuizzes: 0, projectsSubmitted: 0, coursesCompleted: 0 })).toHaveLength(6);
  });
});
