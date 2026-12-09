import type { ChallengeDto } from "~/types/challenges/ChallengeDto";
import { apiFetch } from "./main";
import type { AddChallengeDto } from "~/types/challenges/AddChallengeDto";
import type { JoinChallengeDto } from "~/types/challenges/JoinChallengeDto";
import type { ParticipantDto } from "~/types/challenges/ParticipantDto";
import type { ProgressDto } from "~/types/challenges/ProgressDto";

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

export async function addChallenge(
  addChallengeDto: AddChallengeDto,
): Promise<number | string> {
  const url: URL = new URL("api/saay/challenges", Base_URL);

  const options: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      groupId: addChallengeDto.groupId,
      title: addChallengeDto.title,
      description: addChallengeDto.description,
      startDate: addChallengeDto.startDate,
      endDate: addChallengeDto.endDate,
    }),
  };

  const response = await apiFetch(url, options);

  if (typeof response === "string") {
    return response;
  }

  if (response.status === 404) {
    return "Group not found.";
  }

  if (!response.ok) {
    return "An error occurred. Please try again later.";
  }

  return (await response.json()) as number;
}

export async function joinChallenge(
  joinChallengeDto: JoinChallengeDto,
): Promise<boolean | string> {
  const url: URL = new URL("api/saay/challenges/join", Base_URL);

  const options: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId: joinChallengeDto.userId,
      challengeId: joinChallengeDto.challengeId,
    }),
  };

  const response = await apiFetch(url, options);

  if (typeof response === "string") {
    return response;
  }

  if (response.status === 404) {
    return "Challenge not found.";
  }

  if (!response.ok) {
    return "An error occurred. Please try again later.";
  }

  return (await response.json()) as boolean;
}

export async function getParticipantsByChallengeId(
  challengeId: number,
): Promise<ParticipantDto[] | string> {
  const url: URL = new URL(
    `api/saay/challenges/participants/${challengeId}`,
    Base_URL,
  );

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
    return "Challenge is not found";
  }

  if (!response.ok) {
    return "An error occurred. Please try again later.";
  }

  return (await response.json()) as ParticipantDto[];
}

export async function markChallengeAsCompleted(
  challengeId: number,
  dayNumber: number,
): Promise<ProgressDto | string> {
  const url: URL = new URL(
    `api/saay/challenges/mark-completed/${challengeId}/${dayNumber}`,
    Base_URL,
  );

  const options: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  };

  const response = await apiFetch(url, options);

  if (typeof response === "string") {
    return response;
  }

  if (response.status === 404) {
    return "Challenge not found.";
  }

  if (!response.ok) {
    return "An error occurred. Please try again later.";
  }

  return (await response.json()) as ProgressDto;
}

export async function getChallengeProgress(
  challengeId: number,
): Promise<ProgressDto | string> {
  const url: URL = new URL(
    `api/saay/challenges/progress/${challengeId}`,
    Base_URL,
  );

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
    return "Challenge is not found";
  }

  if (!response.ok) {
    return "An error occurred. Please try again later.";
  }

  return (await response.json()) as ProgressDto;
}
