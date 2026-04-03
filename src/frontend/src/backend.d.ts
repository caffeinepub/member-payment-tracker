import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type MemberId = bigint;
export interface Member {
    id: MemberId;
    contactInfo?: string;
    name: string;
}
export interface Payment {
    id: PaymentId;
    memberId: MemberId;
    month: bigint;
    note?: string;
    year: bigint;
    amountCents: bigint;
}
export type PaymentId = bigint;
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMember(name: string, contactInfo: string | null): Promise<MemberId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllMembers(): Promise<Array<Member>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMemberPaymentHistory(memberId: MemberId): Promise<Array<Payment>>;
    getMembersNotPaid(month: bigint, year: bigint): Promise<Array<Member>>;
    getPaymentsByMonthYear(month: bigint, year: bigint): Promise<Array<Payment>>;
    getTotalCollectedMonthYear(month: bigint, year: bigint): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    recordPayment(memberId: MemberId, amountCents: bigint, month: bigint, year: bigint, note: string | null): Promise<PaymentId>;
    removeMember(memberId: MemberId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
