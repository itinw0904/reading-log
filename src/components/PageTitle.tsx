import type { ReactNode } from "react";
import type { Illustration } from "../assets/illustrations";

interface Props {
  icon: Illustration;
  children: ReactNode;
}

export default function PageTitle({ icon, children }: Props) {
  return (
    <h1 className="page-title">
      <span>{children}</span>
      <img src={icon.src} width={icon.width} height={icon.height} alt="" />
    </h1>
  );
}
