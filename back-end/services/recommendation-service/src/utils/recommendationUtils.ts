import { ICourse } from "../../../../shared/models/Course";
import { IUser } from "../../../../shared/models/User";
import natural from "natural";

const TfIdf = natural.TfIdf;

export function normalizeCategory(category: string) {
  return category.replace(/-/g, " ");
}

export function buildCourseText(course: ICourse) {
  return `
    ${course.title}
    ${course.category}
    ${course.level}
    ${course.language}
    ${course.description ?? ""}
  `
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function buildUserProfileText(user: IUser) {
  return `
    ${user.major ?? ""}
    ${user.careerGoal ?? ""}
    ${user.skills?.join(" ") ?? ""}
  `
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function recommendCourses(
  userText: string,
  courses: { id: string; text: string }[],
  topK = 5
) {
  const tfidf = new TfIdf();

  tfidf.addDocument(userText);
  courses.forEach((c) => tfidf.addDocument(c.text));

  const userVector: number[] = [];
  const courseVectors: Record<string, number[]> = {};

  tfidf.listTerms(0).forEach((t) => userVector.push(t.tfidf));

  courses.forEach((course, idx) => {
    const vector: number[] = [];
    tfidf.listTerms(idx + 1).forEach((t) => vector.push(t.tfidf));
    courseVectors[course.id] = vector;
  });

  const cosine = (a: number[], b: number[]) => {
    const len = Math.min(a.length, b.length);
    let dot = 0,
      na = 0,
      nb = 0;

    for (let i = 0; i < len; i++) {
      dot += a[i] * b[i];
      na += a[i] * a[i];
      nb += b[i] * b[i];
    }

    return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
  };

  return courses
    .map((c) => ({
      courseId: c.id,
      score: cosine(userVector, courseVectors[c.id]),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
