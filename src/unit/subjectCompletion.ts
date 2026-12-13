type StoragePort = Pick<Storage, "getItem" | "setItem">;

export const SUBJECT_COMPLETION_PREFIX = "zhiguang_108_lab_completion_v1:";
const completed = "complete";

export function subjectCompletionKey(subject: string, lesson: string | null) {
  return SUBJECT_COMPLETION_PREFIX + subject + ":" + (lesson ?? "intro");
}

export function readSubjectCompletion(key: string, storage?: StoragePort) {
  try {
    const value = (storage ?? localStorage).getItem(key);
    if (value === null) return "new";
    if (value === completed) return "complete";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}

export function recordSubjectCompletion(key: string, storage?: StoragePort) {
  try {
    const target = storage ?? localStorage;
    const previous = readSubjectCompletion(key, target);
    if (previous === "complete") return true;
    if (previous !== "new") return false;
    target.setItem(key, completed);
    return target.getItem(key) === completed;
  } catch {
    return false;
  }
}
