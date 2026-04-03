import Map "mo:core/Map";
import Set "mo:core/Set";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type MemberId = Nat;
  type PaymentId = Nat;

  type Member = {
    id : MemberId;
    name : Text;
    contactInfo : ?Text;
  };

  type Payment = {
    id : PaymentId;
    memberId : MemberId;
    amountCents : Nat;
    month : Nat;
    year : Nat;
    note : ?Text;
  };

  module Member {
    public func compare(m1 : Member, m2 : Member) : Order.Order {
      Nat.compare(m1.id, m2.id);
    };
  };

  module Payment {
    public func compare(p1 : Payment, p2 : Payment) : Order.Order {
      if (p1.year == p2.year) {
        if (p1.month == p2.month) {
          return Nat.compare(p1.id, p2.id);
        };
        return Nat.compare(p1.month, p2.month);
      };
      Nat.compare(p1.year, p2.year);
    };
  };

  let members = Map.empty<MemberId, Member>();
  let payments = Map.empty<PaymentId, Payment>();
  var nextMemberId : MemberId = 1;
  var nextPaymentId : PaymentId = 1;

  public shared ({ caller }) func addMember(name : Text, contactInfo : ?Text) : async MemberId {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add members");
    };
    let memberId = nextMemberId;
    let member : Member = {
      id = memberId;
      name;
      contactInfo;
    };
    members.add(memberId, member);
    nextMemberId += 1;
    memberId;
  };

  public shared ({ caller }) func removeMember(memberId : MemberId) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can remove members");
    };
    if (not members.containsKey(memberId)) {
      Runtime.trap("Member does not exist");
    };
    members.remove(memberId);
  };

  public shared ({ caller }) func recordPayment(memberId : MemberId, amountCents : Nat, month : Nat, year : Nat, note : ?Text) : async PaymentId {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can record payments");
    };
    switch (members.get(memberId)) {
      case (null) {
        Runtime.trap("Member does not exist");
      };
      case (_) {
        let paymentId = nextPaymentId;
        let payment : Payment = {
          id = paymentId;
          memberId;
          amountCents;
          month;
          year;
          note;
        };
        payments.add(paymentId, payment);
        nextPaymentId += 1;
        paymentId;
      };
    };
  };

  public query ({ caller }) func getAllMembers() : async [Member] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view members");
    };
    members.values().toArray().sort();
  };

  public query ({ caller }) func getPaymentsByMonthYear(month : Nat, year : Nat) : async [Payment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view payments");
    };
    payments.values().toArray().filter(
      func(payment) {
        payment.month == month and payment.year == year;
      }
    ).sort();
  };

  public query ({ caller }) func getTotalCollectedMonthYear(month : Nat, year : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view payment totals");
    };
    var total = 0;
    for (payment in payments.values()) {
      if (payment.month == month and payment.year == year) {
        total += payment.amountCents;
      };
    };
    total;
  };

  public query ({ caller }) func getMemberPaymentHistory(memberId : MemberId) : async [Payment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view payment history");
    };
    payments.values().toArray().filter(
      func(payment) {
        payment.memberId == memberId;
      }
    ).sort();
  };

  public query ({ caller }) func getMembersNotPaid(month : Nat, year : Nat) : async [Member] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view unpaid members");
    };
    let paidMemberIds = Set.empty<MemberId>();

    for (payment in payments.values()) {
      if (payment.month == month and payment.year == year) {
        paidMemberIds.add(payment.memberId);
      };
    };

    members.values().toArray().filter(
      func(member) {
        not paidMemberIds.contains(member.id);
      }
    ).sort();
  };
};
