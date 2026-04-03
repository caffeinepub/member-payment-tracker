import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Trash2, UserPlus, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddMember,
  useGetAllMembers,
  useIsAdmin,
  useRemoveMember,
} from "../hooks/useQueries";

export default function Members() {
  const { data: members = [], isLoading } = useGetAllMembers();
  const { data: isAdmin } = useIsAdmin();
  const addMember = useAddMember();
  const removeMember = useRemoveMember();

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addMember.mutate(
      { name: name.trim(), contactInfo: contact.trim() || null },
      {
        onSuccess: () => {
          toast.success(`${name} added successfully`);
          setName("");
          setContact("");
        },
        onError: () => toast.error("Failed to add member"),
      },
    );
  };

  const handleRemove = (memberId: bigint, memberName: string) => {
    removeMember.mutate(memberId, {
      onSuccess: () => toast.success(`${memberName} removed`),
      onError: () => toast.error("Failed to remove member"),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Members</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your organisation's members
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Members List */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2"
        >
          <Card className="shadow-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Users className="w-4 h-4" />
                All Members ({members.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-6 flex flex-col gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : members.length === 0 ? (
                <div
                  className="p-8 text-center text-muted-foreground text-sm"
                  data-ocid="members.list.empty_state"
                >
                  No members yet. Add your first member using the form.
                </div>
              ) : (
                <ul className="divide-y divide-border" data-ocid="members.list">
                  {members.map((member, idx) => (
                    <li
                      key={member.id.toString()}
                      className="flex items-center justify-between px-6 py-4"
                      data-ocid={`members.item.${idx + 1}`}
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {member.name}
                        </p>
                        {member.contactInfo && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {member.contactInfo}
                          </p>
                        )}
                      </div>
                      {isAdmin && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:text-destructive"
                              data-ocid={`members.delete_button.${idx + 1}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent data-ocid="members.dialog">
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Remove member?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to remove{" "}
                                <strong>{member.name}</strong>? This action
                                cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel data-ocid="members.cancel_button">
                                Cancel
                              </AlertDialogCancel>
                              <AlertDialogAction
                                data-ocid="members.confirm_button"
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() =>
                                  handleRemove(member.id, member.name)
                                }
                              >
                                Remove
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Add Member Form */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="shadow-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Add New Member
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAdd} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase">
                      Full Name *
                    </Label>
                    <Input
                      data-ocid="members.name.input"
                      placeholder="e.g. Jane Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase">
                      Contact (optional)
                    </Label>
                    <Input
                      data-ocid="members.contact.input"
                      placeholder="Phone or email"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                    />
                  </div>
                  <Button
                    data-ocid="members.add_button"
                    type="submit"
                    disabled={addMember.isPending || !name.trim()}
                    className="w-full"
                  >
                    {addMember.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                        Adding...
                      </>
                    ) : (
                      "Add Member"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
