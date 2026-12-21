import { useEffect, useMemo, useState } from 'preact/hooks';
import { dateFromKey, useLocalDate } from './date';
import { generateDailyPlan } from './engine';
import { completedChallengeIds, ensureDailyPlan, storageState, temporaryDailyProgress } from '../storage/repository';

export function useDailyPlan(requestedDate?: string | null) {
  const today = useLocalDate();
  const date = requestedDate && requestedDate <= today && dateFromKey(requestedDate) ? requestedDate : today;
  const plan = useMemo(() => generateDailyPlan(date), [date]);
  const [planUnavailable, setPlanUnavailable] = useState(false);
  const state = storageState.value;
  useEffect(() => {
    let active = true;
    setPlanUnavailable(false);
    void ensureDailyPlan(plan).then(saved => { if (active) setPlanUnavailable(!saved); });
    return () => { active = false; };
  }, [plan, state]);

  const completedIds = completedChallengeIds(plan.id);
  const temporary = temporaryDailyProgress.value.some(item => item.planId === plan.id);
  return { today, plan, completedIds, temporary, unavailable: planUnavailable || state === 'unavailable', loading: state === 'loading' };
}
