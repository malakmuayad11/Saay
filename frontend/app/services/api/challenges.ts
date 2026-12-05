import type { ChallengeDto } from "~/types/challenges/ChallengeDto";
import { apiFetch } from "./main";

const Base_URL: string = "https://saay.runasp.net";

export async function getChallengesByGroupId(
  groupId: number,
): Promise<ChallengeDto[] | string> {
  const url: URL = new URL(`api/saay/challenges/${groupId}`, Base_URL);

  const options: RequestInit = {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  };

  const response = await apiFetch(url, options);

  if (typeof response === "string") {
    return response;
  }

  if (response.status === 404) {
    return "Group is not found";
  }

  if (!response.ok) {
    return "An error occurred. Please try again later.";
  }

  return (await response.json()) as ChallengeDto[];
}
