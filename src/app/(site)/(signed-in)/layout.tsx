import { RequireSignIn } from "@/components/account/RequireSignIn";
import { WidePage } from "@/components/page/WidePage";

export default function SignedInLayout({ children }: LayoutProps<"/">) {
  return (
    <WidePage>
      <RequireSignIn>{children}</RequireSignIn>
    </WidePage>
  );
}
