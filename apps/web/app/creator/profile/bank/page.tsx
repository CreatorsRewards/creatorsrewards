import {
  BankWalletForm,
  ProfileHeader,
} from "@/app/components/creator/ProfileParts";

export default function BankWalletPage() {
  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <ProfileHeader title="Bank & Wallet" backHref="/creator/profile" />
      <div className="mx-auto mt-6 max-w-2xl">
        <BankWalletForm />
      </div>
    </div>
  );
}
