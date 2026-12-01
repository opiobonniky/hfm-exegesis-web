import { sendPostRequest } from "@/services/api";
import type { AdminLabStudy, LabReadingPlan, LabReadingPlanOption, LabStudyFields, LabStudyResults } from "../types/labStudies";

async function request<T>(action: string, body: object): Promise<T> {
  const result = await sendPostRequest<T>("admin", `lab-studies/${action}`, body, { includeLanguage: false });
  if (result.returnCode !== 200 || result.returnData === undefined) {
    throw new Error(result.returnMessage || "Could not complete the Lab Studies request.");
  }
  return result.returnData;
}

export const labStudiesApi = {
  list: (filters: { query: string; status: string; pathway: string; page: number }) =>
    request<LabStudyResults>("list", filters),
  detail: (studyId: string) => request<AdminLabStudy>("detail", { studyId }),
  plans: (query: string) => request<LabReadingPlanOption[]>("reading-plans", { query }),
  plan: (planId: string) => request<LabReadingPlan | null>("reading-plans", { planId }),
  save: (body: LabStudyFields & { studyId?: string; revision?: number; publish?: boolean }) =>
    request<AdminLabStudy>("save", body),
  archive: (studyId: string, revision: number) => request<{ id: string }>("archive", { studyId, revision }),
  remove: (studyId: string, revision: number) => request<{ id: string }>("delete", { studyId, revision }),
};
