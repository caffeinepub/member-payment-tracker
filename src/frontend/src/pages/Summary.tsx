import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, TrendingUp, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Member } from "../backend.d";
import {
  useGetAllMembers,
  useGetMembersNotPaid,
  useGetPaymentsByMonthYear,
  useGetTotalCollected,
} from "../hooks/useQueries";

function formatCents(cents: bigint): string {
  return `$${(Number(cents) / 100).toFixed(2)}`;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

export default function Summary() {
  const now = new Date();
  const [month, setMonth] = useState(BigInt(now.getMonth() + 1));
  const [year, setYear] = useState(BigInt(now.getFullYear()));

  const { data: members = [] } = useGetAllMembers();
  const { data: payments = [], isLoading: paymentsLoading } =
    useGetPaymentsByMonthYear(month, year);
  const { data: totalCollected = BigInt(0), isLoading: totalLoading } =
    useGetTotalCollected(month, year);
  const { data: unpaidMembers = [], isLoading: unpaidLoading } =
    useGetMembersNotPaid(month, year);

  const memberMap = new Map<string, Member>(
    members.map((m) => [m.id.toString(), m]),
  );
  const paidMembers = members.filter(
    (m) => !unpaidMembers.some((u) => u.id.toString() === m.id.toString()),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Monthly Summary
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Overview of collections and outstanding payments
          </p>
        </div>
        {/* Month/Year Picker */}
        <div className="flex gap-2">
          <Select
            value={month.toString()}
            onValueChange={(v) => setMonth(BigInt(v))}
          >
            <SelectTrigger className="w-36" data-ocid="summary.month.select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m, i) => (
                <SelectItem key={m} value={String(i + 1)}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={year.toString()}
            onValueChange={(v) => setYear(BigInt(v))}
          >
            <SelectTrigger className="w-24" data-ocid="summary.year.select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {YEARS.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Total Collected KPI */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="shadow-card border-border bg-gradient-to-br from-primary/5 to-primary/10">
          <CardContent className="flex items-center gap-5 pt-6 pb-6">
            <div className="w-14 h-14 rounded-xl bg-primary/15 flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-primary" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Total Collected
              </p>
              <p className="text-sm text-muted-foreground">
                {MONTHS[Number(month) - 1]} {year.toString()}
              </p>
              {totalLoading ? (
                <Skeleton className="h-10 w-32 mt-1" />
              ) : (
                <p
                  className="text-3xl font-bold text-foreground mt-1"
                  data-ocid="summary.total_collected.card"
                >
                  {formatCents(totalCollected)}
                </p>
              )}
            </div>
            {!totalLoading && (
              <div className="ml-auto">
                <Badge variant="outline" className="text-xs">
                  {payments.length} payment{payments.length !== 1 ? "s" : ""}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Paid Members */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="shadow-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                Paid Members ({paidMembers.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {paymentsLoading ? (
                <div className="p-6 flex flex-col gap-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : payments.length === 0 ? (
                <div
                  className="p-6 text-center text-sm text-muted-foreground"
                  data-ocid="summary.paid.empty_state"
                >
                  No payments recorded yet.
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {payments.map((payment, idx) => {
                    const member = memberMap.get(payment.memberId.toString());
                    return (
                      <li
                        key={payment.id.toString()}
                        className="flex items-center justify-between px-6 py-3"
                        data-ocid={`summary.paid.item.${idx + 1}`}
                      >
                        <div>
                          <p className="text-sm font-medium">
                            {member?.name ?? "Unknown"}
                          </p>
                          {payment.note && (
                            <p className="text-xs text-muted-foreground">
                              {payment.note}
                            </p>
                          )}
                        </div>
                        <span className="text-sm font-semibold text-success">
                          {formatCents(payment.amountCents)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Unpaid Members */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="shadow-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                <XCircle className="w-4 h-4 text-warning" />
                Unpaid Members ({unpaidMembers.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {unpaidLoading ? (
                <div className="p-6 flex flex-col gap-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : unpaidMembers.length === 0 ? (
                <div
                  className="p-6 text-center text-sm text-muted-foreground"
                  data-ocid="summary.unpaid.empty_state"
                >
                  {members.length === 0
                    ? "No members yet."
                    : "All members have paid! 🎉"}
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {unpaidMembers.map((member, idx) => (
                    <li
                      key={member.id.toString()}
                      className="flex items-center justify-between px-6 py-3"
                      data-ocid={`summary.unpaid.item.${idx + 1}`}
                    >
                      <p className="text-sm font-medium">{member.name}</p>
                      {member.contactInfo && (
                        <p className="text-xs text-muted-foreground">
                          {member.contactInfo}
                        </p>
                      )}
                      <Badge className="bg-warning-bg text-warning border-0 text-xs">
                        Pending
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
