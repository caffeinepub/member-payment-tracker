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
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Member } from "../backend.d";
import {
  useGetAllMembers,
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

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

export default function Payments() {
  const now = new Date();
  const [month, setMonth] = useState(BigInt(now.getMonth() + 1));
  const [year, setYear] = useState(BigInt(now.getFullYear()));
  const [selectedMember, setSelectedMember] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const { data: members = [], isLoading: membersLoading } = useGetAllMembers();
  const { data: payments = [], isLoading: paymentsLoading } =
    useGetPaymentsByMonthYear(month, year);
  const { data: totalCollected = BigInt(0) } = useGetTotalCollected(
    month,
    year,
  );
  const { data: isAdmin } = useIsAdmin();
  const recordPayment = useRecordPayment();

  const memberMap = new Map<string, Member>(
    members.map((m) => [m.id.toString(), m]),
  );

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
        month,
        year,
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
        <h1 className="text-2xl font-bold text-foreground">Payments</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Record and view payments by month
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Record Payment Form */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="shadow-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-foreground">
                  Record Payment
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
                      <SelectTrigger data-ocid="payments.member.select">
                        <SelectValue
                          placeholder={
                            membersLoading ? "Loading..." : "Select member"
                          }
                        />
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
                      data-ocid="payments.amount.input"
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase">
                        Month
                      </Label>
                      <Select
                        value={month.toString()}
                        onValueChange={(v) => setMonth(BigInt(v))}
                      >
                        <SelectTrigger data-ocid="payments.month.select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {MONTHS.map((m, i) => (
                            <SelectItem key={m} value={String(i + 1)}>
                              {m.slice(0, 3)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase">
                        Year
                      </Label>
                      <Select
                        value={year.toString()}
                        onValueChange={(v) => setYear(BigInt(v))}
                      >
                        <SelectTrigger data-ocid="payments.year.select">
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
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase">
                      Note (optional)
                    </Label>
                    <Textarea
                      data-ocid="payments.note.textarea"
                      placeholder="Add a note..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      className="resize-none"
                    />
                  </div>
                  <Button
                    data-ocid="payments.submit_button"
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

        {/* Payments Table */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={isAdmin ? "lg:col-span-2" : "lg:col-span-3"}
        >
          <Card className="shadow-card border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-foreground">
                  {MONTHS[Number(month) - 1]} {year.toString()} — Payments
                </CardTitle>
                <Badge variant="outline" className="text-xs">
                  Total: {formatCents(totalCollected)}
                </Badge>
              </div>
              {/* Month/Year Selector for viewing */}
              {!isAdmin && (
                <div className="flex gap-2 mt-3">
                  <Select
                    value={month.toString()}
                    onValueChange={(v) => setMonth(BigInt(v))}
                  >
                    <SelectTrigger
                      className="w-32"
                      data-ocid="payments.view_month.select"
                    >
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
                    <SelectTrigger
                      className="w-24"
                      data-ocid="payments.view_year.select"
                    >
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
              )}
            </CardHeader>
            <CardContent className="p-0">
              {paymentsLoading ? (
                <div className="p-6 flex flex-col gap-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : payments.length === 0 ? (
                <div
                  className="p-8 text-center text-muted-foreground text-sm"
                  data-ocid="payments.table.empty_state"
                >
                  No payments recorded for this month.
                </div>
              ) : (
                <Table data-ocid="payments.table">
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-xs font-semibold uppercase text-muted-foreground pl-6">
                        Member
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-muted-foreground">
                        Amount
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase text-muted-foreground">
                        Note
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment, idx) => {
                      const member = memberMap.get(payment.memberId.toString());
                      return (
                        <TableRow
                          key={payment.id.toString()}
                          className="border-border"
                          data-ocid={`payments.row.${idx + 1}`}
                        >
                          <TableCell className="font-medium text-sm pl-6">
                            {member?.name ?? "Unknown"}
                          </TableCell>
                          <TableCell className="text-sm font-semibold text-primary">
                            {formatCents(payment.amountCents)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {payment.note ?? "—"}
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
      </div>
    </div>
  );
}
