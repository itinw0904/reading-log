import type { ReactNode } from "react";

interface Props {
  image: string;
  children: ReactNode;
}

export default function EmptyState({ image, children }: Props) {
  return (
    <div className="empty">
      <img src={image} alt="" />
      <p>{children}</p>
    </div>
  );
}
