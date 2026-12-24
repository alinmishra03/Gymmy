import Image from "next/image";
import { CalendarRange, Dumbbell, GraduationCap, Layers, Salad, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { VALUE_POINTS, ValuePoint } from "@/core/data/marketing";

const ICONS: Record<ValuePoint["icon"], React.ComponentType<{ className?: string }>> = {
  structure: CalendarRange,
  levels: Layers,
  nutrition: Salad,
  environment: Dumbbell,
  clarity: GraduationCap,
  safety: ShieldCheck,
};

export function WhyGymmy() {
  return (
    <section aria-labelledby="why-gymmy" className="section-y border-y hairline bg-coal">
      <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            id="why-gymmy"
            eyebrow="Why choose Gymmy"
            title="A plan you can actually follow."
            description="Gymmy is organised around the things that make a routine last: clear structure, honest guidance, and room for real life."
          />
          <Reveal className="relative mt-10 aspect-[16/10] overflow-hidden">
            <Image
              src="/images/prog-mobility.jpg"
              alt="Athlete holding a kneeling rotation stretch on a mat in a sunlit concrete studio"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </Reveal>
        </div>

        <ul className="grid gap-px self-start border hairline bg-line sm:grid-cols-2">
          {VALUE_POINTS.map((point, index) => {
            const Icon = ICONS[point.icon];
            return (
              <li key={point.id} className="bg-coal">
                <Reveal delay={0.05 * index} className="h-full p-6 sm:p-8">
                  <Icon aria-hidden className="size-6 text-ember" />
                  <h3 className="mt-5 text-lg leading-snug font-semibold text-bone">{point.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog">{point.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
