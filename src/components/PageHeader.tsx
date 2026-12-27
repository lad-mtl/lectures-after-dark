import type { ReactNode } from "react";
export function PageHeader({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="lad-page-header lad-dark">
      <h1>{title}</h1>
      {children && <p className="lad-lead">{children}</p>}
    </header>
  );
}
