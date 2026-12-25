import type { ReactNode } from "react";

interface Props {
  icon: string;
  children: ReactNode;
}

export default function PageTitle({ icon, children }: Props) {
  return (
    <h1 className="page-title">
      <span>{children}</span>
      <img src={icon} alt="" />
    </h1>
  );
}
