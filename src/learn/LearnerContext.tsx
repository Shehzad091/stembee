import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { fetchLearners, type Learner } from "@/lib/learn";

type LearnerContextValue = {
  learners: Learner[];
  loading: boolean;
  /** The child currently learning, or null until one is chosen. */
  current: Learner | null;
  choose: (learnerId: string | null) => void;
};

const LearnerContext = createContext<LearnerContextValue | undefined>(undefined);

const storageKey = (userId: string) => `stembee-learner:${userId}`;
const readChoice = (userId: string) => {
  try {
    return window.localStorage.getItem(storageKey(userId));
  } catch {
    return null;
  }
};

/** Remembers which child is learning on this device, per signed-in account. */
export const LearnerProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { data: learners = [], isLoading } = useQuery({
    queryKey: ["learn", "learners", userId],
    queryFn: () => fetchLearners(userId!),
    enabled: Boolean(userId),
  });
  const [chosenId, setChosenId] = useState<string | null>(null);

  useEffect(() => {
    setChosenId(userId ? readChoice(userId) : null);
  }, [userId]);

  const choose = useCallback(
    (learnerId: string | null) => {
      setChosenId(learnerId);
      if (!userId) return;
      try {
        if (learnerId) window.localStorage.setItem(storageKey(userId), learnerId);
        else window.localStorage.removeItem(storageKey(userId));
      } catch {
        // Not remembered on this device; still works for this visit.
      }
    },
    [userId],
  );

  // A student signed in with their own login is always themselves.
  const self = learners.find((learner) => learner.isSelf) ?? null;
  const current = self && learners.length === 1 ? self : learners.find((learner) => learner.id === chosenId) ?? null;

  return (
    <LearnerContext.Provider value={{ learners, loading: Boolean(userId) && isLoading, current, choose }}>
      {children}
    </LearnerContext.Provider>
  );
};

export const useLearner = () => {
  const value = useContext(LearnerContext);
  if (!value) throw new Error("useLearner must be used inside LearnerProvider");
  return value;
};
