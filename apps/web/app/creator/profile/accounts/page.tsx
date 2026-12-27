import {
  ConnectedAccountsList,
  ProfileHeader,
} from "@/app/components/creator/ProfileParts";

export default function ConnectedAccountsPage() {
  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <ProfileHeader title="Connected Accounts" backHref="/creator/profile" />
      <div className="mx-auto mt-6 max-w-2xl">
        <ConnectedAccountsList />
      </div>
    </div>
  );
}
