import { RequireSignIn } from "@/components/account/RequireSignIn";
import { WidePage } from "@/components/page/WidePage";
import { HomeScreen } from "./HomeScreen";

export default function HomePage() {
  return (
    <WidePage>
      <RequireSignIn>
        <HomeScreen />
      </RequireSignIn>
    </WidePage>
  );
}
