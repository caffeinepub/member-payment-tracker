import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Member, Payment, UserProfile } from "../backend.d";
import { useActor } from "./useActor";

export function useGetAllMembers() {
  const { actor, isFetching } = useActor();
  return useQuery<Member[]>({
    queryKey: ["members"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMembers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPaymentsByMonthYear(month: bigint, year: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Payment[]>({
    queryKey: ["payments", month.toString(), year.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPaymentsByMonthYear(month, year);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTotalCollected(month: bigint, year: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["totalCollected", month.toString(), year.toString()],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getTotalCollectedMonthYear(month, year);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMembersNotPaid(month: bigint, year: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Member[]>({
    queryKey: ["membersNotPaid", month.toString(), year.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMembersNotPaid(month, year);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useAddMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      contactInfo,
    }: { name: string; contactInfo: string | null }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addMember(name, contactInfo);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}

export function useRemoveMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (memberId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.removeMember(memberId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["membersNotPaid"] });
    },
  });
}

export function useRecordPayment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      memberId,
      amountCents,
      month,
      year,
      note,
    }: {
      memberId: bigint;
      amountCents: bigint;
      month: bigint;
      year: bigint;
      note: string | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.recordPayment(memberId, amountCents, month, year, note);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "payments",
          variables.month.toString(),
          variables.year.toString(),
        ],
      });
      queryClient.invalidateQueries({
        queryKey: [
          "totalCollected",
          variables.month.toString(),
          variables.year.toString(),
        ],
      });
      queryClient.invalidateQueries({
        queryKey: [
          "membersNotPaid",
          variables.month.toString(),
          variables.year.toString(),
        ],
      });
    },
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}
