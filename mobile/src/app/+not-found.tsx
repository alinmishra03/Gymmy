import { PageHero } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { Button } from "@/components/ui";
import { programsHref, useGo } from "@/lib/navigation";

export default function NotFoundScreen() {
  const go = useGo();
  return (
    <Screen
      back
      hero={
        <PageHero
          eyebrow="Error 404"
          title="Off the plan."
          description="The page you are looking for does not exist or has moved."
        />
      }
    >
      <Button label="Back to home" onPress={() => go("/")} />
      <Button variant="outline" label="Explore programs" onPress={() => go(programsHref())} />
    </Screen>
  );
}
