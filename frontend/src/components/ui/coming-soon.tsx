import { Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type Props = {
  title: string;
  description: string;
};

import logo from "@/assets/motiZ.jpg"


export function ComingSoon({ title, description }: Props) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center overflow-hidden bg-background/70 backdrop-blur-md">

      {/* Moving background */}
      <div className="absolute whitespace-nowrap text-[10rem] font-black uppercase tracking-widest text-primary/5 animate-marquee">
        COMING SOON • COMING SOON • COMING SOON • COMING SOON • COMING SOON •
      </div>

      <div className="relative z-10 max-w-xl text-center px-8">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full text-primary-foreground shadow-lg">
          <Wrench className="h-10 w-10" />
          <img src={logo} alt="" />
        </div>

        <Badge className="mb-5 bg-primary/20 text-primary">
          Coming Soon
        </Badge>

        <h2 className="font-display text-5xl">
          {title}
        </h2>

        <p className="mt-5 text-muted-foreground">
          {description}
        </p>

      </div>

    </div>
  );
}