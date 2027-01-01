import {
  ProfileHeader,
  VerificationStatusPanel,
} from "@/app/components/creator/ProfileParts";

export default function VerificationStatusPage() {
  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <ProfileHeader title="Verification Status" backHref="/creator/profile" />
      <div className="mx-auto mt-6 max-w-2xl">
        <VerificationStatusPanel />
      </div>
    </div>
  );
}
