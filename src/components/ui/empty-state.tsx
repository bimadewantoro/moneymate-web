import Link from "next/link";
import { CatMascot } from "@/components/mascot/CatMascot";
import { Button } from "@/components/ui/button";

export function EmptyState({ title, description, action, href, mood = "sleepy" }: { title: string; description: string; action?: string; href?: string; mood?: "happy" | "excited" | "proud" | "worried" | "sleepy" | "sad" }) {
  return (
    <div className="surface-card flex flex-col items-center px-6 py-10 text-center sm:py-14">
      <CatMascot animated={false} mood={mood} size={96} />
      <h2 className="mt-3 font-display text-xl font-bold">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action && href && <Link className="mt-5" href={href}><Button>{action}</Button></Link>}
    </div>
  );
}
