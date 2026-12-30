import type { ReactNode } from "react";
import type { Illustration } from "../assets/illustrations";

interface Props {
  image: Illustration;
  children: ReactNode;
}

export default function EmptyState({ image, children }: Props) {
  return (
    <div className="empty">
      <img src={image.src} width={image.width} height={image.height} alt="" />
      <p>{children}</p>
    </div>
  );
}
