import { redirect } from "next/navigation";

/** Pujas are live, on request: the switch on the desk is the only availability there is. */
export default function PurohitAvailabilityPage() {
  redirect("/partner/purohit");
}
