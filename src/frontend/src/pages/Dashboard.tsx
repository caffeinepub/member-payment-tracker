import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, DollarSign, Loader2, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useGetAllMembers,
  useGetMembersNotPaid,
  useGetPaymentsByMonthYear,
  useGetTotalCollected,
  useIsAdmin,
  useRecordPayment,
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

export default function Dashboard() {
  const now = new Date();
  const currentMonth = BigInt(now.getMonth() + 1);
  const currentYear = BigInt(now.getFullYear());

  const { data: members = [], isLoading: membersLoading } = useGetAllMembers();
  const { data: payments = [], isLoading: paymentsLoading } =
    useGetPaymentsByMonthYear(currentMonth, currentYear);
  const { data: totalCollected = BigInt(0), isLoading: totalLoading } =
    useGetTotalCollected(currentMonth, currentYear);
  const { data: unpaidMembers = [], isLoading: unpaidLoading } =
    useGetMembersNotPaid(currentMonth, currentYear);
  const { data: isAdmin } = useIsAdmin();
  const recordPayment = useRecordPayment();

  const [selectedMember, setSelectedMember] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  // Build paid member IDs set
  const paidMemberIds = new Set(payments.map((p) => p.memberId.toString()));

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number.parseFloat(amount);
    if (!selectedMember || Number.isNaN(amountNum) || amountNum <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }
    recordPayment.mutate(
      {
        memberId: BigInt(selectedMember),
        amountCents: BigInt(Math.round(amountNum * 100)),
        month: currentMonth,
        year: currentYear,
        note: note.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success("Payment recorded!");
          setSelectedMember("");
          setAmount("");
          setNote("");
        },
        onError: () => toast.error("Failed to record payment"),
      },
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {MONTHS[now.getMonth()]} {now.getFullYear()} overview
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
        >
          <Card className="shadow-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Total Collected
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                {totalLoading ? (
                  <Skeleton className="h-7 w-24" />
                ) : (
                  <span
                    className="text-2xl font-bold text-foreground"
                    data-ocid="dashboard.total_collected.card"
                  >
                    {formatCents(totalCollected)}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="shadow-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Total Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <Users className="w-5 h-5 text-emerald-600" />
                </div>
                {membersLoading ? (
                  <Skeleton className="h-7 w-12" />
                ) : (
                  <span
                    className="text-2xl font-bold text-foreground"
                    data-ocid="dashboard.total_members.card"
                  >
                    {members.length}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="shadow-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Unpaid Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                </div>
                {unpaidLoading ? (
                  <Skeleton className="h-7 w-12" />
                ) : (
                  <span
                    className="text-2xl font-bold text-foreground"
                    data-ocid="dashboard.unpaid_members.card"
                  >
                    {unpaidMembers.length}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content: Table + Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Payment Status Table */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-2"
        >
          <Card className="shadow-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">
                Member Payment Status — {MONTHS[now.getMonth()]}{" "}
                {now.getFullYear()}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {membersLoading || paymentsLoading ? (
                <div className="p-6 flex flex-col gap-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8 w-full" />
                  ))}
                </div>
              ) : members.length === 0 ? (
                <div
                  className="p-8 text-center text-muted-foreground text-sm"
                  data-ocid="dashboard.members.empty_state"
                >
                  No members yet. Add members in the Members page.
                </div>
              ) : (
                <Table data-ocid="dashboard.members.table">
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-xs font-semibold text-muted-foreground uppercase pl-6">
                        Member Name
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground uppercase">
                        Amount Paid
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground uppercase">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((member, idx) => {
                      const memberPayments = payments.filter(
                        (p) => p.memberId.toString() === member.id.toString(),
                      );
                      const totalPaid = memberPayments.reduce(
                        (sum, p) => sum + p.amountCents,
                        BigInt(0),
                      );
                      const isPaid = paidMemberIds.has(member.id.toString());
                      return (
                        <TableRow
                          key={member.id.toString()}
                          className="border-border"
                          data-ocid={`dashboard.members.row.${idx + 1}`}
                        >
                          <TableCell className="font-medium text-sm pl-6">
                            {member.name}
                          </TableCell>
                          <TableCell className="text-sm">
                            {isPaid ? formatCents(totalPaid) : "—"}
                          </TableCell>
                          <TableCell>
                            {isPaid ? (
                              <Badge className="bg-success-bg text-success border-0 font-medium text-xs">
                                Paid
                              </Badge>
                            ) : (
                              <Badge className="bg-warning-bg text-warning border-0 font-medium text-xs">
                                Pending
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Record Payment Form */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="shadow-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-foreground">
                  Record New Payment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleRecordPayment}
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase">
                      Member
                    </Label>
                    <Select
                      value={selectedMember}
                      onValueChange={setSelectedMember}
                    >
                      <SelectTrigger data-ocid="dashboard.payment.select">
                        <SelectValue placeholder="Select member" />
                      </SelectTrigger>
                      <SelectContent>
                        {members.map((m) => (
                          <SelectItem
                            key={m.id.toString()}
                            value={m.id.toString()}
                          >
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase">
                      Amount ($)
                    </Label>
                    <Input
                      data-ocid="dashboard.payment.input"
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase">
                      Note (optional)
                    </Label>
                    <Textarea
                      data-ocid="dashboard.payment.textarea"
                      placeholder="Add a note..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      className="resize-none"
                    />
                  </div>
                  <Button
                    data-ocid="dashboard.payment.submit_button"
                    type="submit"
                    disabled={recordPayment.isPending}
                    className="w-full"
                  >
                    {recordPayment.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                        Recording...
                      </>
                    ) : (
                      "Record Payment"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Unused variable fix */}
    </div>
  );
}
