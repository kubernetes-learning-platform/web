import { RequireSignIn } from "@/components/account/RequireSignIn";

export default function LabLayout({ children }: LayoutProps<"/">) {
  return <RequireSignIn inset>{children}</RequireSignIn>;
}
