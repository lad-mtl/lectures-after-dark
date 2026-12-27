import { Link } from "react-router-dom";

export interface ActionCardProps {
  title: string;
  text: string;
  to: string;
  action: string;
  image?: { src: string; alt: string; width: number; height: number };
}

export function ActionCard({ title, text, to, action, image }: ActionCardProps) {
  return (
    <article className="lad-card lad-dark">
      {image && <img {...image} loading="lazy" />}
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
        <Link className="lad-button" to={to}>
          {action}
        </Link>
      </div>
    </article>
  );
}
