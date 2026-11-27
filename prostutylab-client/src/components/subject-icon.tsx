import {
  Atom, BookOpen, Brain, Briefcase, Calculator, Dna, FlaskConical, Globe2, GraduationCap, Landmark, Languages, Laptop,
  Microscope, Pi, School, Sigma, Stethoscope, Cog, Wheat, Compass, type LucideProps,
} from "lucide-react";

const MAP: Record<string, React.ComponentType<LucideProps>> = {
  atom: Atom, "book-open": BookOpen, brain: Brain, briefcase: Briefcase, calculator: Calculator, dna: Dna,
  "flask-conical": FlaskConical, "globe-2": Globe2, globe: Globe2, "graduation-cap": GraduationCap, landmark: Landmark,
  languages: Languages, laptop: Laptop, microscope: Microscope, pi: Pi, school: School, sigma: Sigma,
  stethoscope: Stethoscope, cog: Cog, wheat: Wheat, compass: Compass,
};

export function SubjectIcon({ name, className }: { name?: string | null; className?: string }) {
  const Icon = (name && MAP[name]) || BookOpen;
  return <Icon className={className} aria-hidden />;
}
